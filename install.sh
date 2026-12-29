#!/bin/sh
# claude-switch installer for Linux.   ./install.sh   or   ./install.sh --uninstall
set -e
APP="${XDG_DATA_HOME:-$HOME/.local/share}/claude-switch"
BIN="$HOME/.local/bin"
DESKTOP="${XDG_DATA_HOME:-$HOME/.local/share}/applications/claude-switch.desktop"
SRC="$(cd "$(dirname "$0")" && pwd)"

if [ "$1" = "--uninstall" ]; then
  command -v node >/dev/null && node "$APP/claude-switch.js" auto off >/dev/null 2>&1 || true
  rm -rf "$APP" "$BIN/claude-switch" "$DESKTOP"
  echo "claude-switch removed. Your saved logins are still in ~/.claude-accounts (delete it to forget them)."
  exit 0
fi

command -v node >/dev/null || { echo "Node.js is required: https://nodejs.org (or your package manager)"; exit 1; }
if ! command -v claude >/dev/null; then
  echo "Installing Claude Code..."
  curl -fsSL https://claude.ai/install.sh | bash
fi

# App launchers don't load the shell setup that puts a node from nvm (or similar) on the PATH,
# so the launcher keeps the node found now, and falls back to any node on the PATH if that one is gone.
NODE="$(command -v node)"
mkdir -p "$APP" "$BIN" "$(dirname "$DESKTOP")"
cp "$SRC/claude-switch.js" "$SRC/ui.html" "$SRC/tray.py" "$APP/"
cp -r "$SRC/assets" "$APP/"
WMCLASS="$("$NODE" -e 'process.stdout.write(require(process.argv[1]).appWindowClass())' "$APP/claude-switch.js" 2>/dev/null || true)"
printf '#!/bin/sh\nNODE="%s"\n[ -x "$NODE" ] || NODE=node\nexec "$NODE" "%s/claude-switch.js" "$@"\n' "$NODE" "$APP" > "$BIN/claude-switch"
chmod +x "$BIN/claude-switch"
cat > "$DESKTOP" <<EOF
[Desktop Entry]
Type=Application
Name=claude-switch
Comment=Switch Claude Code between your Claude accounts
Exec="$BIN/claude-switch" ui
Icon=$APP/assets/icon.svg
${WMCLASS:+StartupWMClass=$WMCLASS}
Terminal=false
Categories=Development;
EOF

echo "Installed. Open it from your app menu or run: claude-switch ui"
case ":$PATH:" in *":$BIN:"*) ;; *) echo "Add $BIN to your PATH to use the claude-switch command.";; esac
