# Smart pick toggle, layout A and account backgrounds

## Why

The user found the window bland and too tall, and wants to be able to turn smart switching off. Over several mockup rounds (A wallet rows, B landscape grid, C current layout restyled, D lanes, E departure board; hero image panel, Nova composition, background photo) they chose layout A with a photographic background in the spirit of the Nova-1 reference, and suggested rotating several backgrounds.

## Goals

- **Smart pick toggle.** On (default) keeps today's use-it-or-lose-it + weekly-pace rule; Off picks the account with the most room left (the original rule). It's saved with the accounts (`smartPick` in `~/.claude-accounts/state.json`), switched in the window's top bar or with `claude-switch smart on|off`, and followed by both hooks, the plain `claude-switch` command, `list` and the window. With smart pick off, the next-up reason reads "it has the most room left (N% used)".
- **Layout A** at about 1000×760:
  - top bar: wordmark, "Unofficial · local", the Auto switch and Smart pick toggles, Add account
  - hero: "Now on · key N", the active account's name in big type, its email, plan and browser, and its Session and Week numbers with segmented bars and countdowns, over that account's background photo, which fades in from the right
  - the reset timeline as a dark ink band with the next-up reason
  - wallet rows, one short wide pass per account: a stub (key box; yellow with ACTIVE and a barcode when active) behind a perforation with notches, then name, email · plan and badge, Session and Week columns, browser profile, and Switch (dashed "Active" on the active row)
  - a slim dot-grid "Add account" row, which opens the add form in place
  - the Claude Code bar
- **Account backgrounds.** A set of six renders, generated locally with FLUX.2 Klein 4B in the ice/ink/yellow world, showing partial aircraft, hangars and tarmac but never a whole aircraft. Account i (in list order) gets background i mod 6, so a switch also changes the scene. The image changes only on a switch. The files are WebP at about 150 KB each, served from `assets/bg/`, each carrying its generation prompt.

## Non-goals and anti-goals

- No other change to switching behaviour, and no new settings beyond the toggle.
- No timed rotation, no motion on the photo, no whole-aircraft renders (their anatomy reads as AI).
- Nothing loaded from the network: the images ship with the app.

## Approaches considered

Layouts A–E (see Why). A was chosen; D (lanes) and E (board) stay on file as mockups. For backgrounds: a hero image panel and the Nova split composition were rejected in favour of a photo in the background. For rotation: random was rejected in favour of per-account assignment (a switch visibly changes the scene, and each account gets an identity).

## Constraints

Every existing feature and state stays: keys 1–9, the overflow menu (switch and reopen, open browser profile, mark not limited, rename, move, remove with confirm), the browser-profile select, add and sign-in-again forms, error and empty states, toasts, the view-transition signature (the yellow stub slides to the newly active row), reduced motion, light and dark, and narrow widths (the rows stack below 640 px).

## Left to the builder

Exact spacing and type sizes within DESIGN.md's Nova-1 system, and how the rows wrap at narrow widths.
