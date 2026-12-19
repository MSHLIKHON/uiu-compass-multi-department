# UIU Compass preview report

[Open the local preview](http://127.0.0.1:8941/). To start it again, run `npm start` from the repository and open the port shown by the server. `node scripts/build-css.cjs` regenerates the local Tailwind utility sheet after class changes.

| Area | Before | Preview |
| --- | --- | --- |
| Course records | Paste with a basic review table | Drop TXT, TSV or CSV, validate rows, choose valid rows, undo the latest import, search/filter records and edit attempts inline |
| Planning | Course list and one saved plan at a time | Eligibility reasons, sticky estimates and a two-plan comparison |
| What-if | Numeric goal inputs and grade selects | Target slider and number input, grade steppers, immediate target sentence and retake summary |
| Tools | Tools navigation opened Fees | Separate hub with Fees, Exams, Cover Page, Reports and Backup |
| Production | Runtime Tailwind and remote fonts | Prebuilt CSS, local fonts and icons, deferred ZIP dependency, metadata and offline app shell |

Fall 2023 BSCSE defaults to 138 credits from the supplied cohort correction. The existing course catalog and category rules still apply. Other cohorts and explicit credit overrides retain their own totals.

## Verification

- **45 automated tests passed**, including grade/retake policies, credit handling, prerequisites, course import, undo, fee math, old state migration and Fall 2023 credits.
- Automated Chromium verification at **320, 375, 768 and 1280 CSS pixels** opened all 14 views and checked page width and out-of-viewport controls. Wide editable tables scroll within their own containers.
- Chromium verified the Fall 2023 total, a real UCAM import, undo, command search, old JSON restore, inline grade editing, saved-plan comparison, What-if controls, PNG download and offline reload.
- Lighthouse 13.9.1 mobile local Home run after asset changes scored **96 Performance, 100 Accessibility, 100 Best Practices, 100 SEO**. The earlier in-task run scored **74 / 100 / 100 / 100**. The optimized run measured **2.0 s LCP** and **0.004 CLS**. The scores are one local navigation audit.

## Known limits and next checks

- The Spring 2027 BSCSE offering and revised exam template are linked in Exam clashes. The revised template supplies published slots and final-only status. Check the official notice for actual calendar dates.
- Calendar exports require real dates and known times. Day/slot-only plans can be printed to PDF or downloaded as PNG.
- The viewport checks cover the sampled Chromium layout states. Full assistive-technology verification, device installation checks and separate Lighthouse audits for interior tools are still open.
- The theme has a small measured layout shift. Charts use inline graphics and load without a chart library. ZIP generation can require network access on its first use.
- Next checks are mobile install testing on iOS and Android, and reducing remaining font and render costs.
