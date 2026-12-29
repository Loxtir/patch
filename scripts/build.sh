#!/usr/bin/env bash
# Builds both apps for this system and packs them the way the installers unpack them.
#
#   scripts/build.sh 0.1.7 out
#
# Linux gives patch-linux-x64.tar.gz, Windows patch-windows-x64.zip, and a Mac with Apple silicon
# gives patch-macos-arm64.tar.gz and patch-macos-x64.tar.gz.
set -euo pipefail

version=${1:?which version?}
out=${2:?where to?}
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "build.sh: $version is not like 0.1.7" >&2; exit 2; }
mkdir -p "$out"
out="$(cd "$out" && pwd)"
cd "$(dirname "$0")/.."

# The version is compiled in. The files go back to how they were at the end.
stamped=(core/version.blood gui/package.blood tui/package.blood)
kept="$(mktemp -d)"
work="$(mktemp -d)"
cp --parents "${stamped[@]}" "$kept" 2>/dev/null || for f in "${stamped[@]}"; do mkdir -p "$kept/$(dirname "$f")"; cp "$f" "$kept/$f"; done
trap 'for f in "${stamped[@]}"; do cp "$kept/$f" "$f"; done; rm -rf "$kept" "$work"' EXIT
stamp() { sed "$1" "$2" > "$work/stamp"; cat "$work/stamp" > "$2"; }
stamp "s/VERSION: str = \"dev\"/VERSION: str = \"$version\"/" core/version.blood
stamp "s/version: \"0.1.0\"/version: \"$version\"/" gui/package.blood
stamp "s/version: \"0.1.0\"/version: \"$version\"/" tui/package.blood
grep -q "\"$version\"" core/version.blood

build() { # target folder [suffix]
  mkdir -p "$2"
  # One after the other: two first builds at once trip over Blood's lock on macOS.
  blood build patch_gui.main --release ${1:+--target "$1"} -o "$2/patch-gui${3:-}"
  blood build patch_tui.main --release ${1:+--target "$1"} -o "$2/patch-tui${3:-}"
  rm -f "$2"/*.lock
}

mac_app() { # folder arch
  local app="$1/Patch.app/Contents"
  mkdir -p "$app/MacOS" "$app/Resources" "$work/Patch.iconset"
  mv "$1/patch-gui" "$app/MacOS/patch-gui"
  cp THIRD-PARTY-NOTICES.md "$app/Resources"
  for s in 16 32 128 256 512; do
    sips -z "$s" "$s" assets/icon.png --out "$work/Patch.iconset/icon_${s}x${s}.png" > /dev/null
    sips -z "$((s * 2))" "$((s * 2))" assets/icon.png --out "$work/Patch.iconset/icon_${s}x${s}@2x.png" > /dev/null
  done
  iconutil -c icns "$work/Patch.iconset" -o "$app/Resources/Patch.icns"
  cat > "$app/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleIdentifier</key><string>gg.smr.patch</string>
  <key>CFBundleName</key><string>Patch</string>
  <key>CFBundleDisplayName</key><string>Patch</string>
  <key>CFBundleExecutable</key><string>patch-gui</string>
  <key>CFBundleIconFile</key><string>Patch</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$version</string>
  <key>CFBundleVersion</key><string>$version</string>
  <key>LSMinimumSystemVersion</key><string>15.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.developer-tools</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
  plutil -lint -s "$app/Info.plist"
  # Signed for this machine's rules only: a Mac won't start an unsigned program at all.
  codesign --force --sign - "$1/patch-tui"
  codesign --force --deep --sign - "$1/Patch.app"
}

case "$(uname -s)" in
  Linux)
    build "" "$work/linux"
    strip "$work/linux/patch-gui" "$work/linux/patch-tui"
    cp assets/icon.svg "$work/linux/patch.svg"
    cp THIRD-PARTY-NOTICES.md "$work/linux"
    tar -czf "$out/patch-linux-x64.tar.gz" -C "$work/linux" .
    ;;
  Darwin)
    export MACOSX_DEPLOYMENT_TARGET=15.0
    for arch in arm64 x64; do
      build "macos-$arch" "$work/$arch"
      strip -x "$work/$arch/patch-gui" "$work/$arch/patch-tui"
      mac_app "$work/$arch"
      COPYFILE_DISABLE=1 tar -czf "$out/patch-macos-$arch.tar.gz" -C "$work/$arch" Patch.app patch-tui
    done
    ;;
  MINGW* | MSYS*)
    build "" "$work/windows" .exe
    cp THIRD-PARTY-NOTICES.md "$work/windows"
    (cd "$work/windows" && 7z a -bso0 -tzip "$(cygpath -w "$out")\\patch-windows-x64.zip" ./*)
    ;;
  *) echo "build.sh: $(uname -s) isn't supported" >&2; exit 2 ;;
esac
ls -l "$out"
