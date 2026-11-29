# Smart switching and a livelier window

## Why

Several Claude accounts each have a 5-hour session limit and a weekly limit. Today claude-switch moves to the account with the lowest usage and ignores when limits reset, so room on an account whose session is about to reset goes unused, and one account can burn through its week early and sit locked for days. The user wants the switch target chosen more cleverly, and the window to feel less plain in its current Nova-1 spirit.

## Goals

- When a switch is due (the active account passes the threshold, 90% by default, or hits a limit), and for the plain `claude-switch` command, pick the target by "use it or lose it" plus weekly balancing.
- Show the user which account is next and why, in the window and in `claude-switch list`.
- Make the window more interesting without leaving its world: ice/teal, ink, one yellow, rare pink, Saira, micro-labels, beaded rules, passes with stubs.

## Non-goals and anti-goals

- No extra switches. Switching probably makes the new account re-read the whole conversation (the prompt cache doesn't carry across accounts), so smart switching only changes where a due switch goes, never when one happens. (Approach B, early switching, was declined.)
- No new settings or toggles. The new picking is the behavior.
- No change to how logins, tokens or hooks work.

## Approaches considered

- **A. Use it or lose it** (chosen): among accounts with comfortable room, pick the one whose session resets soonest; fresh accounts wait in reserve.
- **B. A plus early switching**: also switch before the threshold to use expiring room. Declined: more switches, and each one costs a re-read.
- **C. Weekly balancing** (chosen, combined with A): prefer accounts behind their weekly pace; never harvest an account that is far ahead of it.

## The rule (A + C)

Candidates: every account except the active one that is not resting, has usage data without an error, and is under 100% on both windows. "Fullness" stays the fuller of session and week.

1. **Comfortable** candidates are at least 30 points below the switch threshold (60% or less at the default 90).
2. **Weekly pace** = week % used minus the share of the week already elapsed (from the week's reset time). Positive means it is burning faster than the week passes.
3. Among comfortable candidates that are not more than 15 points ahead of weekly pace:
   - First, accounts whose session is in progress (used above 0% and resetting in the future), soonest session reset first. Reason shown: "its session resets in 40 min with 55% left, so that room would otherwise go unused".
   - Then accounts whose session hasn't started (the reserve), furthest behind weekly pace first. Reason: "its session hasn't started and it is furthest behind its weekly pace".
4. If none qualify, fall back to today's rule, the lowest fullness, with weekly pace as the tie-break. Reason: "it has the most room left (72% used)".
5. The automatic switch before a prompt still only happens when the pick is under the threshold, exactly as now.

The rule is one pure function in `claude-switch.js` (`pickNext`), used by the prompt hook, the limit hook, the plain `claude-switch` command and the window. The window stops computing "next up" itself and reads it from the server. It gets unit tests with Node's built-in test runner (`node --test`, no dependencies).

## The window (same world, more character)

- **Reset timeline**: a beaded time scale under the title row, from now to +5 h with hour ticks. Each account's square key box sits where its session resets: yellow for the active one, ink-filled for next up, pink for resting (at its back-at time). Accounts whose session hasn't started sit in a "not started" slot at the end. The caption under it gives the next-up account and the reason.
- **Countdowns**: each pass shows "in 42 min" as the reset, with the clock time small under it.
- **Segmented meters**: usage bars become 20 segments, with a small notch at the switch threshold.
- **Stub serials**: every stub gets a faint barcode block (each offset differently), and the active stub keeps its solid one.
- Nothing else in the window changes. Every feature and state stays.

## Left to the builder

- Exact spacing, sizes and how the timeline wraps on narrow windows (stack the "not started" slot under the scale below 640 px).
- Exact wording of reasons, within the meanings above.
- DESIGN.md gets the new components (timeline, segmented meter, countdown, stub serials) added to the existing Nova-1 system, not rewritten.
