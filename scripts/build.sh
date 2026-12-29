#!/usr/bin/env bash
# Holly.Ai — build assinado do APK Android.
# Uso: scripts/build.sh
# Saída: dist/Holly.Ai-<versionName>.apk
# Toolchain: detecta o ambiente local (~/tools) ou o Android SDK padrão (CI/ubuntu-latest).
# Overrides: HOLLY_JAVA_HOME, HOLLY_PYTHON, HOLLY_AAPT, HOLLY_ANDROID_JAR,
#            HOLLY_D8, HOLLY_ZIPALIGN, HOLLY_APKSIGNER, HOLLY_KEYSTORE,
#            HOLLY_KS_PASS, HOLLY_KEY_PASS, HOLLY_KEY_ALIAS, ANDROID_BUILD_TOOLS
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP="$ROOT/app"
BUILD="$ROOT/build"
DIST="$ROOT/dist"
mkdir -p "$BUILD" "$DIST"

# ---------- Bibliotecas locais dos binários aapt/zipalign (ambiente ~/tools) ----------
if [ -d "$HOME/tools/root/usr/lib/aarch64-linux-gnu" ]; then
  _L="$HOME/tools/root/usr/lib/aarch64-linux-gnu"
  export LD_LIBRARY_PATH="$_L/android:$_L:$HOME/tools/root/usr/lib:$HOME/tools/root/usr/lib/p7zip${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

# ---------- Java ----------
if [ -n "${HOLLY_JAVA_HOME:-}" ]; then JH="$HOLLY_JAVA_HOME"
elif [ -x "$HOME/tools/amazon-corretto-17.0.21.1.2-linux-aarch64/bin/javac" ]; then JH="$HOME/tools/amazon-corretto-17.0.21.1.2-linux-aarch64"
elif [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/javac" ]; then JH="$JAVA_HOME"
elif command -v javac >/dev/null 2>&1; then JH="$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")"
else echo "erro: javac não encontrado (defina HOLLY_JAVA_HOME ou JAVA_HOME)" >&2; exit 1; fi
JAVA="$JH/bin/java"
JAVAC="$JH/bin/javac"

# ---------- Python ----------
if [ -n "${HOLLY_PYTHON:-}" ]; then PY="$HOLLY_PYTHON"
elif [ -x "$HOME/tools/python/bin/python3" ]; then PY="$HOME/tools/python/bin/python3"
elif command -v python3 >/dev/null 2>&1; then PY="$(command -v python3)"
else echo "erro: python3 não encontrado" >&2; exit 1; fi

# ---------- Android SDK ----------
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$SDK" ] && [ -d /usr/local/lib/android/sdk ]; then SDK=/usr/local/lib/android/sdk; fi
BT_VER="${ANDROID_BUILD_TOOLS:-34.0.0}"

if [ -n "${HOLLY_AAPT:-}" ]; then AAPT="$HOLLY_AAPT"
elif [ -x "$HOME/tools/root/usr/bin/aapt" ]; then AAPT="$HOME/tools/root/usr/bin/aapt"
elif [ -x "$SDK/build-tools/$BT_VER/aapt" ]; then AAPT="$SDK/build-tools/$BT_VER/aapt"
else echo "erro: aapt (v1) não encontrado — instale build-tools $BT_VER" >&2; exit 1; fi

if [ -n "${HOLLY_ANDROID_JAR:-}" ]; then ANDROID_JAR="$HOLLY_ANDROID_JAR"
elif [ -f "$HOME/tools/android-34/android.jar" ]; then ANDROID_JAR="$HOME/tools/android-34/android.jar"
elif [ -f "$SDK/platforms/android-34/android.jar" ]; then ANDROID_JAR="$SDK/platforms/android-34/android.jar"
else echo "erro: android.jar (platform 34) não encontrado" >&2; exit 1; fi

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

# ---------- Keystore / versão ----------
KS="${HOLLY_KEYSTORE:-$ROOT/holly.keystore}"
KS_PASS="${HOLLY_KS_PASS:-hollypass}"
KEY_PASS="${HOLLY_KEY_PASS:-$KS_PASS}"
KEY_ALIAS="${HOLLY_KEY_ALIAS:-holly}"
[ -f "$KS" ] || { echo "erro: keystore não encontrado em $KS (defina HOLLY_KEYSTORE)" >&2; exit 1; }

MANIFEST="$APP/AndroidManifest.xml"
VERSION_CODE="$(sed -n 's/.*android:versionCode="\([0-9]*\)".*/\1/p' "$MANIFEST" | head -1)"
VERSION_NAME="$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' "$MANIFEST" | head -1)"
[ -n "$VERSION_CODE" ] && [ -n "$VERSION_NAME" ] || { echo "erro: versão não encontrada em $MANIFEST" >&2; exit 1; }
echo "[build] Holly.Ai v$VERSION_NAME (code $VERSION_CODE)"

# ---------- Compile ----------
rm -rf "$BUILD/classes" "$BUILD/dex" "$BUILD/unaligned.apk" "$BUILD/unaligned2.apk" "$BUILD/aligned.apk"
mkdir -p "$BUILD/classes" "$BUILD/dex"

"$JAVAC" -classpath "$ANDROID_JAR" -d "$BUILD/classes" "$APP"/src/ai/holly/app/*.java

"$AAPT" package -f -M "$MANIFEST" -S "$APP/res" -I "$ANDROID_JAR" -F "$BUILD/unaligned.apk" -A "$APP/assets"

"${D8[@]}" --lib "$ANDROID_JAR" --min-api 29 --output "$BUILD/dex" "$BUILD"/classes/ai/holly/app/*.class

"$PY" - "$BUILD/unaligned.apk" "$BUILD/unaligned2.apk" "$BUILD/dex/classes.dex" <<'PY'
import sys, zipfile
src, dst, dex = sys.argv[1:4]
with zipfile.ZipFile(src) as zi, zipfile.ZipFile(dst, 'w') as zo:
    for it in zi.infolist():
        zo.writestr(it, zi.read(it.filename))
    zo.write(dex, 'classes.dex')
PY

"$ZIPALIGN" -f 4 "$BUILD/unaligned2.apk" "$BUILD/aligned.apk"

APK="$DIST/Holly.Ai-$VERSION_NAME.apk"
"${APKSIGNER[@]}" sign --ks "$KS" --ks-pass "pass:$KS_PASS" --key-pass "pass:$KEY_PASS" \
  --ks-key-alias "$KEY_ALIAS" --min-sdk-version 29 --v1-signing-enabled true \
  --v2-signing-enabled true --v3-signing-enabled false --out "$APK" "$BUILD/aligned.apk"

"${APKSIGNER[@]}" verify "$APK"
SIZE="$(wc -c < "$APK" | tr -d ' ')"
echo "[build] OK: $APK ($SIZE bytes)"
