#!/bin/bash
# Đóng gói APK. Cần: apt install aapt apksigner dalvik-exchange libandroid-23-java zipalign, JDK 8 trở lên.
# Dùng: KHOA=/duong/dan/khoa.p12 MATKHAU=... app/dong_goi.sh   (không bao giờ đưa file khóa lên git)
set -e
cd "$(dirname "$0")/.."
: "${KHOA:?}" "${MATKHAU:?}"
SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/assets/web" "$T/lop"
cp manifest.txt "$T/assets/web/"
grep -v '^#' manifest.txt | cut -d' ' -f3- | while read -r p; do mkdir -p "$T/assets/web/$(dirname "$p")"; cp "$p" "$T/assets/web/$p"; done
javac -encoding UTF-8 -nowarn -source 8 -target 8 -bootclasspath "$SDK" -d "$T/lop" app/src/com/demchotatca/khoahoc/*.java
(cd "$T/lop" && dalvik-exchange --dex --min-sdk-version=23 --output="$T/classes.dex" .)
aapt package -f -M app/AndroidManifest.xml -S app/res -A "$T/assets" -I "$SDK" -F "$T/a.apk"
(cd "$T" && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 "$T/a.apk" "$T/b.apk"
apksigner sign --ks "$KHOA" --ks-type PKCS12 --ks-pass env:MATKHAU --out tai/KhoaHoc.apk "$T/b.apk"
rm -f tai/*.idsig
apksigner verify --verbose tai/KhoaHoc.apk | head -5
