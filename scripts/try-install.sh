#!/usr/bin/env bash
# Tries a build the way a person gets it: installs it with the real installer from a local copy of
# the website, takes pictures, opens the terminal app, lets it update itself while it is open, and
# removes it.
#
#   scripts/try-install.sh out 0.1.7 pictures
#
# `out` is what scripts/build.sh made. It installs into your own account, so it is for CI.
set -euo pipefail

out="$(cd "${1:?which build?}" && pwd)"
version=${2:?which version?}
mkdir -p "${3:?where do the pictures go?}"
pictures="$(cd "$3" && pwd)"
cd "$(dirname "$0")/.."

port=8099
at="http://127.0.0.1:$port"
web="$(mktemp -d)"
mkdir "$web/releases"
cp "$out"/patch-* "$web/releases/"
echo "$version" > "$web/releases/version.txt"
if command -v sha256sum > /dev/null; then sum() { sha256sum "$@"; }; else sum() { shasum -a 256 "$@"; }; fi
(cd "$web/releases" && sum patch-* | sed 's/ \*/  /' > SHA256SUMS)
for f in install.sh install.ps1; do sed "s#https://patch.smr.gg#$at#g" "website/src/install/$f" > "$web/$f"; done
python=python3; command -v python3 > /dev/null || python=python
"$python" -m http.server "$port" --bind 127.0.0.1 --directory "$web" 2> "$web/log" &
server=$!
trap 'kill $server 2>/dev/null || true' EXIT
for _ in $(seq 50); do if curl -fsS "$at/releases/version.txt" > /dev/null 2>&1; then break; fi; sleep 0.2; done

case "$(uname -s)" in
  MINGW* | MSYS*)
    bin="$(cygpath -u "$LOCALAPPDATA")/Programs/Patch"
    exe=.exe
    install() { powershell -NoProfile -ExecutionPolicy Bypass -Command "irm $at/install.ps1 | iex"; }
    remove() { powershell -NoProfile -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create((irm $at/install.ps1))) -Uninstall"; }
    native() { cygpath -w "$1"; }
    ;;
  *)
    bin="$HOME/.local/bin"
    exe=
    install() { curl -fsSL "$at/install.sh" | sh; }
    remove() { curl -fsSL "$at/install.sh" | sh -s -- --uninstall; }
    native() { echo "$1"; }
    ;;
esac

echo "--- install"
install
for app in patch-gui patch-tui; do
  said="$("$bin/$app$exe" --version | tr -d '\r')"
  [ "$said" = "$version" ] || { echo "::error::$app says it is '$said', not $version"; exit 1; }
done
echo "--- install over it"
install > /dev/null

echo "--- pictures"
shot() { # name address
  "$bin/patch-gui$exe" "$2" --shot "$(native "$pictures/$1.png")" --headless-daemon || { echo "::error::no picture of $2"; return 1; }
  [ -s "$pictures/$1.png" ]
}
shot code cli/cli &
code=$!
shot diff cli/cli/pull/9000/files
wait "$code"

echo "--- the terminal app"
PYTHONIOENCODING=utf-8 "$python" scripts/try-tui.py "$(native "$bin/patch-tui$exe")"

echo "--- update while it is open"
echo "${version%.*}.$((${version##*.} + 1))" > "$web/releases/version.txt"
: > "$web/log"
file() { ls -i "$bin/$1$exe" 2> /dev/null || true; }
gui="$(file patch-gui)"
tui="$(file patch-tui)"
PATCH_SITE="$at" "$bin/patch-gui$exe" cli/cli --headless-daemon &
app=$!
updated=0
for _ in $(seq 90); do
  if [ -n "$(file patch-gui)" ] && [ "$(file patch-gui)" != "$gui" ] && [ -n "$(file patch-tui)" ] && [ "$(file patch-tui)" != "$tui" ]; then updated=1; break; fi
  sleep 1
done
kill -0 "$app" 2> /dev/null || { echo "::error::it didn't stay open"; exit 1; }
if [ "$updated" = 0 ]; then
  echo "::error::it didn't update itself. What it asked for, and what the installer says:"
  cat "$web/log"
  install || true
  exit 1
fi
kill "$app" 2> /dev/null || true
wait "$app" 2> /dev/null || true
"$bin/patch-tui$exe" --version

echo "--- remove"
remove
if [ -e "$bin/patch-gui$exe" ] || [ -e "$bin/patch-tui$exe" ]; then echo "::error::it is still there"; exit 1; fi
echo "All of it works."
