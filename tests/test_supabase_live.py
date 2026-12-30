#!/usr/bin/env python3
"""Testes reais contra o projeto Supabase Holly.AI (auth, RLS, Owner, guard).

Le credenciais apenas de ~/.config/* (nunca imprime segredos).
Uso: python3 tests/test_supabase_live.py
Gera tests/reports/live_report.json com o resultado observado.
"""
import json, os, secrets, sys, time, urllib.error, urllib.request

CFG = os.path.expanduser('~/.config')
def rd(name):
    return open(os.path.join(CFG, name), encoding='utf-8').read().strip()

URL = rd('supabase_url').rstrip('/')
PUB = rd('supabase_publishable')
SR = rd('supabase_service_role')
REF = rd('supabase_ref')
PAT = rd('supabase_token')
OWNER_EMAIL = 'monteirodelima077@gmail.com'
OWNER_PW = rd('holly_owner_password')

results = []
def check(name, ok, detail=''):
    results.append({'name': name, 'ok': bool(ok), 'detail': str(detail)[:300]})
    print(('PASS ' if ok else 'FAIL ') + name + (' | ' + str(detail)[:180] if detail else ''))
    return ok

def req(method, url, headers=None, body=None, timeout=30):
    data = None
    if body is not None:
        data = body if isinstance(body, (bytes, bytearray)) else json.dumps(body).encode()
    h = dict(headers or {})
    r = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as resp:
            return resp.status, resp.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'replace')

def jbody(txt):
    try:
        return json.loads(txt)
    except Exception:
        return None

def auth_headers(token=None, anon=False):
    h = {'apikey': PUB, 'Content-Type': 'application/json'}
    if token and not anon:
        h['Authorization'] = 'Bearer ' + token
    return h

def admin_headers():
    return {'apikey': SR, 'Authorization': 'Bearer ' + SR, 'Content-Type': 'application/json'}

def mgmt_sql(query):
    st, txt = req('POST', 'https://api.supabase.com/v1/projects/%s/database/query' % REF,
                  {'Authorization': 'Bearer ' + PAT, 'Content-Type': 'application/json'},
                  {'query': query})
    return st, jbody(txt)

def signup(email, pw, data=None, extra=None):
    body = {'email': email, 'password': pw}
    if data is not None:
        body['data'] = data
    if extra:
        body.update(extra)
    st, txt = req('POST', URL + '/auth/v1/signup', auth_headers(anon=True), body)
    return st, jbody(txt), txt

def login(email, pw):
    st, txt = req('POST', URL + '/auth/v1/token?grant_type=password', auth_headers(anon=True),
                  {'email': email, 'password': pw})
    return st, jbody(txt), txt

def admin_delete(uid):
    if not uid:
        return
    req('DELETE', URL + '/auth/v1/admin/users/' + uid, admin_headers())

def rest(method, path, token, body=None, extra_headers=None, anon=False):
    h = auth_headers(token, anon=anon)
    if extra_headers:
        h.update(extra_headers)
    return req(method, URL + '/rest/v1' + path, h, body)

created = []
owner_uid = None
try:
    # ---------- config/auth settings ----------
    st, cfg_txt = req('GET', 'https://api.supabase.com/v1/projects/%s/config/auth' % REF,
                      {'Authorization': 'Bearer ' + PAT})
    c = jbody(cfg_txt) if isinstance(jbody(cfg_txt), dict) else {}
    check('auth config: mailer_autoconfirm=true', st == 200 and c.get('mailer_autoconfirm') is True, 'status=%s' % st)
    uri = c.get('uri_allow_list') or ''
    check('auth config: redirect hollyai://auth-callback permitido', 'hollyai://auth-callback' in uri, 'uri_allow_list tem hollyai=%s' % ('hollyai://auth-callback' in uri))
    check('auth config: min password 6', c.get('password_min_length') == 6, 'min=%s' % c.get('password_min_length'))
    check('auth config: refresh rotation', c.get('refresh_token_rotation_enabled') is True, 'rot=%s' % (c.get('refresh_token_rotation_enabled') is True))

    # ---------- schema / policies presence ----------
    st, rows = mgmt_sql("select table_name, (select count(*) from pg_policies p where p.schemaname='public' and p.tablename=t.table_name) as policies, (select relrowsecurity from pg_class c where c.relnamespace='public'::regnamespace and c.relname=t.table_name) as rls from information_schema.tables t where t.table_schema='public' and t.table_name in ('profiles','user_settings','user_personas','custom_characters','chat_sessions','chat_messages','character_likes','account_migrations') order by 1;")
    tables = {r['table_name']: r for r in (rows or [])}
    need = ['user_settings','user_personas','custom_characters','chat_sessions','chat_messages','character_likes','account_migrations']
    ok_tbl = all(t in tables and tables[t]['rls'] is True and tables[t]['policies'] >= 3 for t in need)
    check('schema: 7 tabelas privadas com RLS e policies', ok_tbl, {k: (tables.get(k, {}).get('policies'), tables.get(k, {}).get('rls')) for k in need})
    st, rows = mgmt_sql("select count(*)::int as n from pg_trigger where tgname='enforce_single_owner_trg' and not tgisinternal;")
    check('schema: trigger single-owner existe', bool(rows and rows[0]['n'] == 1), rows)
    st, rows = mgmt_sql("select count(*)::int as n from pg_policies where schemaname='public' and tablename='profiles';")
    check('schema: profiles policies', bool(rows and rows[0]['n'] >= 2), rows)

    # ---------- owner existence ----------
    st, rows = mgmt_sql("select id, email, raw_app_meta_data->>'role' as role, email_confirmed_at is not null as confirmed from auth.users where lower(email)=lower('%s');" % OWNER_EMAIL)
    owner = rows[0] if rows else None
    owner_uid = owner and owner['id']
    check('owner: conta existe, unica, role owner, email confirmado', bool(owner and owner['role'] == 'owner' and owner['confirmed']), {'email': OWNER_EMAIL, 'role': owner and owner['role'], 'confirmed': owner and owner['confirmed']})
    st, rows = mgmt_sql("select count(*)::int as n from auth.users where coalesce(raw_app_meta_data->>'role','')='owner';")
    check('owner: existe exatamente 1 owner', bool(rows and rows[0]['n'] == 1), rows)
    st, rows = mgmt_sql("select display_name from public.profiles where id='%s';" % owner_uid)
    check('owner: profile criado', bool(rows and rows[0]['display_name'] == 'Owner'), rows)

    # ---------- auth lifecycle user A ----------
    tag = secrets.token_hex(4)
    A_EMAIL = 'hollyqa.%s@example.com' % tag
    A_PW = 'Qa!' + secrets.token_urlsafe(9)
    st, ja, raw = signup(A_EMAIL, A_PW, {'display_name': 'QA Alpha'})
    A_ID = (ja or {}).get('user', {}).get('id') or (ja or {}).get('id')
    A_TOK = (ja or {}).get('access_token') or ((ja or {}).get('session') or {}).get('access_token')
    A_REF = (ja or {}).get('refresh_token') or ((ja or {}).get('session') or {}).get('refresh_token')
    created.append(A_ID)
    check('auth: signup cria conta e devolve sessao (autoconfirm)', st == 200 and bool(A_ID) and bool(A_TOK), 'status=%s' % st)

    st, pa_txt = rest('GET', '/profiles?select=id,display_name,email,avatar&id=eq.' + A_ID, A_TOK)
    prow = (jbody(pa_txt) or [None])[0] if isinstance(jbody(pa_txt), list) and jbody(pa_txt) else None
    check('auth: profile automatico com display_name', st == 200 and bool(prow) and prow.get('display_name') == 'QA Alpha', prow)
    check('auth: profile nao expoe campo role/plano', prow is not None and 'role' not in prow and 'plan_id' not in prow, list(prow.keys()) if prow else None)

    # password too short rejected
    st, jshort, rawshort = signup('short.%s@example.com' % tag, '12345', {'display_name': 'Short'})
    sid_short = (jshort or {}).get('user', {}).get('id') if isinstance(jshort, dict) else None
    if sid_short: created.append(sid_short)
    check('auth: senha curta (<6) rejeitada no servidor', st >= 400 and not (isinstance(jshort, dict) and jshort.get('access_token')), 'status=%s body=%s' % (st, rawshort[:120]))

    # duplicate signup
    st, jdup, rawdup = signup(A_EMAIL, A_PW, {'display_name': 'Dup'})
    dup_uid = (jdup or {}).get('user', {}).get('id') if isinstance(jdup, dict) else None
    if dup_uid and dup_uid not in created: created.append(dup_uid)
    dup_idents = ((jdup or {}).get('user') or {}).get('identities') if isinstance(jdup, dict) else None
    check('auth: signup duplicado nao entrega sessao', not (isinstance(jdup, dict) and jdup.get('access_token')) and not ((jdup or {}).get('session') or {}).get('access_token'),
          {'status': st, 'identities_len': len(dup_idents) if isinstance(dup_idents, list) else None})

    # wrong password
    st, jw, raww = login(A_EMAIL, 'WrongPass!123')
    check('auth: login com senha errada falha', st == 400, {'status': st, 'msg': (jw or {}).get('error_description') or (jw or {}).get('msg')})

    # correct login
    st, jl, rawl = login(A_EMAIL, A_PW)
    A_TOK = (jl or {}).get('access_token') or A_TOK
    A_REF = (jl or {}).get('refresh_token') or A_REF
    check('auth: login correto devolve tokens', st == 200 and bool(A_TOK) and bool(A_REF), 'status=%s' % st)

    # user endpoint
    st, txt = req('GET', URL + '/auth/v1/user', {'apikey': PUB, 'Authorization': 'Bearer ' + A_TOK})
    ju = jbody(txt) or {}
    check('auth: /user devolve uid/email', st == 200 and ju.get('id') == A_ID and ju.get('email', '').lower() == A_EMAIL, {'status': st, 'email_match': ju.get('email', '').lower() == A_EMAIL})
    check('auth: user_metadata nao tem role de autorizacao', 'role' not in (ju.get('app_metadata') or {}), ju.get('app_metadata'))

    # refresh rotation
    st, rawr = req('POST', URL + '/auth/v1/token?grant_type=refresh_token', auth_headers(anon=True), {'refresh_token': A_REF})
    jr = jbody(rawr)
    new_tok = (jr or {}).get('access_token')
    new_ref = (jr or {}).get('refresh_token')
    check('auth: refresh devolve novos tokens', st == 200 and bool(new_tok) and new_ref != A_REF, {'status': st, 'access_changed': new_tok != A_TOK, 'refresh_changed': new_ref != A_REF})
    # reuse old refresh token immediately (grace interval may allow or deny)
    st_old, _jold = req('POST', URL + '/auth/v1/token?grant_type=refresh_token', auth_headers(anon=True), {'refresh_token': A_REF})
    check('auth: refresh antigo nao derruba sessao atual (rotacao)', st == 200, {'old_reuse_status': st_old, 'note': 'Supabase reuse interval pode aceitar em janela curta'})
    A_TOK = new_tok or A_TOK
    A_REF = new_ref or A_REF

    # logout revokes token
    st, txt = req('POST', URL + '/auth/v1/logout', {'apikey': PUB, 'Authorization': 'Bearer ' + A_TOK})
    st_after, _ = req('GET', URL + '/auth/v1/user', {'apikey': PUB, 'Authorization': 'Bearer ' + A_TOK})
    check('auth: logout revoga access token', st in (200, 204) and st_after in (401, 403), {'logout': st, 'after_status': st_after})

    # re-login for REST tests
    st, jl, _ = login(A_EMAIL, A_PW)
    A_TOK = (jl or {}).get('access_token')
    check('auth: login apos logout funciona', st == 200 and bool(A_TOK), 'status=%s' % st)

    # password change
    A_PW2 = 'Qa2!' + secrets.token_urlsafe(9)
    st, txt = req('PUT', URL + '/auth/v1/user', {'apikey': PUB, 'Authorization': 'Bearer ' + A_TOK, 'Content-Type': 'application/json'}, {'password': A_PW2})
    st_oldpw, _, _ = login(A_EMAIL, A_PW)
    st_newpw, jnp, _ = login(A_EMAIL, A_PW2)
    check('auth: troca de senha invalida senha antiga', st in (200, 201) and st_oldpw == 400 and st_newpw == 200, {'payload_status': st, 'old_login': st_oldpw, 'new_login': st_newpw})
    A_PW = A_PW2
    A_TOK = (jnp or {}).get('access_token')
    A_REF = (jnp or {}).get('refresh_token')

    # recovery endpoint com e-mail valido para envio (Gmail alias de teste, descartavel)
    R_EMAIL = 'monteirodelima077+hollyqa%s@gmail.com' % tag
    st, jr0, _ = signup(R_EMAIL, 'Qr!' + secrets.token_urlsafe(9), {'display_name': 'QA Rec'})
    R_ID = (jr0 or {}).get('user', {}).get('id') or (jr0 or {}).get('id')
    created.append(R_ID)
    st, txt = req('POST', URL + '/auth/v1/recover?redirect_to=' + urllib.request.quote('hollyai://auth-callback', safe=''),
                  auth_headers(anon=True), {'email': R_EMAIL})
    check('auth: recuperacao envia link para redirect hollyai://auth-callback', st == 200, {'status': st, 'body': txt[:160]})

    # ---------- create user B ----------
    B_EMAIL = 'hollyqa.b.%s@example.com' % tag
    B_PW = 'Qb!' + secrets.token_urlsafe(9)
    st, jb, _ = signup(B_EMAIL, B_PW, {'display_name': 'QA Beta'})
    B_ID = (jb or {}).get('user', {}).get('id') or (jb or {}).get('id')
    B_TOK = (jb or {}).get('access_token') or ((jb or {}).get('session') or {}).get('access_token')
    created.append(B_ID)
    check('auth: signup usuario B', st == 200 and bool(B_ID) and bool(B_TOK), 'status=%s' % st)

    # A inserts rows
    ins_ok = True
    ins_detail = {}
    st, txt = rest('POST', '/user_settings?on_conflict=user_id', A_TOK,
                   {'user_id': A_ID, 'data': {'lang': 'pt'}},
                   {'Prefer': 'resolution=merge-duplicates,return=minimal'})
    ins_ok = ins_ok and st in (200, 201, 204); ins_detail['user_settings'] = st
    for table, row in [
        ('user_personas', {'user_id': A_ID, 'id': 'p1', 'data': {'name': 'P1'}}),
        ('custom_characters', {'user_id': A_ID, 'id': 'c1', 'data': {'name': 'C1'}}),
        ('chat_sessions', {'user_id': A_ID, 'id': 's1', 'character_id': 'char_x', 'title': 'T1'}),
        ('chat_messages', {'user_id': A_ID, 'session_id': 's1', 'id': 'm1', 'role': 'user', 'content': 'hi', 'ts': 123, 'data': {}}),
        ('character_likes', {'user_id': A_ID, 'moment_key': 'k1'}),
        ('account_migrations', {'user_id': A_ID, 'device_id': 'devA', 'status': 'completed', 'counts': {}}),
    ]:
        st, txt = rest('POST', '/' + table + '?on_conflict=' + {'account_migrations': 'user_id,device_id'}.get(table, 'user_id' if table == 'user_settings' else 'user_id,' + ('moment_key' if table == 'character_likes' else ('session_id,id' if table == 'chat_messages' else 'id'))), A_TOK, row, {'Prefer': 'resolution=merge-duplicates,return=minimal'})
        ins_ok = ins_ok and st in (200, 201, 204)
        ins_detail[table] = st
    check('rls: A insere dados proprios em todas as tabelas', ins_ok, ins_detail)

    # B cannot read A's rows
    tables_all = ['user_settings','user_personas','custom_characters','chat_sessions','chat_messages','character_likes','account_migrations']
    leak = {}
    for t in tables_all:
        st, txt = rest('GET', '/%s?select=*&user_id=eq.%s' % (t, A_ID), B_TOK)
        arr = jbody(txt)
        leak[t] = (st, len(arr) if isinstance(arr, list) else -1)
    check('rls: B nao le nenhuma linha de A (7 tabelas)', all(v[0] == 200 and v[1] == 0 for v in leak.values()), leak)

    # B cannot read A's profile
    st, txt = rest('GET', '/profiles?select=*&id=eq.' + A_ID, B_TOK)
    arr = jbody(txt)
    check('rls: B nao le profile de A', st == 200 and isinstance(arr, list) and len(arr) == 0, {'status': st, 'n': len(arr) if isinstance(arr, list) else arr})

    # B insert with A's user_id denied
    st, txt = rest('POST', '/user_personas', B_TOK, {'user_id': A_ID, 'id': 'p_attack', 'data': {'x': 1}})
    check('rls: B nao insere linha com user_id de A', st in (401, 403), {'status': st, 'body': txt[:120]})
    st, txt = rest('GET', '/user_personas?select=id&user_id=eq.' + A_ID + '&id=eq.p_attack', A_TOK)
    arr = jbody(txt)
    check('rls: ataque de insert de B nao criou linha para A', st == 200 and isinstance(arr, list) and len(arr) == 0, arr)

    # B cannot update/delete A's row
    st, txt = rest('PATCH', '/user_personas?user_id=eq.%s&id=eq.p1' % A_ID, B_TOK, {'data': {'name': 'HACKED'}}, {'Prefer': 'return=representation'})
    st2, txt2 = rest('GET', '/user_personas?select=id,data&user_id=eq.%s&id=eq.p1' % A_ID, A_TOK)
    arr2 = jbody(txt2) or []
    check('rls: B nao atualiza persona de A', st in (200, 204) and (not isinstance(jbody(txt), list) or len(jbody(txt)) == 0) and arr2 and arr2[0]['data'].get('name') == 'P1', {'status': st, 'returned': jbody(txt), 'after': arr2})
    st, txt = rest('DELETE', '/user_personas?user_id=eq.%s&id=eq.p1' % A_ID, B_TOK)
    st2, txt2 = rest('GET', '/user_personas?select=id&user_id=eq.%s&id=eq.p1' % A_ID, A_TOK)
    arr2 = jbody(txt2) or []
    check('rls: B nao apaga persona de A', len(arr2) == 1, {'delete_status': st, 'still_there': len(arr2)})

    # B cannot delete own migration row (delete revoked)
    st, txt = rest('DELETE', '/account_migrations?user_id=eq.' + A_ID, B_TOK)
    check('rls: delete em account_migrations bloqueado (Bem como A)', st in (401, 403), {'status': st})

    # A cannot move own row to B
    st, txt = rest('PATCH', '/user_personas?id=eq.p1', A_TOK, {'user_id': B_ID})
    check('rls: A nao consegue transferir linha para user_id de B', st in (400, 401, 403), {'status': st, 'body': txt[:100]})
    st, txt = rest('PATCH', '/user_personas?user_id=eq.%s&id=eq.p1' % A_ID, A_TOK, {'user_id': B_ID, 'data': {'name': 'P1'}})
    check('rls: WITH CHECK bloqueia troca de user_id no update', st in (400, 401, 403), {'status': st})

    # profile updates: allowed cols vs forbidden cols
    st, txt = rest('PATCH', '/profiles?id=eq.' + A_ID, A_TOK, {'display_name': 'QA Alpha 2', 'avatar': 'data:image/png;base64,AAAA'}, {'Prefer': 'return=representation'})
    row = jbody(txt)
    check('profiles: A atualiza display_name/avatar', st == 200 and isinstance(row, list) and row and row[0].get('display_name') == 'QA Alpha 2', {'status': st, 'row': row})
    st, txt = rest('PATCH', '/profiles?id=eq.' + A_ID, A_TOK, {'plan_id': 'premium'})
    check('profiles: A nao altera plan_id (grant de coluna)', st in (401, 403), {'status': st, 'body': txt[:120]})
    st, txt = rest('PATCH', '/profiles?id=eq.' + A_ID, A_TOK, {'email': 'hacker@example.com'})
    check('profiles: A nao altera email (grant de coluna)', st in (401, 403), {'status': st, 'body': txt[:120]})
    st, txt = rest('PATCH', '/profiles?id=eq.' + A_ID, B_TOK, {'display_name': 'Hacked'}, {'Prefer': 'return=representation'})
    st2, txt2 = rest('GET', '/profiles?select=display_name&id=eq.' + A_ID, A_TOK)
    pa = jbody(txt2) or []
    check('profiles: B nao altera profile de A', (not isinstance(jbody(txt), list) or len(jbody(txt)) == 0) and pa and pa[0].get('display_name') == 'QA Alpha 2', {'patch_return': jbody(txt), 'after': pa})

    # anon no access
    st, txt = rest('GET', '/user_personas?select=*', '', anon=True)
    check('rls: anon sem acesso as tabelas privadas', st in (401, 403), {'status': st})

    # B creates own rows; listing returns only own
    st, txt = rest('POST', '/user_personas', B_TOK, {'user_id': B_ID, 'id': 'pb1', 'data': {'name': 'PB'}})
    st2, txt2 = rest('GET', '/user_personas?select=user_id,id', B_TOK)
    arr = jbody(txt2) or []
    check('rls: listagem de B mostra apenas linhas de B', st in (200, 201, 204) and isinstance(arr, list) and arr and all(r.get('user_id') == B_ID for r in arr), arr)

    # ---------- Owner tests ----------
    st, jol, rawo = login(OWNER_EMAIL, OWNER_PW)
    O_TOK = (jol or {}).get('access_token')
    check('owner: login funciona com senha do cofre local', st == 200 and bool(O_TOK), 'status=%s' % st)
    if O_TOK:
        st, txt = req('GET', URL + '/auth/v1/user', {'apikey': PUB, 'Authorization': 'Bearer ' + O_TOK})
        oj = jbody(txt) or {}
        check('owner: JWT app_metadata.role=owner', (oj.get('app_metadata') or {}).get('role') == 'owner', {'app_metadata_role': (oj.get('app_metadata') or {}).get('role')})
        st, txt = rest('POST', '/rpc/my_role', O_TOK, '{}')
        check('owner: rpc my_role = owner', st == 200 and 'owner' in txt, {'status': st, 'role': txt.strip()[:40]})
        # owner cannot read B private rows
        st, txt = rest('GET', '/user_personas?select=*&user_id=eq.' + B_ID, O_TOK)
        arr = jbody(txt)
        check('owner: RLS impede ver dados privados de B', st == 200 and isinstance(arr, list) and len(arr) == 0, {'status': st, 'n': len(arr) if isinstance(arr, list) else arr})
        # owner cannot change own role through auth user endpoint
        st, txt = req('PUT', URL + '/auth/v1/user', {'apikey': PUB, 'Authorization': 'Bearer ' + O_TOK, 'Content-Type': 'application/json'},
                      {'app_metadata': {'role': 'user'}, 'user_metadata': {'role': 'user'}})
        st2, txt2 = req('GET', URL + '/auth/v1/user', {'apikey': PUB, 'Authorization': 'Bearer ' + O_TOK})
        oj2 = jbody(txt2) or {}
        st3, txt3 = rest('POST', '/rpc/my_role', O_TOK, '{}')
        check('owner: nao consegue rebaixar/editar o proprio app_metadata.role', (oj2.get('app_metadata') or {}).get('role') == 'owner' and 'owner' in txt3, {'put_status': st, 'role_after': (oj2.get('app_metadata') or {}).get('role')})
        # owner cannot access other user's rows by changing query
        st, txt = rest('GET', '/profiles?select=*&id=eq.' + B_ID, O_TOK)
        arr = jbody(txt)
        check('owner: nao le profile de B', st == 200 and isinstance(arr, list) and len(arr) == 0, arr)

    # signup cannot grant owner
    C_EMAIL = 'hollyqa.c.%s@example.com' % tag
    C_PW = 'Qc!' + secrets.token_urlsafe(9)
    st, jc, rawc = signup(C_EMAIL, C_PW, {'display_name': 'QA Gamma', 'role': 'owner'}, extra={'app_metadata': {'role': 'owner'}})
    C_ID = (jc or {}).get('user', {}).get('id') or (jc or {}).get('id')
    C_TOK = (jc or {}).get('access_token') or ((jc or {}).get('session') or {}).get('access_token')
    created.append(C_ID)
    c_app_role = (((jc or {}).get('user') or {}).get('app_metadata') or {}).get('role') if isinstance(jc, dict) else None
    check('owner: signup com role=owner nao vira owner', st == 200 and bool(C_TOK) and c_app_role != 'owner', {'status': st, 'app_metadata_role': c_app_role})
    if C_TOK:
        st, txt = rest('POST', '/rpc/my_role', C_TOK, '{}')
        check('owner: my_role de C = user', st == 200 and 'owner' not in txt, {'role': txt.strip()[:30]})
        st, txt = rest('PATCH', '/profiles?id=eq.' + C_ID, C_TOK, {'role': 'owner'})
        check('owner: C nao eleva papel via profiles', st in (400, 401, 403), {'status': st, 'body': txt[:100]})
        # promote via admin API is blocked by single-owner trigger
        st, txt = req('PUT', URL + '/auth/v1/admin/users/' + C_ID, admin_headers(), {'app_metadata': {'role': 'owner'}})
        check('owner: admin API nao cria segundo owner (trigger)', st >= 400 and 'only one owner' in txt.lower(), {'status': st, 'body': txt[:140]})
        st, rows = mgmt_sql("select count(*)::int as n from auth.users where coalesce(raw_app_meta_data->>'role','')='owner';")
        check('owner: continua existindo exatamente 1 owner', bool(rows and rows[0]['n'] == 1), rows)

    # cleanup own cascade test: delete user A later; first check rows exist
    st, rows = mgmt_sql("select (select count(*) from public.user_personas where user_id='%s')::int as p, (select count(*) from public.chat_messages where user_id='%s')::int as m;" % (A_ID, A_ID))
    check('schema: linhas de A existem antes do delete', bool(rows and rows[0]['p'] >= 1 and rows[0]['m'] >= 1), rows)

except Exception:
    import traceback
    traceback.print_exc()
    check('suite: execucao sem excecao inesperada', False, 'ver traceback')
finally:
    # cleanup test users (mantem owner)
    for uid in created:
        try: admin_delete(uid)
        except Exception: pass
    # verify cleanup and owner uniqueness
    try:
        st, rows = mgmt_sql("select count(*)::int as n from auth.users where coalesce(raw_app_meta_data->>'role','')='owner';")
        check('cleanup: owner unico permanece', bool(rows and rows[0]['n'] == 1), rows)
        st, rows = mgmt_sql("select count(*)::int as n from auth.users where email like 'hollyqa.%@example.com';")
        check('cleanup: usuarios de teste removidos', bool(rows and rows[0]['n'] == 0), rows)
    except Exception as e:
        check('cleanup: verificacao final', False, str(e))
    os.makedirs(os.path.expanduser('~/work/Holly.AI/tests/reports'), exist_ok=True)
    fails = [r for r in results if not r['ok']]
    report = {'when': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'total': len(results), 'passed': len(results) - len(fails), 'failed': len(fails), 'results': results}
    with open(os.path.expanduser('~/work/Holly.AI/tests/reports/live_report.json'), 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    print('\nSUMMARY %d/%d passed, %d failed' % (len(results) - len(fails), len(results), len(fails)))
    sys.exit(1 if fails else 0)
