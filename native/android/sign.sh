#!/usr/bin/env bash
set -euo pipefail
umask 077
bt="$ANDROID_HOME/build-tools/35.0.0"
store="$RUNNER_TEMP/mizan.p12"
passfile="$RUNNER_TEMP/mizan.pass"
trap 'rm -f "$store" "$passfile"' EXIT
if [[ -n "${SIGNING_STORE:-}" && -n "${SIGNING_PASSWORD:-}" ]]; then
  printf '%s' "$SIGNING_STORE" | base64 -d > "$store"
else
  [[ -z "${SIGNING_STORE:-}${SIGNING_PASSWORD:-}" ]] || exit 1
  if [[ -f native/android/released.sha256 ]]; then
    echo "Configure the original signing key before publishing another APK."
    exit 1
  fi
  export SIGNING_PASSWORD="$(openssl rand -hex 32)"
  printf '%s' "$SIGNING_PASSWORD" > "$passfile"
  keytool -genkeypair -storetype PKCS12 -keystore "$store" -alias mizan -keyalg RSA -keysize 3072 -validity 10950 -dname "CN=Mizan Android" -storepass:env SIGNING_PASSWORD
  tar -C "$RUNNER_TEMP" -cf - mizan.p12 mizan.pass | openssl cms -encrypt -binary -aes-256-cbc -outform DER -out out/signing-backup.cms native/android/recovery.crt
fi
"$bt/apksigner" sign --ks "$store" --ks-key-alias mizan --ks-pass env:SIGNING_PASSWORD --out out/Mizan.apk build/aligned.apk
"$bt/apksigner" verify --verbose --print-certs out/Mizan.apk
keytool -exportcert -alias mizan -keystore "$store" -storepass:env SIGNING_PASSWORD | sha256sum | cut -d' ' -f1 > out/certificate.sha256
if [[ -f native/android/released.sha256 ]]; then
  diff -w native/android/released.sha256 out/certificate.sha256
fi
