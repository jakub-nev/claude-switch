# claude-switch

Switch [Claude Code](https://claude.com/claude-code) between several Claude accounts in one click, and keep working in the same conversation when one account hits its usage limit.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/claude-switch-3-light.png">
  <img src="docs/claude-switch-3-dark.png" width="760" alt="claude-switch window: the active account in large type over a hangar photograph with its session and weekly usage, a dark timeline of when each account's session resets with the next-up account and why, then one row per account with its session and weekly usage. The active account carries a yellow stub, one is next up, and a third is resting until its limit resets. Auto switch and Smart pick toggles sit in the top bar.">
</picture>

> Unofficial community tool. Not affiliated with or endorsed by Anthropic. Nothing leaves your computer.

- **Any number of accounts.** Sign in to each one once; switching swaps Claude Code's stored login instead of logging in again.
- **See each account's limits.** Every account shows how much of its 5-hour session and weekly limit is used, and when each resets (the same numbers as Claude Code's `/usage`).
- **Switches before you hit a limit.** With automatic switching on, once the active account passes 90% of its session or weekly limit, your next prompt goes to the next-up account (see below). If a reply still runs into a limit, it switches then and you type `continue` in the same window. Open sessions pick up a switch on their next message.
- **Asks before a switch you may not need.** The new account has to read every open chat again, which uses its limit. So when you switch in the window while chats are open and the active account still has room, it asks first. Automatic switching, the tray and the `claude-switch` command don't ask.
- **Picks the next account smartly.** Use it or lose it: among accounts with plenty of room, the one whose 5-hour session resets soonest goes first, because its unused room would vanish anyway. Accounts that haven't started a session wait in reserve, and an account burning its weekly limit faster than the week passes is held back. When nothing qualifies, the one with the most room wins. The window shows the pick and why, on a timeline of when each account's session resets, and `claude-switch list` prints it. It never switches more often than before. Prefer the plain rule? Turn **Smart pick** off in the window or run `claude-switch smart off`, and it simply takes the account with the most room left.
- **Remote Control follows the switch.** Claude Code ends [Remote Control](https://code.claude.com/docs/en/remote-control) when the signed-in account changes, because a remote session belongs to one claude.ai account. After a switch, every session that had it on gets it back on the new account once its current reply is done: claude-switch types `/remote-control` into sessions running in tmux, and reopens other sessions in a new terminal window (`claude --resume <id> --remote-control`, the old window's Claude is closed). You then find the session in the new account's Claude app. What it did is logged in `~/.claude-accounts/remote-control/log.txt`. On by default; turn it off with **Keep Remote Control** in the window's bottom bar or `claude-switch remote off`.
- **Your Claude Code sessions in one list.** Under the accounts, the window shows every running session and whether it is working, idle or needs you, then the latest finished ones. **Open** continues a finished session in a new terminal window on the active account, or joins one running in the background without stopping it. A session sitting idle in another window gets **Move**: it closes there and continues in a new window (claude-switch can't bring that window to the front). One that is working or waiting for you in its own window is left alone.
- **See what your sessions take up, and delete them.** Every finished session shows the size of everything Claude Code keeps for it, with the total above the list. The bin lists what would go and how big each part is: the conversation with its name and task list, its subagents' transcripts, saved tool outputs and attachments, file backups, temporary files (a scratch folder without the session's name on it can stay until the next restart), its prompts in the up-arrow history, and the older copy left behind when it moved to the background. Untick what you want to keep; without the conversation itself ticked, you free the space and can still continue the session. Deleting is for good. Your project's files and its memory stay, and a session that is still open can't be deleted.
- **Browser profiles for Claude in Chrome.** The extension only connects to Claude Code when it is signed in to the same account. Pair each account with a profile in Chrome, Edge, Brave, Vivaldi or Chromium, and switching opens the right one.
- **App window, tray icon (Windows), top-bar icon (Linux) and a CLI**, all sharing the same accounts. The window's title, the Windows tray's tooltip and the Linux top bar show the active account and its session usage, so you can see it with the window minimized. On Linux the top-bar icon comes and goes with the window (turn it off with **Top bar** in the bottom bar); it shows in Ubuntu's top bar, KDE, Cinnamon and XFCE, while other GNOME desktops need the AppIndicator extension.
- **Two looks for the window.** *Pass* (the default) or *Orbit*, a frosted dashboard where the active account's session usage is an arc around its key and a Switch card offers the next-up account. Pick one with **Pass / Orbit** in the top bar; the window remembers it.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/claude-switch-orbit-light.png">
  <img src="docs/claude-switch-orbit-dark.png" width="760" alt="claude-switch window in the Orbit design: on a soft haze, the active account's key number sits in a glass coin ringed by an orange arc showing its session usage, above a frosted card with its session and weekly limits and its name in large light type. Beside it, frosted cards show when each account's session resets, a Switch card from the active account to the next-up one with one dark button, and a list of every account with session and week meters, a browser profile and a Switch button.">
</picture>

Works on **Windows** and **Linux**. macOS is not supported (Claude Code keeps its login in the Keychain there).

## Install

- **Windows:** download [claude-switch-setup.exe](https://github.com/jakub-nev/claude-switch/releases/latest/download/claude-switch-setup.exe) and run it. It installs Node.js and Claude Code if they're missing, adds a Start menu entry, a tray icon that starts at sign-in, and the `claude-switch` command. The file isn't signed, so Windows may warn about an unknown publisher: choose **More info**, then **Run anyway**.
- **Ubuntu, Debian, Mint:** download [claude-switch.deb](https://github.com/jakub-nev/claude-switch/releases/latest/download/claude-switch.deb) and open it, or run `sudo apt install ./claude-switch.deb`. It needs Claude Code, and Node.js 18+, which the system adds by itself (Ubuntu 22.04 and Debian 11 only have an older one).
- **Other Linux, or from source:** download or clone this repository and run `./install.sh` (needs Node.js 18+), or `install.cmd` on Windows.

Then open claude-switch and click **Add account** for each of your Claude accounts. A browser page opens for each sign-in. Do this once on every computer: logins are never copied between machines, because Claude Code rotates its tokens and two machines sharing one copy would log each other out.

## Use

| | Window | Terminal |
|---|---|---|
| Switch account | **Switch**, or press `1`–`9` | `claude-switch <name>` / `claude-switch` (the next-up account) |
| Switch and reopen Claude | ⋯ → **Switch and reopen Claude** | `claude-switch <name> -c` |
| Continue a session | **Open** or **Move** in the Sessions list | `claude --resume` (Claude Code's own) |
| Delete a session, or just some of its files | the bin in the Sessions list | |
| Automatic switching | **Auto switch** in the top bar | `claude-switch auto on` |
| Smart pick on or off | **Smart pick** in the top bar | `claude-switch smart on` / `off` |
| Remote Control back after a switch | **Keep Remote Control** in the bottom bar | `claude-switch remote on` / `off` |
| Top-bar icon (Linux) | **Top bar** in the bottom bar | |
| Change the window's look | **Pass / Orbit** in the top bar | |
| Add an account | **Add account** | `claude-switch add <name> [email]` |
| Pair a browser profile | the browser menu on each account | |
| List with limits | the Session / Week meters on each account | `claude-switch list` |
| Check limits again now | the refresh button in the top bar | `claude-switch list` |

## How it works

Claude Code stores its login in `~/.claude/.credentials.json` (or `$CLAUDE_CONFIG_DIR`) and the account details under `oauthAccount` in `~/.claude.json`. claude-switch keeps a copy of both for each account in `~/.claude-accounts/profiles/` and swaps them in. Before every switch it saves the current account's newest tokens, so saved logins don't go stale. If Claude Code was signed in some other way (with `/login`, say), it can't tell whose tokens those are, so it doesn't save them: the window asks you to pick the account Claude Code should use instead.

Automatic switching adds three hooks to `~/.claude/settings.json`. A `UserPromptSubmit` hook (before each prompt) and a `Stop` hook (after each reply) move to the next-up account once the active one passes 90% of a limit (set `CLAUDE_SWITCH_AT` to change the threshold; limits are cached for a minute). The `Stop` hook catches a limit reached partway through a long reply, which Claude Code lets finish normally. A `StopFailure` hook (matcher `rate_limit`) is the fallback when a reply is cut off by a limit. The limited account rests until its real reset time. Turning it off removes all three hooks.

Limits come from the read-only endpoint Claude Code's `/usage` screen uses. For an account that isn't active, an expired access token is renewed with that account's own refresh token and saved straight back; the active account is left to Claude Code.

**Keep `~/.claude-accounts` private.** It contains live login tokens. Don't sync it, commit it or share it.

## Uninstall

- Windows: Settings → Apps → claude-switch, or `powershell -ExecutionPolicy Bypass -File install.ps1 -Uninstall` if you used `install.cmd`
- Ubuntu, Debian, Mint: `sudo apt remove claude-switch`
- `install.sh`: `./install.sh --uninstall`

All of them leave `~/.claude-accounts` in place; delete it to forget the saved logins.

## Notes

- Check the terms of your Claude plan before using several accounts.
- The window is a local page served on `127.0.0.1` with a random per-session token and opened as an app window in an installed Chromium browser.

## License

MIT, see [LICENSE](LICENSE). The bundled fonts are under the SIL Open Font License, see [assets/fonts/FONTS.md](assets/fonts/FONTS.md).
