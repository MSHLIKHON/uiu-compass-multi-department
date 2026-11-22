# Phase 1 — Safety and correctness

Completed locally on 2026-11-22. No push or deployment. Phase 2 remains behind the user's approval gate.

## Changes

- Added escaped HTML composition, safe URL handling, delegated events and a CSP without inline scripts or eval. Tailwind configuration is an external script.
- Extracted DOM-free academic calculations, production planner/graduation logic, tuition/scholarship calculations, UCAM parser, state migration and backup validation into `src/lib/`.
- Corrected all-attempt positive average handling, retake projection deltas, first-repeat versus later-repeat tuition and non-GPA candidate handling.
- Validated imported histories and nested backup structures before mutation. Unsafe keys, malformed values, invalid codes and unsupported versions are rejected. Restore and replace-import recovery copies preserve prior state.
- Added dataset provenance, structure, reference, cycle and category-credit validation at startup and in CI. Verification dates reflect the existing dataset evidence; they do not claim a new source review.
- Restricted diagnostics to `?debug=1`. Publication workflow is manual-only. Versioned dataset requests prevent a new validator from reading an older cached schema.

## Automated evidence

`npm test`: 32/32 Node tests passed; structural smoke checks passed for 13 sections and 13 programs. All JavaScript files parse. Tests use `node:test` with no installed dependencies. Initial characterization tests were committed before refactoring; additional regression/security tests were added during implementation.

The host Node installation has a missing shared library. Verification used the official portable Node 22.16.0 runtime from `/private/tmp/node-v22.16.0-darwin-arm64/bin`; this is an environment workaround, not a project dependency.

## Real browser checks

- Restored the synthetic valid fixture through the file chooser and confirmation UI.
- Highest-rule base CGPA was 3.25. All-attempt base CGPA was 2.71 and an A retake projected 3.10; a later repeat charged Tk 19,500 for 3 credits at Tk 6,500.
- A hostile fixture was rejected with `Unsafe backup key`; existing records remained available.
- A malicious-looking imported term rendered literally; no image element appeared in the record table.
- Normal URL hides diagnostics. Final normal-page console contained no errors.
- Tested at 360 × 800 in a real browser. Retake controls work, but the long policy selector still overflows horizontally. Courses also have pre-existing narrow-screen overflow. These visual/navigation issues remain Phase 2 work.

## Manual verification

Use a separate test browser profile or fresh origin when importing fixtures; they replace the current workspace after confirmation.

1. Run `npm test`, then `npm start` and open `http://localhost:8000/`. Check that Settings & backup has no diagnostics. Add `?debug=1` to expose them.
2. Restore `tests/fixtures/backup-valid.json`. Check the record has two courses and the HTML-looking term is plain text. In Retake calculator switch Highest, Latest and All Attempts and compare the totals.
3. Select CSE 1111 with target A. Check later-repeat tuition is full price. Under All Attempts check 2.71 → 3.10. Under Highest and Latest the projected result is 4.00.
4. Try `tests/fixtures/backup-invalid.json`. Check rejection and that the previous record remains. Download a full backup and restore it to verify round-trip behavior.
5. Paste supported UCAM rows, review the parsed table, edit a value and verify the preview updates. Invalid codes/credits must not replace stored history.

## Limits and next gate

The app still uses allowed third-party CDNs and inline styles. Node tests validate known academic rules and dataset shape, not university approval of policy assumptions. Existing Phase 2 navigation, wording, onboarding and mobile layout findings remain. Do not start Phase 2 until the user approves this phase.
