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
typography:
  display:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "min(56px, 25cqi)"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
    fontVariation: "'wdth' 84"
  headline:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 104"
  title:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 104"
  spec-value:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 500
    lineHeight: 1
    fontFeature: "tnum"
  countdown:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.2
    fontFeature: "tnum"
  wordmark:
    fontFamily: "Saira, Segoe UI, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    letterSpacing: "0.01em"
    fontVariation: "'wdth' 112"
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
    letterSpacing: "0.24em"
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
  stub: "48px"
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
    height: "38px"
    width: "100%"
  button-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    height: "38px"
  button-danger:
    backgroundColor: "{colors.signal-pink-soft}"
    textColor: "{colors.signal-pink-text}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "32px"
  pass:
    backgroundColor: "{colors.teal-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "16px"
  pass-stub-active:
    backgroundColor: "{colors.electric-yellow}"
    textColor: "{colors.on-yellow}"
    typography: "{typography.stub-word}"
    rounded: "{rounded.none}"
    width: "48px"
  key-box:
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    size: "30px"
  badge:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "22px"
  badge-active:
    backgroundColor: "{colors.electric-yellow}"
    textColor: "{colors.on-yellow}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "22px"
  badge-signin:
    backgroundColor: "{colors.signal-pink-soft}"
    textColor: "{colors.signal-pink-text}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "22px"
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
    backgroundColor: "{colors.ice}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 16px 12px"
  timeline-track:
    height: "92px"
  timeline-key:
    backgroundColor: "{colors.ice}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    size: "26px"
  timeline-key-active:
    backgroundColor: "{colors.electric-yellow}"
    textColor: "{colors.on-yellow}"
    rounded: "{rounded.none}"
    size: "26px"
  timeline-key-next:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ice}"
    rounded: "{rounded.none}"
    size: "26px"
  timeline-key-resting:
    backgroundColor: "{colors.ice}"
    textColor: "{colors.signal-pink-text}"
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

Every account is a pass torn from the same ticket stock: a column of equal weight, its usage set as big squared numerals, ending in a stub behind a dashed perforation. Above the passes a reset timeline lays the next five hours out as a beaded scale, showing when each account's room comes back and which account is next up, and why. The window reads like a technical spec sheet, with ink on ice paper, tiny tracked micro-labels, numbered specs, beaded hairline rules and dot-grid fields. One electric yellow marks the one thing that matters most, which account is active, and on a switch that yellow stub slides across to the new pass.

The visual language comes from an aerospace racing identity the user pinned as reference (ice paper, teal stock, ink, one electric yellow, rare pink, squared sans, micro-labels, beaded rules, boxed numbers, ticket stubs, dot grids). Only that language transfers. None of the reference's names, marks, badges or copy appear, and the words stay plain: Switch, Active, Available, Resting, Next up, Sign-in needed.

Density is moderate: a single page, a 1120px measure, passes in an auto-fill grid so every account's limits sit side by side and compare at a glance. Light and dark are both first-class: ice ground with teal passes in light, teal ink ground with lighter teal passes in dark. Flat paper everywhere; shadows exist only on things that float above the page.

**Key Characteristics:**
- Accounts as passes, side by side at equal weight; nothing ranks one account above another except the yellow stub.
- Saira for everything, its width axis doing the work: condensed numerals, squared-off wordmark, normal text.
- 11px tracked uppercase micro-labels with numbered specs (01 Session, 02 Week, 03 Browser profile).
- Squared corners: 0 on paper (passes, badges, boxes), 2px on controls.
- Yellow for the active account, pink for trouble, ink for everything else.

## Colors

A cool two-scheme palette of ice and teal paper with ink, broken by exactly one electric yellow and one signal pink.

### Primary
- **Electric Yellow** (electric-yellow): the active account. The active pass's stub, the Active badge, the active account's key box on the reset timeline, the Switch automatically switch when on, and text selection. Ink sits on it (on-yellow), in both schemes; the yellow itself does not change between schemes.

### Secondary
- **Signal Pink** (signal-pink, signal-pink-dark): trouble. Meter fills at 80% and above, the Sign-in needed badge border, the dashed key box of a resting account (one sitting out a limit) on the reset timeline, the danger button and menu item. Its text partner (signal-pink-text, signal-pink-text-dark) carries pink words and full (100%) numerals; the soft tint (signal-pink-soft, 12% alpha) fills danger buttons and the sign-in badge.

### Neutral
- **Ice** (ice / ice-dark): the page ground, the sticky bottom bar, and the text colour of ink-filled buttons and the toast.
- **Teal Stock** (teal-stock / teal-stock-dark): pass paper, the open add form.
- **Frost Field** (frost-field / frost-field-dark): inputs, selects and the floating menu.
- **Teal Panel** (teal-panel / teal-panel-dark): meter tracks, menu hover, ghost button hover, read-only inputs.
- **Ink** (ink / ink-dark): text, primary buttons, outlines, key boxes (filled solid for the next-up account on the reset timeline), meter fills below 80%, the threshold notch, the timeline's scale line, beads and stems, the focus ring.
- **Muted Ink** (ink-muted / ink-muted-dark): micro-labels, emails, hints, unit signs, disabled text.
- **Rules** (derived, not stored as hex): hairline at ink 22% (pass borders, the usage divider, the timeline frame), strong rule at ink 55% (perforation, badge borders, dashed outlines, the dashed divider before the timeline's Off the scale slot, bottom bar top), dot at ink 26% (the dot grid). All are `color-mix` of the current ink, so they follow the scheme.
- **Toast Error** (toast-error / toast-error-dark): error text inside the ink toast, a pink tuned for contrast on the inverted surface.

### Named Rules
**The One Yellow Rule.** Yellow means "this is the active account" and nothing else: the active stub, the Active badge, the active key box on the reset timeline, the on state of Switch automatically, and selection. Never use it for emphasis, hover or decoration.

**The Pink Is Trouble Rule.** Pink appears only for limits at 80% or more (bar turns pink at 80%, the numeral too at 100%; a resting account's dashed key box on the timeline), sign-in problems, and destructive actions. A screen with nothing wrong shows no pink.

## Typography

**Display Font:** Saira (variable, wght 100–900, wdth 50–125, self-hosted woff2), falling back to Segoe UI, system-ui, sans-serif
**Body Font:** Saira
**Label Font:** Saira

**Character:** One squared geometric sans across every role. Hierarchy comes from the width axis and tracking, not from a second family: condensed (84%) numerals, slightly wide (104%) headings, extended (112%) wordmark, and tight uppercase micro-labels.

### Hierarchy
- **Display** (500, min(56px, 25cqi), line-height 0.95, width 84%, tabular): usage numerals on passes; the % sits at 0.38em in muted ink. Scales with the pass's container width.
- **Headline** (600, 34px, line-height 1, width 104%): the single "Accounts" title, followed by its boxed count, at the same size on every width.
- **Title** (600, 20px, line-height 1.15, width 104%): account names and the add-form heading; one line, ellipsised.
- **Spec value** (500, 22px, line-height 1, tabular): the title row's data cluster values (Active, Switches at).
- **Wordmark** (600, 17px, width 112%): "claude-switch" beside the square logo.
- **Countdown** (500, 16px, line-height 1.2, tabular): the relative reset on each meter ("in 42 min", "in 2 d 13 h"), between the Resets micro-label and the clock time.
- **Body** (400, 14px, line-height 1.5): default; 13px for hints, notes, menu items, inputs, the toast and the timeline caption; 12.5px for emails; 12px muted for the clock time under a countdown ("11:10 PM", "Wed 11:59 AM").
- **Button** (600, 12px, 0.08em tracking, uppercase).
- **Label** (600, 11px, 0.1em tracking, uppercase, muted ink): micro-labels for specs, field names, Resets, the timeline's hour ticks (Now, +1 h … +5 h) and its slot tags; a leading bold ink number (01, 02, 03) marks a numbered spec.

### Named Rules
**The Width Axis Rule.** Contrast between roles comes from font-stretch and tracking within Saira. Do not add a second family or a system display face.

**The Numbered Spec Rule.** Data on a pass is labelled as numbered specs (01 Session, 02 Week, 03 Browser profile). Micro-labels name data; they never sit above a heading as a decorative kicker.

## Layout

A single column page with a centred measure: side gutter `max(16px, (100vw − 1120px) / 2)`. Top bar (60px) holds the wordmark, the Unofficial micro-label and Add account, over a beaded rule. The title row is a two-column grid (title and hint left, data cluster and switch right, aligned to the bottom). The reset timeline follows at the gutter, 18px above the passes: the scale in a flexible column, the Off the scale slot in an auto column 24px beside it. Passes sit in an auto-fill grid, `minmax(290px, 1fr)`, 16px gaps, with the dot-grid Add account slot last. Inside a pass, content stacks at 14px; the two meters split 1fr 1fr. A sticky bottom bar carries Claude Code status and Reopen Claude in.

The app window opens at 1000 × 880 so a full row of passes shows below the timeline.

At 640px and below the title row collapses to one column, the timeline's Off the scale slot stacks under the scale (its dashed divider moves from the left edge to the top), the Unofficial label hides, the bottom bar stops being sticky, and the toast drops to 16px from the bottom. Spacing steps observed in reuse: 6, 8, 14, 16, 24, 32px; the stub column is a fixed 48px.

## Elevation & Depth

Flat paper. Passes, badges, the bottom bar and every resting control have no shadow; depth reads through paper tone (ice ground, teal stock passes, frost fields) and ink rules. Only elements that float over the page get a shadow, and the same one.

### Shadow Vocabulary
- **Pop** (light `0 14px 30px -14px #17242a73, 0 2px 4px #17242a1f`; dark `0 14px 30px -12px #000000b8, 0 2px 4px #00000066`): the pass menu and the status toast. Nothing else.

### Named Rules
**The Paper Stays Flat Rule.** A shadow means "this floats above the page". Passes are paper on the table and never get one.

## Shapes

Squared. Paper elements (passes, badges, key boxes, the count box, meter bars and their segments, the stub, the timeline frame) have 0 radius; interactive controls (buttons, inputs, selects, the switch, menu, toast) take 2px. Borders do the drawing: 1px hairlines on passes, 1.5px ink on key boxes, the count box and the switch, dashed lines for the stub perforation, the Resting badge, the disabled Active account button and the empty add slot. Icons are 16px line drawings with square caps and mitred joins. The one recurring silhouette is the pass: a body plus a 48px stub.

Four textures belong to the world: the **beaded rule** (a 1px ink hairline at 60% opacity with 1.5px beads every 56px) under the top bar, and its working form, the **beaded scale** on the reset timeline (a solid 1px ink line with a 5px square bead at each hour, each bead's micro-label set on a ground patch that breaks the line into segments); the **dot grid** (1px dots on a 9px lattice) in empty slots and behind the timeline track; and the **barcode block** (a 20px wide repeating bar pattern) on every stub.

## Components

### Buttons
Square, uppercase, tracked; they look stamped, not soft.
- **Shape:** 2px corners, 1px ink border, 32px tall (38px full-width block on passes), 0 14px padding, 8px icon gap.
- **Primary:** ink fill with ice text; Switch on every non-active pass, Add account, Sign in. Hover mixes ink 84% toward the ground.
- **Outline:** transparent with ink border and text; hover tints ink 9%. Cancel, Keep, Open with `--continue`.
- **Ghost / Icon:** borderless muted ink, 32px square for the pass menu; hover and open fill with teal panel.
- **Disabled ("Active account"):** dashed strong-rule border, transparent, muted text. The active pass's own action reads as a state, not a button.
- **Danger:** pink border, pink text, soft pink fill. Remove only.
- **Busy:** icon hides and a small spinning ring appears; the button stops taking clicks.
- **Focus:** 2px ink outline, 2px offset (global).

### The Pass (signature)
The account card, a ticket in teal stock.
- **Body:** teal stock, 1px hairline border (strong rule on the active pass), 16px padding, 14px stack: name and email · plan with a menu button, the state badge, the usage block (hairline above, two numbered meters), 03 Browser profile select, and the action.
- **Stub:** a 48px column behind a 1.5px dashed perforation, holding the **key box** (30px, 1.5px ink border, the 1–9 shortcut digit).
- **Stub serial:** every stub carries the barcode block (20px wide, 36–150px tall) under its key box, its pattern offset by the pass's index so no two stubs read alike. On inactive stubs it is ink at 0.28 opacity, a faint serial.
- **Active stub:** filled electric yellow edge to edge, the key box drawn in on-yellow, the word Active set vertically (11px, 700, 0.24em tracking), and the barcode block solid on-yellow filling the rest.
- **Motion:** the yellow fill carries `view-transition-name: active-band`; on a switch it slides from the old pass to the new one (0.5s, ease-out-expo `cubic-bezier(.16,1,.3,1)`) while the rest of the page crossfades in 0.18s.

### Badges
22px, square, 11px tracked uppercase, a 6px square bullet in currentColor.
- **Active:** yellow fill, on-yellow text.
- **Next up:** ink border and text (shown when there are more than two accounts); its title carries the reason ("Next up: its session resets in 40 min with 55% left, …").
- **Available:** strong-rule border, muted text.
- **Resting:** dashed border, ink text, with the return time ("Resting · back at 11:40 PM").
- **Sign-in needed:** pink border, soft pink fill, pink text.

### Meters
- **Numeral:** display style with a muted % unit; numbered micro-label above (01 Session, 02 Week).
- **Bar:** 8px teal panel track, ink fill, cut into 20 segments with 2px gaps by a repeating `mask-image`; fill animates width over 0.6s. The mask's `#000` is an alpha stop, not a painted colour, and is recorded as a detector exception (`design-system-color`, `.impeccable/config.json`).
- **Threshold notch:** a 2px ink notch at the switch threshold (`--at`, set on the usage block from the Switches at value), rising 3px above the bar.
- **Thresholds:** at 80% the fill turns signal pink; at 100% the numeral and unit turn pink text too.
- **Reset (countdown):** micro-label Resets, then the relative time in the countdown style ("in 42 min"), then the clock time at 12px muted.
- **Checking:** numeral shows a muted dash, the track pulses (opacity to 0.4, 1.4s loop), label reads Checking.

### Reset Timeline
The next five hours as a spec-sheet scale: where each account's session room comes back.
- **Frame:** on the ground, 1px hairline border, 0 radius, 10px 16px 12px padding; a two-column grid, scale left, Off the scale slot right.
- **Top row:** the micro-label "Session resets · next 5 h" and, beside it in the same row, the caption: micro-label Next up, the account name at 600, and the reason in 13px body ("— its session resets in 1 h 44 min with 94% left, so that room would otherwise go unused"). With nothing to pick it reads "No other account has room right now."; before the first check, "Checking limits…".
- **Track:** 92px tall over the dot grid, inset 14px each side. The beaded scale runs 21px from the bottom with six 5px square ink beads (Now, +1 h … +5 h), each label a micro-label on a ground patch so the line breaks around it.
- **Markers:** a 26px square key box (1.5px border, 13px digit, ground fill) on a 1px ink stem standing on the line at the account's reset time. Yellow with on-yellow border for the active account, ink-filled with ground digit for next up, dashed pink border with pink-text digit for a resting account (placed at its back-at time); others plain ink.
- **Rows:** markers whose boxes would touch (within 4px, measured in pixels so it holds at any width) step up a row, three at most; stems are 9, 39 and 69px. With three rows the track grows to 122px.
- **Off the scale:** after a dashed strong-rule divider, a micro-label and a wrapping list of key boxes, each tagged with its reason: Checking, Sign-in, No data, Later, Not started. Empty, it shows a dash.
- **Labels:** every marker carries an aria-label and title naming the account and its time ("personal: session resets in 1 h 44 min").

**The Reason Reads First Rule.** The Next up caption sits in the top row beside the scale's label, not under the scale: the reason is read before the scale, and the timeline stays one row shorter.

### Inputs / Fields
- **Style:** 32px, 2px corners, 1px strong-rule border, frost field fill, 13px text; selects use a custom square-capped chevron.
- **Hover / Focus:** border goes to ink; keyboard focus adds the 2px ink outline.
- **Read-only:** teal panel fill, muted text.
- **Labels:** micro-label above the field, with optional plain 12px sub-text.

### Switch
A 38 × 20px square track with a 1.5px ink border and a 13px square knob. On: yellow track, on-yellow border and knob, knob slides 18px (0.25s ease-out-expo). The visible On/Off word sits beside it.

### Menu
Pass menu: frost field, 1px ink border, 2px corners, 4px padding, 236px min width, Pop shadow, opens with a 0.14s scale-and-drop from the top right. Items 32px, 13px, muted icons; hover teal panel; the destructive item in pink text; hairline separators.

### Add Slot and Add Form
- **Slot:** last in the grid, dashed strong-rule border over a dot-grid field; a boxed plus, "Add account" in tracked uppercase and one line of sub-text, each on a ground-coloured patch so they read over the dots. Hover washes the slot toward teal stock.
- **Form (open):** becomes a plain pass (teal stock, hairline border, 16px padding) with a title-size heading, a short note, Name and Email fields, and Sign in / Cancel.

### Toast
Ink fill, ice text (toast-error text for errors), 2px corners, 10px 14px padding, Pop shadow, bottom right above the bar. Enters with opacity 0.2s and a 6px rise over 0.35s.

### Top Bar, Beaded Rule and Bottom Bar
- **Top bar:** 24px square ink logo (two opposing arrows cut out), extended wordmark, a micro-label, and the primary Add account; the beaded rule runs beneath at the gutter.
- **Bottom bar:** sticky, ice ground, strong-rule top border; the Claude Code status is a tracked uppercase label led by a 9px square (filled when sessions are running), then Reopen Claude in, a select and the outline `--continue` button.

### Motion
All motion uses ease-out-expo `cubic-bezier(.16,1,.3,1)` except colour fades (0.15s) and the checking pulse (ease-in-out). Under `prefers-reduced-motion: reduce` every animation, transition and view transition is turned off, and the switch skips the view transition entirely.

## Do's and Don'ts

### Do:
- **Do** give every account the same pass at the same size, side by side; only the yellow stub marks the active one.
- **Do** keep yellow to the active account, the switch's on state and selection, and pink to limits at 80%+, sign-in problems and destructive actions.
- **Do** set usage as condensed display numerals (width 84%, tabular) with a numbered micro-label, an 8px bar of 20 segments with the threshold notch, and a countdown reset.
- **Do** place accounts on the reset timeline by their key box and digit, the same box as the stub, and give every account off the scale its reason.
- **Do** use Saira for every role and vary it with the width axis and tracking.
- **Do** keep corners at 0 on paper and 2px on controls, and draw with hairlines, dashed perforations, beaded rules and dot grids.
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
