#!/usr/bin/env bash
# Holly.Ai — build do APK de TESTE da conta na nuvem (instala em paralelo ao app normal).
# Variante: package ai.holly.app.test, label "Holly.Ai Test", versionName 5.6.0-test,
# versionCode 24, OTA desligado, provider authority ai.holly.app.test.ota.
# Nao toca em app/AndroidManifest.xml nem em dist do app de producao.
# Saida: dist/Holly.Ai-5.6.0-test.apk
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$ROOT/app"
BUILD="$ROOT/build"
DIST="$ROOT/dist"
TEST_APP="$BUILD/test_app"
TEST_PKG="ai.holly.app.test"
TEST_CODE="24"
TEST_NAME="5.6.0-test"
mkdir -p "$BUILD" "$DIST"

if [ -d "$HOME/tools/root/usr/lib/aarch64-linux-gnu" ]; then
  _L="$HOME/tools/root/usr/lib/aarch64-linux-gnu"
  export LD_LIBRARY_PATH="$_L/android:$_L:$HOME/tools/root/usr/lib:$HOME/tools/root/usr/lib/p7zip${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

if [ -n "${HOLLY_JAVA_HOME:-}" ]; then JH="$HOLLY_JAVA_HOME"
elif [ -x "$HOME/tools/amazon-corretto-17.0.21.1.2-linux-aarch64/bin/javac" ]; then JH="$HOME/tools/amazon-corretto-17.0.21.1.2-linux-aarch64"
elif [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/javac" ]; then JH="$JAVA_HOME"
elif command -v javac >/dev/null 2>&1; then JH="$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")"
else echo "erro: javac não encontrado" >&2; exit 1; fi
JAVA="$JH/bin/java"
JAVAC="$JH/bin/javac"

if [ -n "${HOLLY_PYTHON:-}" ]; then PY="$HOLLY_PYTHON"
elif [ -x "$HOME/tools/python/bin/python3" ]; then PY="$HOME/tools/python/bin/python3"
elif command -v python3 >/dev/null 2>&1; then PY="$(command -v python3)"
else echo "erro: python3 não encontrado" >&2; exit 1; fi

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$SDK" ] && [ -d /usr/local/lib/android/sdk ]; then SDK=/usr/local/lib/android/sdk; fi
BT_VER="${ANDROID_BUILD_TOOLS:-34.0.0}"

if [ -n "${HOLLY_AAPT:-}" ]; then AAPT="$HOLLY_AAPT"
elif [ -x "$HOME/tools/root/usr/bin/aapt" ]; then AAPT="$HOME/tools/root/usr/bin/aapt"
elif [ -x "$SDK/build-tools/$BT_VER/aapt" ]; then AAPT="$SDK/build-tools/$BT_VER/aapt"
else echo "erro: aapt não encontrado" >&2; exit 1; fi

if [ -n "${HOLLY_ANDROID_JAR:-}" ]; then ANDROID_JAR="$HOLLY_ANDROID_JAR"
elif [ -f "$HOME/tools/android-34/android.jar" ]; then ANDROID_JAR="$HOME/tools/android-34/android.jar"
elif [ -f "$SDK/platforms/android-34/android.jar" ]; then ANDROID_JAR="$SDK/platforms/android-34/android.jar"
else echo "erro: android.jar não encontrado" >&2; exit 1; fi

if [ -n "${HOLLY_D8:-}" ]; then read -r -a D8 <<< "$HOLLY_D8"
elif [ -f "$HOME/tools/bt34/android-14/lib/d8.jar" ]; then D8=("$JAVA" -cp "$HOME/tools/bt34/android-14/lib/d8.jar" com.android.tools.r8.D8)
elif [ -x "$SDK/build-tools/$BT_VER/d8" ]; then D8=("$SDK/build-tools/$BT_VER/d8")
else echo "erro: d8 não encontrado" >&2; exit 1; fi

if [ -n "${HOLLY_ZIPALIGN:-}" ]; then ZIPALIGN="$HOLLY_ZIPALIGN"
elif [ -x "$HOME/tools/root/usr/bin/zipalign" ]; then ZIPALIGN="$HOME/tools/root/usr/bin/zipalign"
elif [ -x "$SDK/build-tools/$BT_VER/zipalign" ]; then ZIPALIGN="$SDK/build-tools/$BT_VER/zipalign"
else echo "erro: zipalign não encontrado" >&2; exit 1; fi

if [ -n "${HOLLY_APKSIGNER:-}" ]; then read -r -a APKSIGNER <<< "$HOLLY_APKSIGNER"
elif [ -f "$HOME/tools/bt34/android-14/lib/apksigner.jar" ]; then APKSIGNER=("$JAVA" -jar "$HOME/tools/bt34/android-14/lib/apksigner.jar")
elif [ -x "$SDK/build-tools/$BT_VER/apksigner" ]; then APKSIGNER=("$SDK/build-tools/$BT_VER/apksigner")
else echo "erro: apksigner não encontrado" >&2; exit 1; fi

KS="${HOLLY_KEYSTORE:-$ROOT/holly.keystore}"
KS_PASS="${HOLLY_KS_PASS:-hollypass}"
KEY_PASS="${HOLLY_KEY_PASS:-$KS_PASS}"
KEY_ALIAS="${HOLLY_KEY_ALIAS:-holly}"
[ -f "$KS" ] || { echo "erro: keystore não encontrado em $KS" >&2; exit 1; }

# ---------- copia isolada app/ -> build/test_app ----------
rm -rf "$TEST_APP" "$BUILD/test_classes" "$BUILD/test_dex" "$BUILD/test_unaligned.apk" "$BUILD/test_unaligned2.apk" "$BUILD/test_aligned.apk"
mkdir -p "$TEST_APP" "$BUILD/test_classes" "$BUILD/test_dex"
cp -r "$SRC/assets" "$TEST_APP/assets"
cp -r "$SRC/res" "$TEST_APP/res"
cp -r "$SRC/src" "$TEST_APP/src"

# OTA desligado no build de teste + versao de teste no ota_config
cat > "$TEST_APP/assets/ota_config.js" <<'OTA'
// Build de teste (ai.holly.app.test) — OTA desligado de proposito.
window.HOLLY_OTA_CONFIG = {
  manifestUrl: '',
  autoCheck: false,
  checkDelayMs: 0,
  sourceVersionCode: 24,
  sourceVersionName: '5.6.0-test'
};
OTA

"$PY" - "$SRC/AndroidManifest.xml" "$TEST_APP/AndroidManifest.xml" "$TEST_PKG" "$TEST_CODE" "$TEST_NAME" <<'PY'
import re, sys
src, dst, pkg, code, name = sys.argv[1:6]
s = open(src, encoding='utf-8').read()
s = s.replace('package="ai.holly.app"', 'package="%s"' % pkg, 1)
s, n1 = re.subn(r'android:versionCode="[0-9]*"', 'android:versionCode="%s"' % code, s, count=1)
s, n2 = re.subn(r'android:versionName="[^"]*"', 'android:versionName="%s"' % name, s, count=1)
assert n1 == 1 and n2 == 1, 'version attrs nao encontrados no manifest'
s = s.replace('android:label="Holly.Ai"', 'android:label="Holly.Ai Test"', 1)
s = s.replace('android:name=".MainActivity"', 'android:name="ai.holly.app.MainActivity"', 1)
s = s.replace('android:name=".OtaProvider"', 'android:name="ai.holly.app.OtaProvider"', 1)
s = s.replace('android:authorities="ai.holly.app.ota"', 'android:authorities="%s.ota"' % pkg, 1)
open(dst, 'w', encoding='utf-8').write(s)
print('[build-test] manifest', pkg, code, name)
PY

echo "[build-test] Holly.Ai Test v$TEST_NAME (code $TEST_CODE)"
"$JAVAC" -classpath "$ANDROID_JAR" -d "$BUILD/test_classes" "$TEST_APP"/src/ai/holly/app/*.java
"$AAPT" package -f -M "$TEST_APP/AndroidManifest.xml" -S "$TEST_APP/res" -I "$ANDROID_JAR" -F "$BUILD/test_unaligned.apk" -A "$TEST_APP/assets"
"${D8[@]}" --lib "$ANDROID_JAR" --min-api 29 --output "$BUILD/test_dex" "$BUILD"/test_classes/ai/holly/app/*.class

"$PY" - "$BUILD/test_unaligned.apk" "$BUILD/test_unaligned2.apk" "$BUILD/test_dex/classes.dex" <<'PY'
import sys, zipfile
src, dst, dex = sys.argv[1:4]
with zipfile.ZipFile(src) as zi, zipfile.ZipFile(dst, 'w') as zo:
    for it in zi.infolist():
        zo.writestr(it, zi.read(it.filename))
    zo.write(dex, 'classes.dex')
PY

"$ZIPALIGN" -f 4 "$BUILD/test_unaligned2.apk" "$BUILD/test_aligned.apk"
APK="$DIST/Holly.Ai-$TEST_NAME.apk"
"${APKSIGNER[@]}" sign --ks "$KS" --ks-pass "pass:$KS_PASS" --key-pass "pass:$KEY_PASS" \
  --ks-key-alias "$KEY_ALIAS" --min-sdk-version 29 --v1-signing-enabled true \
  --v2-signing-enabled true --v3-signing-enabled false --out "$APK" "$BUILD/test_aligned.apk"
"${APKSIGNER[@]}" verify "$APK"
SIZE="$(wc -c < "$APK" | tr -d ' ')"
echo "[build-test] OK: $APK ($SIZE bytes)"
