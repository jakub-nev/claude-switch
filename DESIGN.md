---
name: claude-switch
description: An unofficial local window for switching the Claude account Claude Code uses, one click or one key.
colors:
  ice: "#d3e7eb"
  teal-stock: "#c1dee4"
  frost-field: "#dbedf0"
  teal-panel: "#a8d0d8"
  ink: "#17242a"
  ink-muted: "#44585f"
  electric-yellow: "#f2ee1c"
  on-yellow: "#17242a"
  signal-pink: "#e0529b"
  signal-pink-text: "#a8195a"
  signal-pink-soft: "#e0529b1f"
  toast-error: "#ff9ccb"
  ice-dark: "#0d2226"
  teal-stock-dark: "#14343a"
  frost-field-dark: "#0f292e"
  teal-panel-dark: "#1f4a51"
  ink-dark: "#d6ecef"
  ink-muted-dark: "#93b6bd"
  signal-pink-dark: "#ff5fa8"
  signal-pink-text-dark: "#ff8cc4"
  signal-pink-soft-dark: "#ff5fa81f"
  toast-error-dark: "#a8195a"
  slab: "#17242a"
  on-slab: "#d3e7eb"
  on-slab-muted: "#8fb0b7"
  slab-dark: "#06171a"
  on-slab-dark: "#d6ecef"
  on-slab-muted-dark: "#7fa3aa"
typography:
  hero-name:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "68px"
    fontWeight: 600
    lineHeight: 0.82
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 88"
  hero-stat:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "46px"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
    fontVariation: "'wdth' 84"
  display:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
    fontVariation: "'wdth' 84"
  title:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 104"
  key-large:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    fontFeature: "tnum"
  form-heading:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.15
    fontVariation: "'wdth' 104"
  wordmark:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    letterSpacing: "0.01em"
    fontVariation: "'wdth' 112"
  countdown:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.25
    fontFeature: "tnum"
  body:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.08em"
  label:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.1em"
  stub-word:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    letterSpacing: "0.22em"
rounded:
  none: "0px"
  sm: "2px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "14px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
  stub: "72px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ice}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "32px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "32px"
  button-block:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ice}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "36px"
    width: "100%"
  button-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    height: "36px"
  button-danger:
    backgroundColor: "{colors.signal-pink-soft}"
    textColor: "{colors.signal-pink-text}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "32px"
  hero:
    backgroundColor: "{colors.teal-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "14px 22px"
    height: "150px"
  pass:
    backgroundColor: "{colors.teal-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "84px"
  pass-stub-active:
    backgroundColor: "{colors.electric-yellow}"
    textColor: "{colors.on-yellow}"
    typography: "{typography.stub-word}"
    rounded: "{rounded.none}"
    width: "72px"
  key-box:
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    size: "30px"
  key-box-large:
    textColor: "{colors.ink}"
    typography: "{typography.key-large}"
    rounded: "{rounded.none}"
    size: "38px"
  badge:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 7px"
    height: "21px"
  badge-active:
    backgroundColor: "{colors.electric-yellow}"
    textColor: "{colors.on-yellow}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "21px"
  badge-signin:
    backgroundColor: "{colors.signal-pink-soft}"
    textColor: "{colors.signal-pink-text}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "21px"
  input:
    backgroundColor: "{colors.frost-field}"
    textColor: "{colors.ink}"
    typography: "{typography.body-small}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "32px"
  meter-bar:
    backgroundColor: "{colors.teal-panel}"
    height: "8px"
  meter-notch:
    backgroundColor: "{colors.ink}"
    width: "2px"
    height: "11px"
  timeline:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.on-slab}"
    rounded: "{rounded.none}"
    padding: "9px 16px 10px"
  timeline-track:
    height: "64px"
  timeline-key:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.on-slab}"
    rounded: "{rounded.none}"
    size: "26px"
  timeline-key-active:
    backgroundColor: "{colors.electric-yellow}"
    textColor: "{colors.on-yellow}"
    rounded: "{rounded.none}"
    size: "26px"
  timeline-key-next:
    backgroundColor: "{colors.on-slab}"
    textColor: "{colors.slab}"
    rounded: "{rounded.none}"
    size: "26px"
  timeline-key-resting:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.signal-pink}"
    rounded: "{rounded.none}"
    size: "26px"
  menu:
    backgroundColor: "{colors.frost-field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "4px"
    width: "236px"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ice}"
    typography: "{typography.body-small}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
---

# Design System: claude-switch

## Overview

**Creative North Star: "The Race Pass"**

The window is a race-pass wallet. The active account leads in big type over its own hangar photograph, and every account below is a short, wide pass torn from the same ticket stock: a stub behind a dashed perforation, then its usage set as squared numerals in columns that line up pass to pass. Between them a dark reset band lays the next five hours out as a beaded scale, showing when each account's room comes back and which account is next up, and why. The window reads like a technical spec sheet, with ink on ice paper, tiny tracked micro-labels, numbered specs, a beaded scale and dot-grid fields. One electric yellow marks the one thing that matters most, which account is active, and on a switch that yellow stub slides to the new pass while the hero changes name and photograph.

The visual language comes from an aerospace racing identity the user pinned as reference (ice paper, teal stock, ink, one electric yellow, rare pink, squared sans, micro-labels, beaded rules, boxed numbers, ticket stubs, dot grids). Only that language transfers. None of the reference's names, marks, badges or copy appear, and the words stay plain: Switch, Active, Available, Resting, Next up, Sign-in needed.

Density is moderate and short: a single page, a 1120px measure, one pass per row so every account's limits line up in the same two columns and compare at a glance, all of it inside a 1000 × 760 window. Light and dark are both first-class: ice ground with teal passes in light, teal ink ground with lighter teal passes in dark. Flat paper everywhere; shadows exist only on things that float above the page.

**Key Characteristics:**
- Accounts as passes, stacked at equal weight; only the hero and the yellow stub single out the active one.
- One photograph per account, toned down behind the hero, never a whole aircraft.
- Saira for everything, its width axis doing the work: condensed numerals, squared-off wordmark, normal text.
- 11px tracked uppercase micro-labels with numbered specs (01 Session, 02 Week).
- Squared corners: 0 on paper (passes, badges, boxes), 2px on controls.
- Yellow for the active account, pink for trouble, ink for everything else.

## Colors

A cool two-scheme palette of ice and teal paper with ink, broken by exactly one electric yellow and one signal pink.

### Primary
- **Electric Yellow** (electric-yellow): the active account. The active pass's stub, the Active badge, the active account's key box on the reset timeline, the Auto switch and Smart pick toggles when on, and text selection. Ink sits on it (on-yellow), in both schemes; the yellow itself does not change between schemes.

### Secondary
- **Signal Pink** (signal-pink, signal-pink-dark): trouble. Meter fills at 80% and above, the Sign-in needed badge border, the dashed key box of a resting account (one sitting out a limit) on the reset timeline, the danger button and menu item. Its text partner (signal-pink-text, signal-pink-text-dark) carries pink words and full (100%) numerals; the soft tint (signal-pink-soft, 12% alpha) fills danger buttons and the sign-in badge.

### Neutral
- **Ice** (ice / ice-dark): the page ground, the sticky bottom bar, and the text colour of ink-filled buttons and the toast.
- **Teal Stock** (teal-stock / teal-stock-dark): pass paper, the open add form.
- **Frost Field** (frost-field / frost-field-dark): inputs, selects and the floating menu.
- **Teal Panel** (teal-panel / teal-panel-dark): meter tracks, menu hover, ghost button hover, read-only inputs.
- **Ink** (ink / ink-dark): text, primary buttons, outlines, key boxes, meter fills below 80%, the threshold notch, the focus ring.
- **Slab** (slab / slab-dark, with on-slab and on-slab-muted): the reset band, an ink plate in light and a deeper teal-black in dark. On it, key boxes and digits use on-slab; the scale line, beads, stems and tick labels use on-slab-muted; the next-up key box is filled on-slab; the dashed divider before the Off the scale slot is on-slab at 40%.
- **Muted Ink** (ink-muted / ink-muted-dark): micro-labels, emails, hints, unit signs, disabled text.
- **Rules** (derived, not stored as hex): hairline at ink 22% (pass borders, the column dividers, the hero frame), strong rule at ink 55% (perforation, badge borders, dashed outlines, the active pass's border, bottom bar top), dot at ink 26% (the dot grid). All are `color-mix` of the current ink, so they follow the scheme.
- **Toast Error** (toast-error / toast-error-dark): error text inside the ink toast, a pink tuned for contrast on the inverted surface.

### Named Rules
**The One Yellow Rule.** Yellow means "this is the active account" and nothing else: the active stub, the Active badge, the active key box on the reset timeline, the on state of the two toggles, and selection. Yellow that appears inside a background photograph (a painted stripe on a wing tip) is scenery, not signal, and sits behind the mask. Never use it for emphasis, hover or decoration.

**The Pink Is Trouble Rule.** Pink appears only for limits at 80% or more (bar turns pink at 80%, the numeral too at 100%; a resting account's dashed key box on the timeline), sign-in problems, and destructive actions. A screen with nothing wrong shows no pink.

## Typography

**Display Font:** Saira (variable, wght 100–900, wdth 50–125, self-hosted woff2), falling back to Segoe UI, system-ui, sans-serif
**Body Font:** Saira
**Label Font:** Saira

**Character:** One squared geometric sans across every role. Hierarchy comes from the width axis and tracking, not from a second family: condensed (84%) numerals, slightly wide (104%) headings, extended (112%) wordmark, and tight uppercase micro-labels.

### Hierarchy
- **Hero name** (600, 68px, line-height 0.82, width 88%): the active account's name in the hero, one line, ellipsised.
- **Hero stat** (500, 46px, line-height 0.9, width 84%, tabular): the active account's Session and Week numerals; the % sits at 0.38em in muted ink.
- **Display** (500, 36px, line-height 0.95, width 84%, tabular): usage numerals on each pass, right-aligned on the column's label line; % at 0.4em in muted ink.
- **Title** (600, 20px, line-height 1.15, width 104%): account names on passes; one line, ellipsised.
- **Large key** (600, 19px, tabular): the digit in the 38px key box beside the hero name and on the active stub.
- **Form heading** (600, 18px, width 104%): the add form's heading ("Add account", "Sign in to personal again").
- **Wordmark** (600, 17px, width 112%): "claude-switch" beside the square logo.
- **Countdown** (500, 14px, tabular): the relative reset under each hero stat ("in 57 min"); on passes the relative part is 13px 600 followed by the clock time at 12px muted ("in 57 min · 03:11 AM").
- **Body** (400, 14px, line-height 1.5): default; 13px for notes, menu items, inputs, the toast, the inline form error and the timeline caption; 12.5px for the hero's email · plan · browser line; 12px for the pass's plan · email line.
- **Button** (600, 12px, 0.08em tracking, uppercase).
- **Label** (600, 11px, 0.1em tracking, uppercase, muted ink): micro-labels for specs, field names, the toggles, the timeline's hour ticks (Now, +1 h … +5 h) and its slot tags; a leading bold ink number (01, 02) marks a numbered spec. The stub's "Active" is 11px 700 at 0.22em in on-yellow.

### Named Rules
**The Width Axis Rule.** Contrast between roles comes from font-stretch and tracking within Saira. Do not add a second family or a system display face.

**The Numbered Spec Rule.** Usage is labelled as numbered specs (01 Session, 02 Week), on the hero and on every pass. Micro-labels name data; they never sit above a heading as a decorative kicker.

## Layout

A single column page with a centred measure: side gutter `max(16px, (100vw − 1120px) / 2)`. From the top:

- **Top bar** (56px, wraps on narrow windows): logo and wordmark, the Unofficial · local micro-label, then at the right the Auto switch and Smart pick toggles and the primary Add account.
- **Hero** (150px): the active account over its background photograph. A three-column grid: name block (up to 340px, so the stats never move on a switch), the two stats, and the open photo area.
- **Reset band**, 10px below: the slab timeline, scale in a flexible column and, only when some account is off the scale, the Off the scale slot in an auto column beside it.
- **Passes**, 12px below, 8px apart: one 84px row per account. Columns: stub 72px | identity 150–196px | 01 Session 1fr | 02 Week 1fr | browser profile 178px | action 116px | menu 34px.
- **Add row**: a slim 40px dot-grid row after the last pass that opens into the inline form.
- **Bottom bar**: sticky, Claude Code status and Reopen Claude in.

The app window opens at 1000 × 760; with three accounts the whole page fits without scrolling.

At 860px and below each pass stacks beside a 64px stub (identity, then the two usage columns side by side, then browser and action at full width), the hero becomes one column, and its photograph becomes a 96px band across the top of the hero fading downward so no text sits on it. At 640px and below the usage columns stack too, the stub runs the full height of the stacked pass, the toggles keep short labels (Auto, Smart), the Unofficial label hides, the Off the scale slot moves under the scale, the bottom bar stops being sticky, and the toast drops to 16px from the bottom. Spacing steps observed in reuse: 6, 8, 10, 14, 16, 24, 28, 40px; the stub column is a fixed 72px (64px at 860px and below).

## Elevation & Depth

Flat paper. Passes, badges, the bottom bar and every resting control have no shadow; depth reads through paper tone (ice ground, teal stock passes, frost fields) and ink rules. Only elements that float over the page get a shadow, and the same one. The hero's photograph is not depth either: it is printed on the paper, faded in from the right.

### Shadow Vocabulary
- **Pop** (light `0 14px 30px -14px #17242a73, 0 2px 4px #17242a1f`; dark `0 14px 30px -12px #000000b8, 0 2px 4px #00000066`): the pass menu and the status toast. Nothing else.

### Named Rules
**The Paper Stays Flat Rule.** A shadow means "this floats above the page". Passes are paper on the table and never get one.

## Shapes

Squared. Paper elements (passes, the hero, badges, key boxes, meter bars and their segments, the stub, the reset band) have 0 radius; interactive controls (buttons, inputs, selects, the switch, menu, toast) take 2px. Borders do the drawing: 1px hairlines on passes, 1.5px ink on key boxes and the toggles (2px on the hero's large key box), dashed lines for the stub perforation, the Resting badge, the disabled Active button and the add row. Icons are 16px line drawings with square caps and mitred joins. The one recurring silhouette is the pass: a 72px stub behind a perforation, with a round 14px notch punched top and bottom where the perforation meets the edge, then the body.

Four textures belong to the world: the **beaded scale** on the reset band (a 1px on-slab-muted line with a 5px square bead at each hour, each bead's micro-label set on a slab patch that breaks the line into segments); the **dot grid** (1px dots on a 9px lattice) in the add row and, at on-slab 18%, behind the timeline track; the **barcode block** (a 40 × 9px repeating bar pattern) on every stub; and the **hangar photograph** behind the hero.

## Components

### Buttons
Square, uppercase, tracked; they look stamped, not soft.
- **Shape:** 2px corners, 1px ink border, 32px tall (36px full-width block on passes), 0 14px padding, 8px icon gap.
- **Primary:** ink fill with ice text; Switch on every non-active pass, Add account, Sign in. Hover mixes ink 84% toward the ground.
- **Outline:** transparent with ink border and text; hover tints ink 9%. Cancel, Keep, Open with `--continue`.
- **Ghost / Icon:** borderless muted ink, 32px square for the pass menu; hover and open fill with teal panel.
- **Disabled ("Active"):** dashed strong-rule border, transparent, muted text. The active pass's own action reads as a state, not a button.
- **Danger:** pink border, pink text, soft pink fill. Remove only.
- **Busy:** icon hides and a small spinning ring appears; the button stops taking clicks.
- **Focus:** 2px ink outline, 2px offset (global).

### Hero
The active account, large.
- **Frame:** teal stock, 1px hairline, 0 radius, 150px tall, 14px 22px padding, items aligned to the bottom.
- **Name block:** the 38px large key box (2px ink border, the account's shortcut digit, its title "Press 1 to switch back to work") beside the name in the hero-name style; under them one line in muted body: email · plan · browser profile. No eyebrow above the name; the key box carries the number.
- **Stats:** 01 Session and 02 Week as numbered micro-labels, hero-stat numerals, a 120px segmented bar with the threshold notch, and the countdown under it. Before the first check a muted "Checking limits…"; an error shows its sentence instead.
- **Empty:** with no accounts the hero and reset band hide and the first-account form is the page.

### Background Photographs
Six locally rendered hangar and tarmac photographs ship in `assets/bg` (WebP, 15–80 KB each, each with a `.webp.json` sidecar recording prompt, seed and model): wing tip, hangar, panel, taxiway, door, nozzle. Never a whole aircraft, because whole-plane anatomy reads as generated.
- **Assignment:** the account at list position *i* wears photograph *i* mod 6 (sorted by file name), so up to six accounts never share one. It changes when the active account changes (or moves), never on a timer.
- **Treatment:** `object-fit: cover` anchored right, opacity 0.78 in light and 0.92 in dark, under a horizontal mask: transparent to 38%, half at 58%, solid from 84%. Text always sits on the clean left of the paper.
- **Narrow windows (860px and below):** a 96px band across the top of the hero, anchored right at 40%, masked to fade downward.
- **Failure:** the `<img>` exists only while there is a file to show; one that fails to load is removed and not requested again. No file shipped means plain paper, never a broken image.

**The Photo Stays Behind Rule.** The photograph is scenery: never under text, never the only carrier of meaning, and toned down until the hero's ink reads first.

### The Pass (signature)
One account, a short, wide ticket in teal stock.
- **Body:** teal stock, 1px hairline border (strong rule on the active pass), 84px tall. Cells: identity (name in title style, plan · email in 12px muted, the state badge), 01 Session and 02 Week columns (label left and display numeral right on one line, the bar, then the countdown and clock), the browser profile select, the action (Switch, ink-filled; on the active pass the dashed Active), and the ⋯ menu. Each usage column has a hairline on its left.
- **Stub:** a 72px column behind a 1.5px dashed perforation, with 14px round notches punched top and bottom; it holds the 30px **key box** (1.5px ink border, the 1–9 shortcut digit) and the barcode block.
- **Stub serial:** the barcode pattern is offset by the pass's index so no two stubs read alike; on inactive stubs it is ink at 0.28 opacity.
- **Active stub:** filled electric yellow edge to edge, the key box enlarged to 38px in on-yellow, the word Active under it, and the barcode solid on-yellow.
- **No numbers:** an expired login or missing usage replaces both usage columns with one note spanning them (and Sign in again when a new sign-in fixes it). A column with no data says "No data" in muted ink and stays still; only "Checking" pulses.
- **Remove confirm:** replaces the browser and action cells with the question and Remove / Keep.
- **Motion:** the yellow fill carries `view-transition-name: active-band`; on a switch it slides from the old pass to the new one (0.5s, ease-out-expo `cubic-bezier(.16,1,.3,1)`) while the rest of the page crossfades in 0.18s. The hero's stats column is pinned so the crossfade lays old and new numerals over each other in place.

### Badges
21px, square, 0 7px padding, 11px tracked uppercase, a 6px square bullet in currentColor.
- **Active:** yellow fill, on-yellow text.
- **Next up:** ink border and text (shown when there are more than two accounts); its title carries the reason ("Next up: its session resets in 40 min with 55% left, …").
- **Available:** strong-rule border, muted text.
- **Resting:** dashed border, ink text, with the return time ("Resting · 11:40 PM"; the title says "back at" or "back by").
- **Sign-in needed:** pink border, soft pink fill, pink text.

### Meters
- **Numeral:** display style with a muted % unit; numbered micro-label above (01 Session, 02 Week).
- **Bar:** 8px teal panel track, ink fill, cut into 20 segments with 2px gaps by a repeating `mask-image`; fill animates width over 0.6s. The mask's `#000` is an alpha stop, not a painted colour, and is recorded as a detector exception (`design-system-color`, `.impeccable/config.json`); the hero photograph's mask uses the same `#000` stop, with a bare colour hint (58%) for its midpoint.
- **Threshold notch:** a 2px ink notch at the switch threshold (`--at`, set on the root from the server's switch point, so the hero and every pass agree), rising 3px above the bar.
- **Thresholds:** at 80% the fill turns signal pink; at 100% the numeral and unit turn pink text too.
- **Reset (countdown):** the relative time ("in 42 min"), then the clock time in muted ink.
- **Checking:** numeral shows a muted dash, the track pulses (opacity to 0.4, 1.4s loop), label reads Checking. "No data" looks the same but does not pulse.

### Reset Timeline
The next five hours as a spec-sheet scale: where each account's session room comes back.
- **Frame:** a slab band, 0 radius, 9px 16px 10px padding, 10px under the hero; micro-labels in on-slab-muted. A two-column grid (scale left, Off the scale slot right) when the slot has members, otherwise the scale spans the band.
- **Top row:** the micro-label "Session resets · next 5 h" and, beside it in the same row, the caption: micro-label Next up, the account name at 600, and the reason in 13px body ("— its session resets in 1 h 44 min with 94% left, so that room would otherwise go unused"). With nothing to pick it reads "No other account has room right now."; before the first check, "Checking limits…".
- **Track:** 64px tall over the dot grid, inset 14px each side. The beaded scale runs 21px from the bottom with six 5px square beads (Now, +1 h … +5 h), each label a micro-label on a slab patch so the line breaks around it.
- **Markers:** a 26px square key box (1.5px on-slab border, 13px digit, slab fill) on a 1px stem standing on the line at the account's reset time. Yellow for the active account, filled on-slab with a slab digit for next up, dashed pink border and pink digit for a resting account (placed at its back-at time); others plain.
- **Rows:** markers whose boxes would touch (within 4px, measured in pixels so it holds at any width) step up a row, three at most; stems are 9, 39 and 69px. The track grows to 92px for two rows and 122px for three.
- **Off the scale:** after a dashed divider in on-slab at 40%, a micro-label and a wrapping list of key boxes, each tagged with its reason: Checking, Sign-in, No data, Later, Not started. With nothing off the scale the slot is not drawn; before the first check it says Checking….
- **Labels:** every marker carries an aria-label and title naming the account and its time ("personal: session resets in 1 h 44 min").

**The Reason Reads First Rule.** The Next up caption sits in the top row beside the scale's label, not under the scale: the reason is read before the scale, and the band stays one row shorter.

### Inputs / Fields
- **Style:** 32px, 2px corners, 1px strong-rule border, frost field fill, 13px text; selects use a custom square-capped chevron.
- **Hover / Focus:** border goes to ink; keyboard focus adds the 2px ink outline.
- **Read-only:** teal panel fill, muted text.
- **Labels:** micro-label above the field, with optional plain 12px sub-text.
- **Error:** a failed sign-in shows its sentence inside the form in 13px pink text (role alert), under the buttons, so nothing covers Sign in or Cancel.

### Switch (toggles)
Two in the top bar: Auto switch and Smart pick, each a micro-label, the toggle and the visible On/Off word. A 36 × 19px square track with a 1.5px ink border and a 12px square knob. On: yellow track, on-yellow border and knob, knob slides 17px (0.25s ease-out-expo). Each label's title explains what on and off do; under 640px the labels shorten to Auto and Smart.

### Menu
Pass menu: frost field, 1px ink border, 2px corners, 4px padding, 236px min width, Pop shadow, opens with a 0.14s scale-and-drop from the top right; when it would run under the bottom bar or off the window it opens upward instead. Items 32px, 13px, muted icons; hover teal panel; the destructive item in pink text; hairline separators.

### Add Row and Add Form
- **Row:** after the last pass, 40px tall, dashed strong-rule border over a dot-grid field; "+ Add account" in tracked uppercase on a ground patch so it reads over the dots, then one line of muted 12px sub-text. Hover lifts the patch to teal stock.
- **Form (open):** the row turns solid teal stock and lays out in one line: a form-heading title and a short note, Name and Email fields, then Sign in / Cancel; it wraps on narrow windows. Sign in again opens it prefilled with the name locked.

### Toast
Ink fill, ice text (toast-error text for errors), 2px corners, 10px 14px padding, Pop shadow, bottom right above the bar. Enters with opacity 0.2s and a 6px rise over 0.35s.

### Top Bar and Bottom Bar
- **Top bar:** 24px square ink logo (two opposing arrows cut out), extended wordmark, the Unofficial · local micro-label, then the two toggles and the primary Add account (hidden while the first-account form is on screen).
- **Bottom bar:** sticky, ice ground, strong-rule top border; the Claude Code status is a tracked uppercase label led by a 9px square (filled when sessions are running), then Reopen Claude in, a select and the outline `--continue` button.

### Motion
All motion uses ease-out-expo `cubic-bezier(.16,1,.3,1)` except colour and opacity fades (0.15s on buttons and fields, 0.2s on the toggle track and toast), the busy spinner (linear) and the checking pulse (ease-in-out). Under `prefers-reduced-motion: reduce` every animation, transition and view transition is turned off, and the switch skips the view transition entirely.

## Do's and Don'ts

### Do:
- **Do** give every account the same pass at the same size, one per row with their usage columns aligned; the hero and the yellow stub mark the active one.
- **Do** keep each background photograph partial (a wing tip, a door, a nozzle), toned down and masked so no text sits on it.
- **Do** keep yellow to the active account, the switch's on state and selection, and pink to limits at 80%+, sign-in problems and destructive actions.
- **Do** set usage as condensed numerals (width 84%, tabular) with a numbered micro-label, an 8px bar of 20 segments with the threshold notch, and a countdown reset.
- **Do** place accounts on the reset timeline by their key box and digit, the same box as the stub, and give every account off the scale its reason.
- **Do** use Saira for every role and vary it with the width axis and tracking.
- **Do** keep corners at 0 on paper and 2px on controls, and draw with hairlines, dashed perforations, the beaded scale and dot grids.
- **Do** keep the words plain: Switch, Active, Available, Next up, Resting, Sign-in needed.
- **Do** define every colour for both schemes (ice light, teal ink dark) and turn all motion off under reduced motion.

### Don't:
- **Don't** use Anthropic's logo, brand marks or anything implying an official product.
- **Don't** copy the reference identity's names, marks, badges or text; only its visual language carries over.
- **Don't** use a switchboard, telephone or patch-cable metaphor.
- **Don't** bring back the previous Geist/Vercel-era tokens (neutral grey and #0a0a0a grounds, blue accent, amber, green).
- **Don't** round cards or passes, or use pill shapes.
- **Don't** put soft generic shadows on passes; Pop is for the menu and toast only.
- **Don't** use yellow for emphasis or pink for decoration.
- **Don't** put micro-labels above headings as kickers or eyebrows.
- **Don't** show a whole aircraft, or let a photograph carry meaning, sit under text or rotate on a timer.
- **Don't** stretch the window tall again: one row per account, the whole page inside 1000 × 760 for three accounts.
