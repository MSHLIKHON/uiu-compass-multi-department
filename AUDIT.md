# UIU Compass — Step 0 audit

Date: 2026-11-22. Baseline: `07a7073`. No application changes or deployment.

## Scope and baseline

The chat workspace root contains several unrelated projects; the application previously deployed in this chat is the nested `uiu-compass-multi-department/` Git repository. This audit targets that repository, not sibling projects or read-only `sources/` material.

Inventory: 14 tracked files; static HTML, 4,421-line classic-script application, CSS, two JSON datasets, SVG mark, README, package scripts, smoke tests, editor rules and two workflows. Review covered the architecture, input/render/restore paths, calculation paths, data structure and workflows. This is a targeted source and browser audit, not a claim of exhaustive line-by-line verification of all 17,130 source/data lines.

`npm test` was attempted: Node failed before running tests because `/opt/homebrew/opt/simdjson/lib/libsimdjson.36.dylib` is missing. This is an environment failure, not a passing or failing application suite. No host package changes were made.

Local preview: `python3 -m http.server 4206 --bind 127.0.0.1`. Real in-app browser tested at 360 × 800 CSS pixels with fresh origin storage. All 13 navigation options opened their intended panel. Existing browser diagnostic suite reported 16/16 passing. Those checks do not establish correctness of untested hostile input or retake edge cases.

## Critical

### C1 — Untrusted values reach HTML and inline JavaScript

Evidence: `src/app.js:1851–1875` interpolates course code, title, term and grade into `innerHTML`, and course code into an inline `onclick`. `src/app.js:2592` places pasted offering titles directly into HTML. `src/app.js:2446` renders saved plan values; `src/app.js:4412` interpolates toast messages. Restore accepts arbitrary nested state (H1 below). A malicious backup or pasted title can therefore introduce markup/event attributes into the application origin, which holds academic records in localStorage. This is source-confirmed unsafe rendering; an executable payload was not run against user data.

Acceptance: central escaping and safe template composition; attribute/URL handling; event delegation with data attributes; hostile text remains text throughout preview, saved state, reports and restored records. Do not treat escaping alone as sufficient for JavaScript or URL contexts.

## High

### H1 — Restore can accept unrelated JSON and overwrite valid records

Evidence: `src/app.js:4046–4080`: any object can fall through to legacy migration; the preview validates only presence of a profile. `src/app.js:4082–4092` shallow-merges the candidate, saves it before rendering and omits nested type/range/enum validation. Malformed nested arrays or profile fields can break subsequent rendering. An unrelated JSON object can become an empty legacy record and replace the current profile after confirmation.

Acceptance: validate schema version, allowed keys, IDs, nested types, finite bounded numbers, history records and size/count limits; reject dangerous keys and unsupported versions; complete validation before mutation; preserve current state on failure and retain a recovery backup.

### H2 — Retake projection does not honor the selected counting rule or attempt number

Evidence: `src/app.js:3046–3049` exposes policy changes, but `src/app.js:3067–3084` always adds only positive grade-point differences with an unchanged denominator and applies a flat 50% tuition multiplier. Thus latest/all projections and second-or-later retake costs cannot be represented correctly. Selected equal/lower target grades are excluded from selected credits and fees even though an attempted retake still has a cost. `index.html:1096–1100` exposes all three rules.

Acceptance: compute a hypothetical appended attempt using the same pure counting engine as the record; count tuition independently from improvement; determine first repeat eligibility per course.

### H3 — “All attempts” can incorrectly turn a passed course into a failure

Evidence: `src/app.js:290–312`: the all-attempt policy averages points but retains the latest letter grade, then declares failure when that grade is F. For A then F the average is positive, yet status becomes FAILED. `src/app.js:541–545` adds graded credits for FAILED without adding the positive averaged grade points, distorting CGPA further. Startup also silently changes saved `all` policy to `highest` at `src/app.js:759–762`.

Acceptance: explicitly characterize A/F and F/A ordering, separate earned-credit rules from weighted CGPA, and migrate preferences deliberately.

### H4 — CI does not exercise academic behavior or validate dataset invariants

Evidence: `package.json:6–9`, `tests/smoke-test.mjs:16–40`, `.github/workflows/ci.yml:21–22`. Current tests check syntax, HTML IDs/navigation and broad JSON shape. Browser tests live inside the DOM-coupled application at `src/app.js:4147–4272`; no Node characterization coverage for parser, restore, hostile JSON, statuses or full fee rules exists.

Acceptance: dependency-free node:test suites for each requested domain and fixtures; run the same suites in CI; schema/invariant validation for both datasets.

### H5 — Main pushes deploy automatically, independently of quality checks

Evidence: `.github/workflows/pages.yml:3–5` deploys on every main push; it has no dependency on the separate quality job. Therefore even an audit-only push can publish and failed CI does not gate deployment.

Operational rule now: local commits only, no push or workflow dispatch until explicit deployment approval. A later approved workflow change should make publication manual or explicitly gated.

## Medium

### M1 — 360px layout clips Courses and Retake Calculator

Observed document scroll widths: Courses 408px, Retakes 433px against a 360px viewport; other sections measured 353px in the same browser (scrollbar excluded). Retake overflow comes from `#retake-policy-select`, whose intrinsic width exceeds the card. Evidence: `index.html:1094–1101`; Courses toolbar begins at `index.html:771` onward. `index.html:57` hides horizontal overflow globally, which can conceal inaccessible controls rather than resolve layout constraints.

Acceptance: min-width:0, wrapping toolbars and width-constrained selects; verify populated records, tables, large text and both languages at 360px.

### M2 — External runtime scripts complicate privacy, offline reliability and CSP

Evidence: `index.html:8–18` loads Tailwind runtime, JSZip and inline configuration; fonts/icons are external too. Inline handlers occur throughout HTML and generated templates. There is no CSP meta tag. `src/data.js:17–20` dynamically loads the classic app to retain globals.

Acceptance: externalize inline setup and handlers; use local static assets/build output where practical; introduce a tested CSP without unsafe-inline scripts. Do not claim a strict policy until the remaining runtime requirements are measured.

### M3 — Storage write errors are silently discarded

Evidence: `src/app.js:166–176`: localStorage failures are swallowed; subsequent actions can show success while data is not persisted. Startup falls back to defaults on malformed state at `src/app.js:739–765` without a recovery UI.

Acceptance: visible unsaved/recovery state, export path, preserve raw failed state; no silent replacement.

### M4 — Domain logic and UI are tightly coupled

Evidence: `src/app.js:261` reads global state, eligibility at `:351` calls global record resolution, metrics at `:457` reads selectors, UCAM parsing at `:1390` reads/writes DOM, fee math at `:3198–3237` reads form fields directly. A 4,421-line script makes refactoring risky without characterization tests.

Acceptance: extract pure functions into src/lib ES modules only after baseline tests, keeping adapters small and preserving observable behavior except explicitly tested fixes.

### M5 — Data provenance naming and validation are inconsistent

Evidence: programs use `sourceUrl` and `lastVerified` (`src/data.json:134–136`); routines use `source` and `verifiedDate` (`src/exam-routines.json:5–6`). The requested `verifiedOn` key does not exist as a unified contract. Current JSON parsing checks no field semantics.

Read-only full-dataset checks found no duplicate course codes within any of 14 curricula, no missing prerequisite references (including OR alternatives), and all 14 category required-credit sums equal their degree totals. Cycle validation and source freshness are not certified by these checks. Repeated course codes across different curriculum versions are expected and must not be rejected globally. `CREDITS_*` gates are constraints, not course IDs; elective alternatives must not inflate required-credit totals.

### M6 — Diagnostics are visible in normal product settings

Evidence: `index.html:1582–1594` renders App diagnostics and Run All Unit Tests without a debug query gate. Move behind `?debug=1` as requested.

## Low

### L1 — Release labels and typography need consolidation

Evidence: `package.json:3` says 2.3.0 while `index.html:53` requests CSS 2.4.0; `src/data.js:18` requests app 2.3.0. `src/styles.css:172–173` uses small quick-action labels/metadata; generated templates use many text-xs labels. These should be reviewed after safety work, without adding features.

### L2 — Waiver math relies on UI constraints

Evidence: `src/app.js:3212` bounds waiver only below at zero, not above at 100 or against non-finite input. Current select restricts ordinary interaction (`index.html:1171`), so this is a defensive domain validation gap rather than a reproduced normal-input failure.

## Proposed phase plan and approval gates

1. **Phase 1 — Safety and correctness (the user's requested scope).** First add characterization fixtures/tests before refactoring; restore a usable project-local Node test runtime without changing system packages. Then validate state/imports and datasets, fix covered calculation defects, extract pure modules, replace unsafe rendering/inline handlers, add a tested CSP, and gate diagnostics behind debug=1. Use small local commits. Schema normalization must preserve old backups through explicit migration; report invalid/incomplete academic datasets instead of inventing official values.
2. **Phase 2 — Mobile usability and trust, proposed only.** Fix measured 360px clipping, labels/focus/keyboard handling, persistence feedback and concise empty/error states. Preserve Overview workspace and prominent Retake Calculator. Await a separate approval and detailed scope.
3. **Phase 3 — Final verification and optional release, proposed only.** Run Node/CI-equivalent checks locally, repeat real-browser journeys with populated fixtures, review diff and backups. Deployment requires a separate explicit instruction.

After each approved phase: all tests, diff summary, local preview and manual verification steps, then stop for approval. No next-phase implementation is authorized by this audit.

## Manual reproduction

1. Serve repository on localhost and open a fresh browser origin at 360px.
2. Navigate each mobile section; inspect Courses toolbar and Retake policy select for clipping.
3. Open Settings & Backup → App diagnostics → Run All Unit Tests: baseline displays 16/16.
4. Read restore/retake paths above before using synthetic malicious or malformed fixtures; use disposable browser data only. No production/user records were overwritten during this audit.

## Step 0 diff and limitations

Only this AUDIT.md is added. No application code, datasets, workflows or dependency files changed. No push/deploy. npm tests remain blocked by the host Node shared-library failure. Browser navigation and diagnostic results are recorded above; they do not replace the requested Node suite. Full exhaustive source review and populated/hostile-input runtime characterization remain work for the approved safety phase.
