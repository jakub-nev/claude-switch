#!/bin/sh
# Builds dist/claude-switch.deb (Ubuntu, Debian, Mint).   packaging/build-deb.sh 1.0.0
set -e
umask 022
VERSION="${1:?usage: packaging/build-deb.sh <version>}"
cd "$(dirname "$0")/.."
ROOT="$(mktemp -d)"
trap 'rm -rf "$ROOT"' EXIT
chmod 755 "$ROOT"
APP="$ROOT/usr/share/claude-switch"
mkdir -p "$APP" "$ROOT/usr/bin" "$ROOT/usr/share/applications" "$ROOT/usr/share/doc/claude-switch" "$ROOT/DEBIAN" dist

cp -r ui.html tray.py assets "$APP/"
install -m 755 claude-switch.js "$APP/"
ln -s ../share/claude-switch/claude-switch.js "$ROOT/usr/bin/claude-switch"
cp LICENSE "$ROOT/usr/share/doc/claude-switch/copyright"
cat > "$ROOT/usr/share/applications/claude-switch.desktop" <<END
[Desktop Entry]
Type=Application
Name=claude-switch
Comment=Switch Claude Code between your Claude accounts
Exec=/usr/bin/claude-switch ui
Icon=/usr/share/claude-switch/assets/icon.svg
Terminal=false
Categories=Development;
END

cat > "$ROOT/DEBIAN/control" <<END
Package: claude-switch
Version: $VERSION
Architecture: all
Maintainer: jakub-nev <jakub-nev@users.noreply.github.com>
Depends: nodejs (>= 18)
Recommends: python3-gi
Section: utils
Priority: optional
Homepage: https://github.com/jakub-nev/claude-switch
Description: Switch Claude Code between several Claude accounts
 Shows each account's usage limits, switches before one is reached, and lists
 your Claude Code sessions. Needs Claude Code. Unofficial community tool.
END
# The taskbar shows the window under claude-switch's icon only if the entry names the window, which depends on the browser.
cat > "$ROOT/DEBIAN/postinst" <<'END'
#!/bin/sh
set -e
C="$(node -e 'process.stdout.write(require("/usr/share/claude-switch/claude-switch.js").appWindowClass())' 2>/dev/null || true)"
F=/usr/share/applications/claude-switch.desktop
if [ -n "$C" ] && ! grep -q '^StartupWMClass=' "$F"; then sed -i "/^Icon=/a StartupWMClass=$C" "$F"; fi
END
# Automatic switching lives in each user's Claude Code settings. Left there, every prompt would run a hook that is gone.
cat > "$ROOT/DEBIAN/prerm" <<'END'
#!/bin/sh
set -e
[ "$1" = remove ] || exit 0
getent passwd | while IFS=: read -r user _ uid _ _ home _; do
  [ "$uid" -eq 0 ] || [ "$uid" -ge 1000 ] || continue
  grep -qs '/usr/share/claude-switch/claude-switch.js' "$home/.claude/settings.json" || continue
  runuser -u "$user" -- env -u CLAUDE_CONFIG_DIR HOME="$home" node /usr/share/claude-switch/claude-switch.js auto off </dev/null >/dev/null 2>&1 || true
done
END
chmod 755 "$ROOT/DEBIAN/postinst" "$ROOT/DEBIAN/prerm"

dpkg-deb --root-owner-group -Zxz --build "$ROOT" dist/claude-switch.deb
