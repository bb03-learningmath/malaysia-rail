# QA review: Milestones 1 to 3

**Commits:** the first review was of `14de532` (Milestone 2). Everything was then rechecked on `1ef52b0` (Milestone 3).
Date: 24 December 2026.

Unless a line names `14de532`, it describes `1ef52b0`. Line numbers are those of `1ef52b0`.

## Summary

Milestone 3 works in the browser: the 3D station plan, building offers, a second track, crossings, grant applications, money trouble and
low detail could all be used, and Milestone 2 saves carry on correctly. The same seed still gives the same game, with one small
exception (QA-18).

None of the 17 findings from the first review is fully fixed. The serious ones are still about saving. **Opening a Milestone 3
save in a Milestone 2 build erases it.** In the other direction the save is upgraded and nothing is lost. The new problems are smaller. The largest
is that hard mode does not end the game if the player presses Esc.

## Quick check on Milestone 4a (`a3180bd`)

Milestone 4a reached main while this report was being finished. The team did not review it. The lead checked a few findings on `a3180bd`; the rest of this report still describes `1ef52b0`.

- **QA-01, still present.** The save version is now 5. A version 6 save on day 40 became a version 5 save on day 0 after one reload. From code, a Milestone 3 build does the same to a Milestone 4a save.
- **QA-18, still present.** Ordering gates at Putatan and reloading changed cash by RM0.18 after 5 days. With one `bump()` call after the order, the two games were identical.

## Fix now that Milestone 3 is on main

| Order | ID | Why |
|---|---|---|
| 1 | QA-01 | The game erases any save it cannot read. The next change of save version will do this to players again |
| 2 | QA-02 | A bad import destroys the good save and can stop the game from starting |
| 3 | QA-04, QA-03 | Failed saves go unnoticed, and a second tab overwrites progress |
| 4 | QA-19 | Hard mode's ending can be dismissed |
| 5 | QA-05, QA-06 | The new project cards with offers and building choices have the same focus and folding problems |
| 6 | QA-11 | The new station plan adds long freezes on slow computers |
| 7 | QA-18 | One missing call breaks the same-seed rule |

## Saves between Milestones 2 and 3

The save version went from 3 to 4. Tested with real builds of both commits on the same address (`qa-versions.mjs`).

| Situation | What the player sees | Result |
|---|---|---|
| Milestone 3 save already in the browser, Milestone 2 build opened | "Your saved game could not be read. The file was made by another version of the game (version 4)." A new game starts | **Lost.** The stored day 450 game was replaced by a new day 0 game on the next reload |
| Milestone 3 file imported into a Milestone 2 build | The same reason, in the menu | Refused. The current game is kept |
| Milestone 2 save already in the browser, Milestone 3 build opened | No message. The game continues on the same day | Upgraded to version 4 and kept. Going back to the Milestone 2 build then erases it, as in the first row |
| Milestone 2 file imported into Milestone 3 | "Loaded the game at 26 Mar 2028." | Upgraded and kept |

Milestone 2 saves from days 60, 200, 450, 600 and 900 kept their cash and trains. Halts that were in talks, land, or building moved on
over the next 200 days, and the win was still reachable (`qa-upgrade.ts`).

## Critical

### QA-01 A save the game cannot read is erased by opening the game

**Status: still present.** If the stored save is damaged or from a newer version, the game starts a new game and writes it over the old
save when the tab is closed, hidden or reloaded.

- **Reproduce:** last case of `qa-versions.mjs`, or store a save with a higher `version`, open the game, press Esc and reload.
- **Evidence:** a version 5 save on day 450 became a version 4 save on day 0. `src/ui/main.ts` line 59 saves on `pagehide`. The Milestone 2 build does the same
  to Milestone 3 saves.
- **Suggestion:** copy the unreadable text to a second storage key before saving anything, and offer it as a download. Older builds cannot be changed, so also
  use a new storage key when the version rises, and leave the old one alone.
- **Affects Milestone 3 now: yes.**

### QA-02 A bad import replaces the good save, and the game may not start again

**Status: still present.** An incomplete file, or one with an unknown quest, can pass the import check. It replaces the running game before the
error appears and is then saved. On the next visit the page says "The game could not start" and has no buttons.

- **Reproduce:** `qa-browser.mjs`, section "save, reload, two tabs". By hand: export a save, delete the `slow` field, import it, reload.
- **Evidence:**

| Change to the file | Shown on import | After reload |
|---|---|---|
| Unknown quest id | `Cannot read properties of undefined (reading 'stages')` | Does not start |
| No `slow` field | `Cannot read properties of undefined (reading 'e348')` | Does not start |
| Project of unknown kind | No message in the menu | Starts, with the imported game in place of the player's |

- `qa-badsaves.ts` lists more fields that crash when missing. The new ones, `flow`, `guards`, `funds`, `until` and `trouble`, are not checked in version 4 files either.
  `start()` (`main.ts` line 326) loads and saves the file before it draws anything.
- **Suggestion:** build a second `Game` from the file, run a forecast and draw the panels, and only then replace the current one. Give the
  failed-start screen buttons for downloading the save and starting again.
- **Affects Milestone 3 now: yes.**

## High

### QA-03 A second tab can erase later progress

**Status: still present.** Every tab saves to the same place without checking what is there.

- **Reproduce:** open two tabs, play on in the second, then reload the first. `qa-browser.mjs`, same section.
- **Evidence:** the second tab had saved day 456. Reloading the first put the store back to day 455. A tab left behind for longer would lose more.
- It loses progress but needs two open tabs, so it is ranked below QA-01 and QA-02.
- **Affects Milestone 3 now: yes.**

### QA-04 A failed save goes unnoticed

**Status: still present.** The warning uses the same small box as every other message. The next message replaces it at once, and it is not repeated.

- **Reproduce:** second block of `qa-details.mjs`, which makes storage fail and presses Next event four times.
- **Evidence:** the game reached day 639 while the stored save stayed at day 600. None of the four messages shown was about saving. `save()` is at `main.ts` line 65.
- **Suggestion:** a lasting notice in the header until a save succeeds.
- **Affects Milestone 3 now: yes.**

### QA-05 Keyboard focus is lost when a day ends

**Status: still present.** Panels are rebuilt after each day, every 2 seconds at Fast. Only elements with a `data-k` attribute get their focus back.

- **Reproduce:** `qa-access.mjs`, section "focus after each new day".
- **Evidence:** focus was lost from **Pause service**, **Save changes**, **Save stops**, the reports in Repairs and the new **How to build** section on project cards.
  Service rows, **Borrow** and form fields kept it. `redraw()` is at `main.ts` line 164. The station plan is not affected, because the calendar waits while it is open.
- **Affects Milestone 3 now: yes.**

## Medium

### QA-06 Opened sections close when a day ends

**Status: still present, and wider.** Sections on project cards fold up at the end of the day, so they cannot be read while the calendar runs. This now includes the ground survey and building method.

- **Reproduce:** first block of `qa-details.mjs`, or open **History** on a project card at Normal speed and wait 10 seconds.
- **Evidence:** 12 sections open before the day ended, 0 after.
- **Affects Milestone 3 now: yes.**

### QA-07 3D pictures are lost with the graphics context

**Status: still present on the map, and partly in the new station picture.** Browsers can drop the graphics context after a driver reset or under memory pressure.

- **Reproduce:** end of `qa-perf.mjs`; `qa-m3.mjs <saves> <screenshots> "context loss"`.
- **Evidence, map:** the `trains` layer is gone until the page is reloaded. At `14de532` the screenshot also showed missing railway lines and black patches in the terrain, which may be
  specific to the software renderer used here.
- **Evidence, station picture:** with normal motion it recovers by itself. With reduced motion or low detail it stays blank until the player presses a button.
- **Suggestion:** on `webglcontextrestored`, rebuild the map layer and call `draw()` in the station picture.
- **Affects Milestone 3 now: yes.**

### QA-08 A save file can run script in the page

**Status: still present.** Some stored message texts are put into the page without escaping, and an unknown message key is shown as it is.

- **Reproduce:** `qa-browser.mjs`, section "script in a shared save file".
- **Evidence:** a standing cost whose name was an `<img onerror>` tag ran its script when the Story tab was drawn. `src/ui/panels.ts` line 40 lacks `esc()`. From code, not
  reproduced: lines 35, 54 and 63 have the same gap.
- The game has no accounts or passwords, so the harm is limited to this site's own data.
- **Affects Milestone 3 now: yes.**

### QA-09 At 200% zoom the clock and messages scroll out of view

**Status: still present.** At 1366 x 768 with 200% zoom the page has 683 x 384 CSS pixels and becomes one long column.

- **Reproduce:** set the window to 683 x 384 and open the Money tab, or run `qa-details.mjs`.
- **Evidence:** at the loan button, both the clock and the message box were outside the window. The station plan itself can be used at this size.
- **Affects Milestone 3 now: yes.**

### QA-10 Typed changes are lost when another part of the screen is used

**Status: still present.** `render()` protects edits only from the redraw at the end of a day (`main.ts` line 169).

- **Reproduce:** choose a service, type a new number of trips, then open another tab or press **Borrow**. `qa-details.mjs`.
- **Evidence:** the field went from 20 back to 8 in both cases, without a message.
- **Affects Milestone 3 now: yes.**

### QA-11 Some clicks freeze the page on slow computers

**Status: changed.** The station plan now opens quickly, but **More** beside a work runs the forecasts that used to delay opening. The other two actions are slower than before.

Same save and clicks on both builds, median of three (`qa-compare.mjs`):

| Action | Build | Normal CPU | 4x slower | 6x slower |
|---|---|---|---|---|
| Choose a station for a new bus | `14de532` | 557 ms | 2,894 ms | 4,601 ms |
| | `1ef52b0` | 695 ms | 3,476 ms | 5,549 ms |
| Change trips and save | `14de532` | 176 ms | 799 ms | 1,272 ms |
| | `1ef52b0` | 188 ms | 951 ms | 1,425 ms |

Station plan on `1ef52b0` only, one run each (`qa-perf.mjs`):

| Action at Taman Daya | Normal CPU | 4x slower | 6x slower |
|---|---|---|---|
| Open the plan, from press to picture | 746 ms | 1,213 ms | 1,417 ms |
| Press **More** beside the first work | 544 ms | 2,223 ms | 3,210 ms |
| Choose another place for it | 247 ms | 1,083 ms | 1,796 ms |

- **Suggestion:** draw the panel first and fill in the effect afterwards, or move forecasts to a worker. Nothing on screen shows that the game is working.
- **Affects Milestone 3 now: yes.**

### QA-19 Pressing Esc continues a hard game that has ended (new)

In hard mode a takeover should end the game. The ending is an ordinary dialog, so Esc closes it, and it does not come back after a reload.

- **Reproduce:** `qa-m3.mjs <saves> <screenshots> "money trouble"`. By hand: when "The ministry has taken over" appears, press Esc, then Next event.
- **Evidence:** the calendar moved on to day 3 with `hard: true` and `over: 1`. `over()` is at `main.ts` line 278. Nothing in the calendar checks `player.over`.
- **Suggestion:** block Esc on this dialog, show it again when such a game is loaded, and stop the calendar while `over` is set.
- **Affects Milestone 3 now: yes.**

## Low

| ID | Status | Finding | Evidence and how to reproduce | Affects Milestone 3 now |
|---|---|---|---|---|
| QA-12 | Still present | Reloading during a Dispatcher day and going on at Fast changes that day's result. The game does not store that the day was being watched | 43,236 riders and 91.4% on time without the reload; 43,233 and 90.5% with it. Last block of `qa-details.mjs` | Yes |
| QA-13 | Still present | Space does not pause after a speed button was clicked, because it presses that button again. Esc does not close the details while a field has focus. The menu lists both keys | `qa-access.mjs`, "keys"; `main.ts` lines 384 to 391 | Yes |
| QA-14 | Still present | Weak contrast for parts that are not text. WCAG asks for 3:1 | Focus ring on the header 2.15; button borders 2.54; warning bar 2.65; metro lines on land 2.65. `qa-access.mjs` | Yes, the station plan uses the same button borders |
| QA-15 | Still present | The Stops label says "sourced" after the player changes the stops | `qa-details.mjs`; `src/sim/game.ts` line 449 | Yes |
| QA-16 | Still present | The simulation does not limit extra peak trips. The form allows 20, so only a save file or future code can exceed it | 1,000 were accepted and left the service with 587 trains; 1,000,000,000 ran out of memory. `qa-peak.ts` | Yes |
| QA-17 | Still present, wider | Dialogs, including the station plan, and the tab list have no accessible name. Tabs do not say which panel they control | `qa-access.mjs`, "names"; `qa-m3.mjs`, "station plan" | Yes |
| QA-18 | New | Ordering a small station work leaves the forecast out of date until something else refreshes it. A game that is reloaded in between gives slightly different results | New gates at Putatan, Sabah: 158.30 settled boardings after the order, 158.10 after a reload. Ten days later cash differed by RM2. `qa-memo.ts`. From code: works without an offer round start in `propose()` without `bump()`, and the forecast's key ignores projects | Yes |
| QA-20 | New | The README says that works can still be chosen from a list without WebGL. The game does not start at all without it | "The game could not start. WebGL2 is required to display this map." `qa-m3.mjs`, "no WebGL" | Yes, README only |
| QA-21 | New | After a work has been ordered, closing the station plan with Esc drops keyboard focus to the page | Focus was on the page body. `qa-m3.mjs`, "station plan" | Yes |

## Fixed in Milestone 3

| ID | What was fixed |
|---|---|
| Part of QA-09 | At phone width (390 x 844) the page no longer scrolls sideways |

No other finding from the first review has gone away.

## What the tests do not cover

- The interface. The station scene is written so that it can be tested, but `src/ui/` has no tests beyond this review's scripts.
- Incomplete or newer saves, and recovery from them.
- Reloading while station works, tracks or grants are under way. QA-18 is an example.
- "A longer platform brings nobody" (`tests/m2.test.ts` line 55) sets `fit.platform`, but the field is `platformM`, so it changes nothing. "Waiting earns nothing" (line 71) stops
  before monthly XP is paid. The design audit reported both: see [design-audit.md](design-audit.md).

## Checked and fine

On `1ef52b0`:

- **Same seed:** identical state every day for 480 days on seeds 1 and 2, with station works, a second track, crossings, grants and a supply contract, when repeating the input,
  reloading every 7 days, and viewing all panels and station plans. QA-18 needs a small work at a station that already has a queue, which these runs did not include.
- **Speeds:** three days at Normal, at Fast and through direct `endDay` calls gave the same state. Over 800 days on seeds 1 and 2, simulating every train gave the same
  win day (762), faults and quests as daily totals, and cash within about RM10,000.
- **Random play:** 5,761 random actions in 9 runs, including the new works, caused no crash, no broken number and no unreadable save.
- **Station plan:** the picture, top-down plan, numbered places, effects and building methods worked. Arrow keys move the chosen place. All buttons have names. A key skips the
  flight. It fits at 683 x 384, 390 x 844 and 1024 x 640, and in Malay. Opening it 25 times caused no graphics problems.
- **Building:** a survey, three offers, night work or closing, a second track and a crossing could be ordered in the browser. Projects survived a reload.
- **Money trouble:** a first shortage led to a rescue with conditions and a second to a takeover. Normal mode carried on. These stages were forced by editing the cash and loan.
- **Low detail:** stays on after a reload, removes the hills, and opens the station plan in 0.3 s without the flight.
- **Performance:** with the CPU slowed 6 times, Fast still ran 12 days in 24 s, with a longest freeze of 1.5 s. Memory went from 26 to 35 MB over 343 days, with a slow rise in page
  elements. The main script is 1,895 kB (523 kB gzipped).
- **Save size:** 840 kB after four years.
- **Input:** bad trip counts, early departures, cut files and files for another map were refused with a reason. Export then import kept the game.
- **Accessibility:** text contrast was at least 4.5:1 in all ten tabs. Reduced motion stops the flights.

At `14de532` only: 57 tests passed in 63 s, and saves reached 1,700 kB after 20 years.

## Not tested

- The build and tests at `1ef52b0` as a whole. The lead runs those; only the production build was made here, and it succeeded.
- Real graphics hardware. WebGL is drawn in software here, so no frame rates are given and load times are only relative.
- Firefox, Safari, real phones, touch, and real screen readers.
- A complete Act 1 by hand in the browser, and reaching a rescue or takeover by ordinary play.
- The browser grant form with an accepted application. Applications were made in the simulation runs.
- Whether the Malay text is correct.
- BA-06, BA-12 and BA-13 in [balance.md](balance.md). They did not come up as faults here, and I did not check them.

## Running the scripts

From the repository root at `1ef52b0`, after `npm ci`. Browser scripts need Playwright with Chromium.

```bash
node docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-saves.ts /tmp/qa/saves 900 m3
mkdir -p /tmp/qa/shots
npm run build && npx vite preview --port 5191
```

With the preview running, in a second terminal:

```bash
for s in browser access details perf m3; do node docs/reviews/scripts/qa-$s.mjs /tmp/qa/saves /tmp/qa/shots; done
```

| Command | Checks |
|---|---|
| `node docs/reviews/scripts/qa-versions.mjs …` | Saves between two builds. Stop the preview first; the arguments are explained in the file |
| `node docs/reviews/scripts/qa-compare.mjs …/day600.json` | The timing table in QA-11, for the build being served |

The rest run without a browser, after `node docs/reviews/scripts/run.mjs docs/reviews/scripts/`:

| Script | Checks |
|---|---|
| `qa-determinism.ts 1 480 80 m3` | Same seed, reloads and viewing. Several minutes |
| `qa-memo.ts 3` | QA-18 |
| `qa-upgrade.ts <Milestone 2 saves> 200` | Milestone 2 saves under Milestone 3 rules |
| `qa-speeds.ts 1 800` | Train-by-train days against daily totals |
| `qa-fuzz.ts 6 150` | Random play |
| `qa-badsaves.ts /tmp/qa/saves/day450.json` | Damaged saves |
| `qa-peak.ts 1000` | QA-16 |

`qa-m3player.ts` and `qa-lib.mjs` are helpers for the others. `qa-determinism.ts`, `qa-fuzz.ts` and the browser scripts no longer run at `14de532`.
