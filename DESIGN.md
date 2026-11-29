---
name: claude-switch
description: An unofficial local window for switching the Claude account Claude Code uses, one click or one key.
colors:
  accent: "#3b82f6"
  accent-text: "#6ea8fe"
  accent-soft: "#3b82f61f"
  amber: "#f2a93b"
  amber-soft: "#f2a93b1a"
  red: "#ff6b6b"
  red-soft: "#ff6b6b1a"
  green: "#3fb950"
  bg: "#0a0a0a"
  surface: "#111111"
  raised: "#171717"
  hover: "#222222"
  track: "#262626"
  border: "#242424"
  border-2: "#363636"
  text: "#ededed"
  text-2: "#a1a1a1"
typography:
  title-page:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  title-card:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  body-ui:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.5
  figure:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    fontFeature: "tnum"
  mono:
    fontFamily: "Geist Mono, ui-monospace, SF Mono, Cascadia Mono, monospace"
    fontSize: "12px"
    fontWeight: 400
  key:
    fontFamily: "Geist Mono, ui-monospace, SF Mono, Cascadia Mono, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1
rounded:
  key: "4px"
  item: "6px"
  control: "8px"
  popover: "10px"
  card: "12px"
  pill: "999px"
spacing:
  "4": "4px"
  "6": "6px"
  "8": "8px"
  "10": "10px"
  "12": "12px"
  "14": "14px"
  "16": "16px"
  "20": "20px"
  "24": "24px"
  "32": "32px"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "32px"
  button-hover:
    backgroundColor: "{colors.hover}"
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "32px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-2}"
    rounded: "{rounded.control}"
    height: "32px"
    width: "32px"
  button-ghost-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.text}"
  button-danger:
    backgroundColor: "{colors.red-soft}"
    textColor: "{colors.red}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "32px"
  button-block:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    height: "36px"
    width: "100%"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "16px"
  badge:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text-2}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 8px"
    height: "22px"
  badge-active:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-text}"
  badge-next:
    textColor: "{colors.text}"
  badge-resting:
    backgroundColor: "{colors.amber-soft}"
    textColor: "{colors.amber}"
  badge-signin:
    backgroundColor: "{colors.red-soft}"
    textColor: "{colors.red}"
  meter-bar:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.pill}"
    height: "4px"
  meter-fill:
    backgroundColor: "{colors.text-2}"
  meter-fill-high:
    backgroundColor: "{colors.amber}"
  meter-fill-full:
    backgroundColor: "{colors.red}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body-ui}"
    rounded: "{rounded.control}"
    padding: "0 10px"
    height: "32px"
  switch:
    backgroundColor: "{colors.border-2}"
    rounded: "{rounded.pill}"
    width: "32px"
    height: "18px"
  switch-on:
    backgroundColor: "{colors.accent}"
  menu:
    backgroundColor: "{colors.raised}"
    rounded: "{rounded.popover}"
    padding: "4px"
  menu-item:
    textColor: "{colors.text}"
    typography: "{typography.body-ui}"
    rounded: "{rounded.item}"
    padding: "0 10px"
    height: "32px"
  toast:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    typography: "{typography.body-ui}"
    rounded: "{rounded.popover}"
    padding: "10px 14px"
  kbd:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text-2}"
    typography: "{typography.key}"
    rounded: "{rounded.key}"
    height: "18px"
---

# Design System: claude-switch

## Overview

**Creative North Star: "The Quiet Utility"**

claude-switch is a small local tool built to the category standard: the neutral, hairline, near-monochrome register of Vercel, Linear and Raycast, played straight. Nothing in the window is a metaphor. Accounts are cards with identical anatomy laid side by side at equal weight, so session and week usage compare at a glance and the switch is one click (or one key, 1 to 9) away. The visual system exists to make three facts legible: which account is active, how full each one is, and when each resets.

Density is moderate and even. One sans family (Geist) carries every word of interface text with tabular figures for numbers; Geist Mono appears only for paths, command flags and key caps. Colour is held back so that the few places it appears carry meaning: blue marks the active account and keyboard focus, amber and red speak only about limits and failure. Both system themes are first-class; every token has a dark and a light value and the window follows `prefers-color-scheme`.

Motion is functional and short. The one signature move is the active ring travelling from the old card to the new one on a switch. Everything else is a quick fade, pop or slide, and all of it stops under reduced motion.

**Key Characteristics:**
- Equal-weight account cards in an auto-fill grid, same anatomy every time.
- Neutral greys with hairline borders; one blue accent with a fixed job list.
- Monochrome primary buttons (text-coloured fill), never blue.
- Plain-word states: Active, Next up, Available, Resting, Sign-in needed.
- Dark and light themes from the same token names.
- One signature motion: the active ring moves on switch.

## Colors

A near-black (or off-white) neutral ramp with one blue accent and two warning hues reserved for limits and errors. Frontmatter values are the dark theme; the light theme redefines the same names under `prefers-color-scheme: light`.

### Primary
- **Switch Blue** (accent): the active account's 2px ring, the on state of the Switch automatically switch, the keyboard focus outline, and the text-selection tint (32% mix). Light: #2563eb.
- **Active Badge Blue** (accent-text): text and dot of the Active badge only. Light: #1d4ed8.
- **Blue Wash** (accent-soft): fill of the Active badge. Light: #2563eb12.

### Secondary
- **Limit Amber** (amber): Resting badge, and meter fills at 80% or more. Light: #9a5800 (darkened for contrast on white).
- **Amber Wash** (amber-soft): Resting badge fill. Light: #f2a93b24.

### Tertiary
- **Error Red** (red): Sign-in needed badge, meter fills at 100%, danger buttons and menu items, error toast text. Light: #cf222e.
- **Red Wash** (red-soft): Sign-in needed badge fill and danger button fill. Light: #cf222e12.
- **Running Green** (green): the 7px dot before "Claude Code: n sessions running" in the footer, and nothing else. Light: #1a7f37.

### Neutral
- **Ground** (bg): page, header and sticky footer background; also the text colour on primary buttons. Light: #fafafa.
- **Card Surface** (surface): cards, default buttons, inputs and selects. Light: #ffffff.
- **Raised** (raised): menus, toast, badges, key caps, read-only inputs. Light: #ffffff.
- **Hover** (hover): hover fill for buttons, ghost buttons and menu items. Light: #f2f2f3.
- **Track** (track): empty meter track. Light: #ececed.
- **Hairline** (border): card borders, header and footer rules, the divider above usage. Light: #e6e6e8.
- **Control Edge** (border-2): button and input borders, menu border, dashed Add tile, switch off state, the inactive status dot. Light: #d6d6d9.
- **Ink** (text): primary text and the primary-button fill. Light: #171717.
- **Muted Ink** (text-2): secondary text, labels, meter fills below 80%, ghost buttons, icons. Light: #5e5e63.

### Named Rules
**The Four Jobs Rule.** Blue does exactly four things: marks the active account (ring and badge), shows keyboard focus, fills the switch when on, and tints text selection. It never fills a button, never decorates, never marks hover.

**The Monochrome Primary Rule.** The primary button is filled with the text colour and labelled in the ground colour. Emphasis comes from contrast, not hue.

**The Limits Speak in Warm Colours Rule.** Amber and red only ever report a limit or a failure: amber at 80% and up or a resting account, red at 100%, a needed sign-in, an error, or a destructive action. Below 80% a meter is muted grey, not green.

## Typography

**Display Font:** none; the window has no display tier.
**Body Font:** Geist (variable, self-hosted woff2), with system-ui, -apple-system, Segoe UI, sans-serif
**Label/Mono Font:** Geist Mono (self-hosted), with ui-monospace, SF Mono, Cascadia Mono, monospace

**Character:** A single neutral grotesque at small, tight sizes, the Vercel register. Mono is a functional voice for things the user would type: paths, `--continue`, key caps.

### Hierarchy
- **Page title** (600, 20px, 1.3, -0.015em): "Accounts", with its count in 400 muted tabular figures.
- **Card title** (600, 15px, 1.35, -0.01em): account name, Add form heading. Brand name and Add tile title use 600 at 14px.
- **Body** (400, 14px, 1.5): document base.
- **Interface text** (400 or 500, 13px): buttons (500), hint line (max 68ch), emails, meter labels, menu items, footer, toast, form labels (500).
- **Label** (500, 12px): badges; 400 at 12px for reset times, field hints and the footer path select (mono).
- **Key cap** (500, 11px, line-height 1, mono): the 1 to 9 shortcut on each Switch button.

### Named Rules
**The Tabular Figures Rule.** Every percentage and count uses tabular figures so meters line up across cards.

**The Mono Is for Typing Rule.** Geist Mono appears only for paths, command flags and key caps; never for headings, labels or numbers.

## Layout

A centred column capped at 1120px: horizontal padding is `max(16px, (100vw - 1120px) / 2)`, shared by header, intro, grid and footer so all edges align. The header is 56px tall with a bottom hairline. The intro (title, count, one-line hint, and the switch at right) sits at 32px top / 20px bottom padding and wraps with 12px by 32px gaps.

Accounts fill a CSS grid of `repeat(auto-fill, minmax(256px, 1fr))` with 16px gaps, so cards are always equal width; the dashed Add account tile is always the last cell. Inside a card the stack runs at 14px gaps, with 16px padding: head (name, email and plan, overflow button), badge, a hairline-topped usage block (12px between Session and Week meters, 6px from label to bar), browser profile select, then a full-width Switch button pinned to the bottom so buttons align across a row.

The footer is sticky at the bottom with a top hairline (about 58px tall); the toast sits 12px above it, aligned to the right gutter. At 640px and below the header's separator and unofficial note hide, the intro tightens to 24px top padding, the footer becomes static and the toast drops to 16px from the bottom.

Spacing is a small 2px-stepped rhythm (4, 6, 8, 10, 12, 14, 16, 20, 24, 32px); 8, 12 and 16 do most of the work.

## Elevation & Depth

Flat, hairline-led. In dark, cards have no shadow; depth comes from the one-step lift of surface over ground and a 1px border. In light, cards carry a barely-there contact shadow. Real shadows are reserved for things that float above the page: the overflow menu and the status toast.

### Shadow Vocabulary
- **Card contact, light only** (`box-shadow: 0 1px 2px #0000000a`): resting cards in the light theme. Dark: none.
- **Popover** (dark `box-shadow: 0 16px 36px -12px #000000c0, 0 2px 6px #00000080`; light `0 16px 36px -14px #00000033, 0 2px 6px #0000000f`): overflow menu and status toast only.
- **Switch knob** (`box-shadow: 0 1px 2px #0000004d`): the white knob of the switch.

### Named Rules
**The Only Floaters Cast Shadows Rule.** A shadow means "this is above the page". Menus and the toast get one; cards, buttons and inputs do not (beyond the light-theme contact shadow on cards).

## Shapes

Soft, consistent corners stepped by nesting: 12px cards contain 8px controls; 10px popovers contain 6px items; key caps are 4px. Badges, meter bars and the switch are full pills (999px). Small round dots (6px in badges, 7px for the Claude Code status) are the only circles. Borders are always 1px hairlines except the 2px active ring, which sits on the card's edge (`inset: -1px`) with the card's own 12px radius. The Add tile is the one dashed border, and turns solid when it opens into the form. Icons are 16px line icons, 1.6 stroke, round caps and joins.

## Components

### Buttons
Standard, quiet, 32px tall.
- **Shape:** gently rounded (8px), 1px Control Edge border, 13px / 500 labels, 8px icon gap.
- **Default:** Card Surface fill, Ink text; hover to Hover fill. Colour transitions 0.15s.
- **Primary:** text-colour fill and border, ground-colour label; hover mixes 84% text into ground. Used for Add account and Sign in.
- **Ghost / icon:** transparent, muted text, 32px square for the overflow trigger; hover or open shows the Hover fill and Ink text.
- **Block (Switch):** full card width, 36px tall, with its 1 to 9 key cap pinned 8px from the right. On the active card it reads "Active" with a check icon and is disabled (transparent fill, hairline border, muted text).
- **Danger:** red text, red-soft fill, 45% red border; used only for the Remove confirmation.
- **Busy:** pointer events off, key cap hidden, a 12px spinning ring (0.7s linear) appended.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Card Surface with a Hairline border.
- **Shadow Strategy:** none in dark, contact shadow in light (see Elevation).
- **Active:** a 2px Switch Blue ring over the border (`view-transition-name: active-ring`), plus the Active badge and `aria-current`.
- **Internal Padding:** 16px, 14px between sections.

### Badges (account state)
A 22px pill with a 6px dot in the current colour, 12px / 500 text, raised fill and hairline border. Five plain-word states:
- **Active:** blue text and dot on Blue Wash, 35% blue border.
- **Next up:** neutral, Ink text (shown only with three or more accounts).
- **Available:** neutral, Muted Ink text.
- **Resting · back at/by {time}:** Limit Amber on Amber Wash, 32% amber border.
- **Sign-in needed:** Error Red on Red Wash, 32% red border; the usage block then shows the reason and a "Sign in again" button.

### Usage meters
Two rows, Session and Week. Label at left in muted 13px; value at right in 500 tabular figures, followed by "· resets {time}" in 12px muted. A 4px pill bar on the Track colour; the fill is Muted Ink below 80%, Limit Amber from 80%, Error Red at 100%, and animates width over 0.6s. While data is loading the bar is empty, the value reads "Checking…", and the bar pulses (opacity to 0.4, 1.4s).

### Inputs / Fields
- **Style:** 32px, 8px radius, Control Edge border, Card Surface fill, 13px text, 10px side padding. Selects use a custom 14px chevron and 30px right padding.
- **Hover:** border mixes toward Muted Ink (60%).
- **Focus:** text inputs take a Switch Blue border plus the global 2px blue focus outline at 2px offset.
- **Read-only:** Raised fill, muted text (the locked name when signing in again).
- **Field labels:** 13px / 500 with a 6px gap; optional hints in 12px muted.

### Switch
A 32 by 18px pill, Control Edge when off, Switch Blue when on, with a 14px white knob that slides 14px on the shared ease (0.25s). Labelled "Switch automatically" at 13px / 500.

### Overflow menu
A Raised popover, 10px radius, 4px padding, Control Edge border, popover shadow, at least 232px wide, anchored top-right below its trigger. Items are 32px, 6px radius, 16px muted icon plus 13px label; hover and keyboard focus share the Hover fill. Disabled items drop to 45% opacity; a hairline separates the red "Remove from this computer" item. Opens with a 0.14s pop (from 97% scale, 2px up).

### Add account tile and form
The last grid cell: a transparent card with a dashed Control Edge border, a centred 16px plus in an 8px-radius bordered square, a 14px / 600 title and a muted one-line explanation (max 30ch); hover fills it with Card Surface. Opened, it becomes a solid card holding a 15px heading, a muted note, Name and optional Email fields, and Sign in (primary) with Cancel.

### Status toast
Bottom right, 12px above the footer, max 440px. Raised fill, Control Edge border, popover shadow, 10px radius, 13px text. Slides up 6px while fading in (opacity 0.2s, transform 0.35s on the shared ease). Messages fade after six seconds; errors turn the text red and stay.

### Footer bar
Sticky, ground-coloured, with a top hairline. "Claude Code" status with a 7px dot (Control Edge when not running, Running Green when sessions are running), the "Reopen Claude in" label, a recent-folder select in 12px Geist Mono, and an "Open with `--continue`" button.

### Header
56px, hairline below: the 22px rounded-square two-arrow mark in Ink with ground-coloured arrows, the 14px / 600 name, a 16px vertical hairline, the muted "Unofficial · nothing leaves this computer" note, and Add account (primary) at right.

### Motion
Shared ease `cubic-bezier(.16, 1, .3, 1)`. Signature: on a switch the page update runs in a view transition; the active ring glides from the old card to the new one over 0.45s, while the rest of the page crossfades in 0.18s. Under `prefers-reduced-motion: reduce` every animation and transition is off and the switch applies without a view transition.

## Do's and Don'ts

### Do:
- **Do** keep every account card the same anatomy and width; the grid decides columns (min 256px).
- **Do** reserve blue for the active account, keyboard focus, the switch's on state and selection.
- **Do** fill primary buttons with the text colour, never the accent.
- **Do** colour meters by threshold only: muted below 80%, amber from 80%, red at 100%.
- **Do** name states in plain words: Active, Next up, Available, Resting, Sign-in needed.
- **Do** use tabular figures for every percentage and count.
- **Do** define every colour for both dark and light themes under the same token name.
- **Do** keep the ring transition as the only expressive motion, and turn all motion off under reduced motion.
- **Do** keep the "Unofficial" note visible in the header on desktop widths.

### Don't:
- **Don't** use Anthropic's logo, wordmark or brand marks, or anything that implies an official product.
- **Don't** bring back the switchboard metaphor: no jacks, sockets, patch cords, plugs, brass or walnut, and no "connected/patched" vocabulary.
- **Don't** add avatar circles or initials to accounts; the name and email identify them.
- **Don't** use blue on buttons, hover states, or decoration.
- **Don't** colour a healthy meter green; green is only the Claude Code running dot.
- **Don't** add shadows to cards in dark or to buttons and inputs in either theme.
- **Don't** use mono for headings, labels or numbers.
- **Don't** add dashboard chrome (side navigation, charts, stat tiles) around the cards.
