#!/bin/sh
# Installs Patch on macOS and Linux, or updates it:
#
#   curl -fsSL https://patch.smr.gg/install.sh | sh
#
# Everything goes in your home folder, so it needs no password. To remove Patch:
#
#   curl -fsSL https://patch.smr.gg/install.sh | sh -s -- --uninstall
set -eu

site="https://patch.smr.gg"

say() { [ "$quiet" = 1 ] || printf '%s\n' "$*"; }
fail() { printf 'Patch: %s\n' "$*" >&2; exit 1; }

# All of it is in one function, so that half a download runs nothing.
main() {
  quiet=0
  remove=0
  for a in "$@"; do
    case "$a" in
      --update) quiet=1 ;;
      --uninstall) remove=1 ;;
      *) fail "I don't know $a." ;;
    esac
  done

  bin="$HOME/.local/bin"
  data="${XDG_DATA_HOME:-$HOME/.local/share}"
  case "$(uname -s)/$(uname -m)" in
    Darwin/arm64) kind=macos-arm64 ;;
    # A shell under Rosetta says x86_64 on Apple silicon too.
    Darwin/x86_64) if [ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" = 1 ]; then kind=macos-arm64; else kind=macos-x64; fi ;;
    Linux/x86_64) kind=linux-x64 ;;
    *) fail "there is no build for $(uname -s) on $(uname -m) yet." ;;
  esac

  if [ "$remove" = 1 ]; then
    rm -f "$bin/patch-gui" "$bin/patch-tui" "$data/applications/patch-gui.desktop" "$data/icons/hicolor/scalable/apps/patch-gui.svg"
    case "$kind" in macos-*) rm -rf "$HOME/Applications/Patch.app" ;; esac
    say "Patch is removed."
    return
  fi

  case "$kind" in
    macos-*)
      major="$(sw_vers -productVersion | cut -d. -f1)"
      [ "$major" -ge 15 ] || fail "it needs macOS 15 or newer."
      ;;
    linux-*)
      # musl's ldd has no such line, and its systems can't run the build.
      glibc="$( (ldd --version 2>/dev/null || true) | sed -n '1s/.* \([0-9]*\.[0-9]*\)$/\1/p')"
      [ -n "$glibc" ] || fail "it needs a Linux with glibc 2.39 or newer, such as Ubuntu 24.04 or Fedora 40."
      [ "$(printf '2.39\n%s\n' "$glibc" | sort -V | head -n 1)" = 2.39 ] || fail "it needs glibc 2.39 or newer, such as in Ubuntu 24.04 or Fedora 40. This is $glibc."
      ;;
  esac

  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  file="patch-$kind.tar.gz"
  version="$(curl -fsSL "$site/releases/version.txt")" || fail "can't reach $site."
  say "Getting Patch $version..."
  curl -fsSL "$site/releases/$file" -o "$tmp/$file" || fail "the download didn't finish. Try again."
  curl -fsSL "$site/releases/SHA256SUMS" -o "$tmp/sums" || fail "the download didn't finish. Try again."
  want="$(awk -v f="$file" '$2 == f { print $1 }' "$tmp/sums")"
  if command -v sha256sum >/dev/null 2>&1; then have="$(sha256sum "$tmp/$file")"; else have="$(shasum -a 256 "$tmp/$file")"; fi
  [ -n "$want" ] && [ "$want" = "${have%% *}" ] || fail "the download is damaged. Try again."
  mkdir "$tmp/new"
  tar -xzf "$tmp/$file" -C "$tmp/new"
  case "$kind" in
    macos-*) "$tmp/new/Patch.app/Contents/MacOS/patch-gui" --version >/dev/null || fail "this build doesn't run here." ;;
    linux-*) "$tmp/new/patch-gui" --version >/dev/null || fail "this build doesn't run here." ;;
  esac

  # The program is put beside the old one, then takes its place in one step: a copy that is open
  # keeps running.
  mkdir -p "$bin"
  rm -f "$bin/patch-tui"
  put() { cp "$1" "$bin/.$2.new" && chmod 755 "$bin/.$2.new" && mv -f "$bin/.$2.new" "$bin/$2"; }
  case "$kind" in
    macos-*)
      apps="$HOME/Applications"
      mkdir -p "$apps"
      rm -rf "$apps/.Patch.new" "$apps/.Patch.old"
      cp -R "$tmp/new/Patch.app" "$apps/.Patch.new"
      if [ -d "$apps/Patch.app" ]; then mv "$apps/Patch.app" "$apps/.Patch.old"; fi
      mv "$apps/.Patch.new" "$apps/Patch.app"
      rm -rf "$apps/.Patch.old"
      ln -sf "$apps/Patch.app/Contents/MacOS/patch-gui" "$bin/patch-gui"
      ;;
    linux-*)
      put "$tmp/new/patch-gui" patch-gui
      mkdir -p "$data/applications" "$data/icons/hicolor/scalable/apps"
      cp "$tmp/new/patch.svg" "$data/icons/hicolor/scalable/apps/patch-gui.svg"
      cat > "$data/applications/patch-gui.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=Patch
Comment=A GitHub client
Exec="$bin/patch-gui"
Icon=patch-gui
StartupWMClass=patch-gui
Categories=Development;
DESKTOP
      ;;
  esac

  if [ "$quiet" = 1 ]; then return; fi
  say "Patch $version is installed."
  case "$kind" in macos-*) say "  Patch.app is in ~/Applications" ;; *) say "  Patch is in your app menu" ;; esac
  say "  patch-gui opens the window"
  case ":$PATH:" in
    *":$bin:"*) ;;
    *)
      case "${SHELL##*/}" in zsh) rc="$HOME/.zshrc" ;; bash) rc="$HOME/.bashrc" ;; *) rc="$HOME/.profile" ;; esac
      line='export PATH="$HOME/.local/bin:$PATH"'
      grep -qsF "$line" "$rc" || printf '\n%s\n' "$line" >> "$rc"
      say "  It is on your PATH in new terminals ($rc)"
      ;;
  esac
  if ! command -v gh >/dev/null 2>&1; then
    say ""
    say "Patch signs in through the GitHub CLI. Get it from https://cli.github.com, then run: gh auth login"
  elif ! gh auth status >/dev/null 2>&1; then
    say ""
    say "Sign the GitHub CLI in, and Patch is too: gh auth login"
  fi
}

main "$@"
