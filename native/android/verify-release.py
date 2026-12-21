"""Verify an offline-signed Mizan APK against a fresh build. Never reads signing credentials."""
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile

CERT = 'fc449f10a1c6538b70214ee468381cd40fb5dc51766f59d264ff415d1b76f41e'
ANDROID = '{http://schemas.android.com/apk/res/android}'


def contents(path):
    with zipfile.ZipFile(path) as apk:
        files = {}
        for entry in apk.infolist():
            name = entry.filename
            if name in files:
                raise ValueError('duplicate APK entry')
            if entry.file_size > 16 * 1024 * 1024 or len(files) >= 100:
                raise ValueError('unexpected APK size')
            files[name] = hashlib.sha256(apk.read(entry)).digest()
        return files


def verify(signed, build):
    tools = Path(os.environ['ANDROID_HOME']) / 'build-tools' / '35.0.0'
    subprocess.run([tools/'zipalign', '-c', '4', signed], check=True)
    info = subprocess.check_output([tools/'apksigner', 'verify', '--print-certs', signed], text=True)
    digests = [line.split(': ')[-1] for line in info.splitlines() if 'certificate SHA-256 digest:' in line]
    if digests != [CERT]:
        raise ValueError('unexpected signing certificate')
    manifest = ET.parse('native/android/AndroidManifest.xml').getroot()
    package = manifest.attrib['package']
    version = manifest.attrib[ANDROID+'versionName']
    code = manifest.attrib[ANDROID+'versionCode']
    badging = subprocess.check_output([tools/'aapt', 'dump', 'badging', signed], text=True)
    if not badging.startswith(f"package: name='{package}' versionCode='{code}' versionName='{version}'"):
        raise ValueError('package or version mismatch')
    if contents(build) != contents(signed):
        raise ValueError('APK differs from this build; use v2/v3 signing with v1 disabled')
    print('Verified Android', version, hashlib.sha256(Path(signed).read_bytes()).hexdigest())


if __name__ == '__main__':
    verify(sys.argv[1], sys.argv[2])
