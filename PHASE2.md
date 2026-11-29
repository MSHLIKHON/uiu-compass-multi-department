# Phase 2 — Information architecture and first-run UX

Completed locally on 2026-11-29. Nothing pushed or deployed. Awaiting the user's review before further phase work or publication.

## Result

- Five primary destinations: Home, My courses, Plan next term, CGPA and retakes, Tools. The existing workspace sidebar remains on desktop; the same five buttons form mobile bottom navigation. The old More menu and mobile section picker are removed.
- All 13 functional panels remain reachable through contextual section navigation. Graduation check lives under Home; course record/catalog under My courses; term simulator/retake calculator under CGPA and retakes; fees, exams, cover page, reports, backup and help under Tools.
- First run is Program → Courses → Home. The first two steps resume across reloads; the third is the actual dashboard, with a dismissible completion message. Existing records skip onboarding silently. Admission settings remain editable later.
- Sample data is opt-in from the courses step or empty Home. Charts visibly populate, a persistent sample label appears, and exiting restores the previous empty workspace/profile. Sample mode refuses to replace an existing academic record.
- Empty CGPA and empty projections show a dash. Zero remains valid when graded credits exist and the GPA is genuinely zero. Empty record and retake states explain the next action.
- Curriculum/credit overrides, alternative import methods and existing advanced calculator controls are collapsed by default. Removed the marketing welcome panel, simplified labels and replaced the long manual with six FAQ entries.
- Calculated numeric outputs can be activated directly (dotted underline) to open keyboard-accessible contextual explanations. Section-level help also covers formulas, counting assumptions, fees, credit progress, prerequisites and corequisites. Print keeps the numbers and removes their dotted decoration.
- Removed prefilled student/faculty identities and past submission dates from the cover-page form. Existing saved data is preserved.
- Narrow-screen select/grid constraints fix the previously observed course-catalog and retake page overflow. Removed unused welcome and More-menu styling. The first-run state uses a separate local preference key, without changing the academic backup schema.
- Plan next term's A− projection now uses the existing pure term projection function, so the explanation and selected repeat-counting rule agree.

## Validation

`npm test` passed: **36/36 Node tests**, plus syntax and structural smoke checks. Smoke checks enforce exactly five primary destinations, preserve all 13 panels, validate unique IDs and reject the duplicate More menu. New behavioral tests cover panel grouping, onboarding resume/skip, sample population, profile recovery and refusal to overwrite existing records. All Phase 1 security, parser, dataset and calculation tests still pass.

The system Node still has a missing shared library. Tests used the official portable Node 22.16.0 runtime in `/private/tmp`; no dependencies were added to the repository.

Real-browser checks covered:

- First-run program/term selection, courses-step reload/resume, empty Home and explicit sample entry.
- Sample charts: 68 completed credits, 11 running credits and a 3.54 CGPA. Sample exit restored the previously selected EEE profile.
- Empty current CGPA, term GPA and projected CGPA showed dashes. Manual course entry persisted after reload; existing records skipped onboarding.
- Imported/entered HTML-looking content did not create image elements. The Phase 1 escaping tests remain in place.
- All five primary pages, all six Tools pages, course catalog and retakes at 360 × 800. Tested pages had no page-level horizontal overflow; wide tables scroll inside their containers. The bottom navigation's bottom edge matched the viewport.
- Desktop workspace at 1440 × 1000, light and dark themes, direct numeric explanation opening/closing and no final console errors. Temporary viewport overrides were reset.

The review preview at `http://127.0.0.1:4209/` is intentionally showing labeled sample data. The separate `localhost:4209` test origin contains synthetic test records. Neither affects the published site's browser storage.

## Manual review

1. Use a fresh browser profile/origin for onboarding: choose a program and admission term, continue to My courses, reload and confirm the courses step resumes. Import or add a course and continue to Home.
2. In an empty workspace, choose Try with sample data. Confirm the sample label, progress ring and grade charts populate. Exit sample and confirm the previous profile returns.
3. Visit each of the five destinations. Under CGPA and retakes, open Retake calculator, select a course and change the counting rule. Activate an underlined result; close the explanation with Close or Escape.
4. Check Tools → Fees, Exam clashes, Cover page, Reports, Backup and Help. Expand Other import methods and the advanced calculator controls only when needed. Export a backup before testing any replacement import.
5. At 360px, check bottom navigation and internal table scrolling. At desktop width, check the sidebar and light/dark themes. Print a report and confirm calculated values remain visible.

## Scope and assumptions

The simplest interpretation of step 3 is the usable dashboard, rather than another setup screen. Users may continue without grades and receive an actionable empty state. Onboarding completion is a device-local preference; academic records and their backup format remain independent. The application still uses the existing allowed CDNs and university-policy assumptions documented in Phase 1. This phase does not refresh official policy sources or publish a new release.
