#!/usr/bin/env python3
"""Holly.Ai — publica o release no GitHub e gera o manifesto OTA.

Lê a versão de app/AndroidManifest.xml, pega dist/Holly.Ai-<versao>.apk, e:
  1. cria/atualiza o release v<versao> com nome, corpo (notas) e tag;
  2. sobe os assets:
       Holly.Ai-<versao>.apk   (APK versionado, usado pelo OTA)
       Holly.Ai-latest.apk     (alias estável, usado pelo botão do site)
       update.json             (manifesto consumido pelo app)
  3. escreve dist/update.json e dist/Holly.Ai-latest.apk localmente.

Token: GH_TOKEN ou GITHUB_TOKEN (precisa de Contents: write no repo).
Repo:  GITHUB_REPOSITORY ou --repo (default: mooNXy7/Holly.AI).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone

DEFAULT_REPO = "mooNXy7/Holly.AI"
API = "https://api.github.com"
UPLOADS = "https://uploads.github.com"


def die(msg: str) -> "NoReturn":
    print(f"erro: {msg}", file=sys.stderr)
    sys.exit(1)


def read_version(manifest_path: str) -> tuple[int, str]:
    text = open(manifest_path, encoding="utf-8").read()
    vc = re.search(r'android:versionCode="(\d+)"', text)
    vn = re.search(r'android:versionName="([^"]+)"', text)
    if not vc or not vn:
        die(f"versão não encontrada em {manifest_path}")
    return int(vc.group(1)), vn.group(1)


def load_notes(path: str) -> dict:
    default = {
        "pt": "Nova versão do Holly.Ai com correções e melhorias.",
        "en": "New Holly.Ai version with fixes and improvements.",
        "es": "Nueva versión de Holly.Ai con correcciones y mejoras.",
    }
    if not os.path.exists(path):
        return default
    raw = json.load(open(path, encoding="utf-8"))
    if isinstance(raw, str):
        return {"pt": raw, "en": raw, "es": raw}
    if isinstance(raw, dict):
        if isinstance(raw.get("notes"), (str, dict)):
            raw = raw["notes"]
        if isinstance(raw, str):
            return {"pt": raw, "en": raw, "es": raw}
        out = dict(default)
        for lang in ("pt", "en", "es"):
            if raw.get(lang):
                out[lang] = raw[lang]
        return out
    die(f"formato inválido em {path} (esperado string ou {{pt,en,es}})")


def sha256_of(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


class GitHub:
    def __init__(self, token: str, repo: str) -> None:
        self.token = token
        self.repo = repo

    def request(self, method: str, path: str, body=None, *, raw_url: str | None = None,
                content_type: str | None = None, binary: bytes | None = None,
                ok_missing: bool = False):
        url = raw_url or f"{API}{path}"
        data = None
        headers = {
            "Authorization": f"Bearer {self.token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "HollyAi-Release",
        }
        if binary is not None:
            data = binary
            headers["Content-Type"] = content_type or "application/octet-stream"
        elif body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req) as resp:
                payload = resp.read()
                return resp.status, (json.loads(payload) if payload else None)
        except urllib.error.HTTPError as e:
            if ok_missing and e.code == 404:
                return 404, None
            detail = e.read().decode("utf-8", "replace")[:800]
            die(f"{method} {url} -> HTTP {e.code}: {detail}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=os.environ.get("GITHUB_REPOSITORY", DEFAULT_REPO))
    ap.add_argument("--notes", default="ota/notes.json")
    args = ap.parse_args()

    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        die("defina GH_TOKEN ou GITHUB_TOKEN")

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)

    version_code, version_name = read_version("app/AndroidManifest.xml")
    apk_src = f"dist/Holly.Ai-{version_name}.apk"
    if not os.path.exists(apk_src):
        die(f"{apk_src} não existe — rode scripts/build.sh primeiro")

    notes = load_notes(args.notes)
    sha = sha256_of(apk_src)
    size = os.path.getsize(apk_src)
    tag = f"v{version_name}"
    apk_asset = f"Holly.Ai-{version_name}.apk"
    latest_asset = "Holly.Ai-latest.apk"
    manifest_asset = "update.json"
    apk_url = f"https://github.com/{args.repo}/releases/download/{tag}/{apk_asset}"
    manifest_url = f"https://github.com/{args.repo}/releases/latest/download/{manifest_asset}"

    manifest = {
        "versionCode": version_code,
        "versionName": version_name,
        "apkUrl": apk_url,
        "sha256": sha,
        "size": size,
        "releasedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "notes": notes,
    }

    shutil.copyfile(apk_src, "dist/Holly.Ai-latest.apk")
    with open("dist/update.json", "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
        f.write("\n")

    body = (
        f"## Novidades (PT)\n\n{notes['pt']}\n\n"
        f"## What's new (EN)\n\n{notes['en']}\n\n"
        f"## Novedades (ES)\n\n{notes['es']}\n\n"
        "---\n\n"
        f"- **Versão:** `{version_name}` (versionCode `{version_code}`)\n"
        f"- **APK:** `{apk_asset}` — {size} bytes\n"
        f"- **SHA-256:** `{sha}`\n"
        f"- **OTA manifest:** {manifest_url}\n"
    )
    title = f"Holly.Ai v{version_name}"

    gh = GitHub(token, args.repo)
    status, release = gh.request("GET", f"/repos/{args.repo}/releases/tags/{tag}", ok_missing=True)
    if status == 404:
        _, release = gh.request("POST", f"/repos/{args.repo}/releases", {
            "tag_name": tag,
            "target_commitish": "main",
            "name": title,
            "body": body,
            "draft": False,
            "prerelease": False,
        })
        print(f"[release] criado {tag}")
    else:
        _, release = gh.request("PATCH", f"/repos/{args.repo}/releases/{release['id']}", {
            "name": title,
            "body": body,
            "draft": False,
            "prerelease": False,
        })
        print(f"[release] atualizado {tag}")

    release_id = release["id"]
    existing = {a["name"]: a["id"] for a in release.get("assets", [])}
    for name in (apk_asset, latest_asset, manifest_asset):
        if name in existing:
            gh.request("DELETE", f"/repos/{args.repo}/releases/assets/{existing[name]}")
            print(f"[release] asset antigo removido: {name}")

    uploads = [
        (apk_asset, apk_src, "application/vnd.android.package-archive"),
        (latest_asset, "dist/Holly.Ai-latest.apk", "application/vnd.android.package-archive"),
        (manifest_asset, "dist/update.json", "application/json"),
    ]
    for name, path, ctype in uploads:
        payload = open(path, "rb").read()
        _, asset = gh.request(
            "POST",
            f"/repos/{args.repo}/releases/{release_id}/assets?name={name}",
            raw_url=f"{UPLOADS}/repos/{args.repo}/releases/{release_id}/assets?name={name}",
            binary=payload,
            content_type=ctype,
        )
        print(f"[release] asset enviado: {name} ({asset.get('size')} bytes)")

    print(f"[ok] release : https://github.com/{args.repo}/releases/tag/{tag}")
    print(f"[ok] página  : https://github.com/{args.repo}/releases/latest")
    print(f"[ok] apk     : https://github.com/{args.repo}/releases/latest/download/{latest_asset}")
    print(f"[ok] ota     : {manifest_url}")
    print(f"[ok] sha256  : {sha}")


if __name__ == "__main__":
    main()
