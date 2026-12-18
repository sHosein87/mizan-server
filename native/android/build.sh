#!/usr/bin/env bash
set -euo pipefail
sdk="${ANDROID_HOME:?}"
platform="$sdk/platforms/android-35/android.jar"
bt="$sdk/build-tools/35.0.0"
if [[ ! -f "$platform" || ! -x "$bt/d8" ]]; then
  "$sdk/cmdline-tools/latest/bin/sdkmanager" "platforms;android-35" "build-tools;35.0.0"
fi
mkdir -p out build/res/drawable-nodpi build/classes build/dex
cp icon-512.png build/res/drawable-nodpi/icon.png
sed -e "s/versionCode=\"1\"/versionCode=\"${GITHUB_RUN_NUMBER:-1}\"/" -e "s/versionName=\"1.0\"/versionName=\"1.0.${GITHUB_RUN_NUMBER:-1}\"/" native/android/AndroidManifest.xml > build/AndroidManifest.xml
"$bt/aapt2" compile --dir build/res -o build/res.zip
"$bt/aapt2" link -I "$platform" --manifest build/AndroidManifest.xml -o build/base.apk build/res.zip
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform" -d build/classes native/android/MainActivity.java
"$bt/d8" --min-api 26 --lib "$platform" --output build/dex build/classes/dev/enzonic/mizanapp/*.class
zip -j build/base.apk build/dex/classes.dex
"$bt/zipalign" -f -p 4 build/base.apk build/aligned.apk
