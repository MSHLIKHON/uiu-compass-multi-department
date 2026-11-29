<div align="center">
  <img src="assets/compass-mark.svg" width="84" height="84" alt="UIU Compass mark" />
  <h1>UIU Compass</h1>
  <p><strong>A multi-department academic planning workspace for UIU students.</strong></p>
  <p>
    <a href="https://mshlikhon.github.io/uiu-compass-multi-department/">Open the live app</a>
    ·
    <a href="https://github.com/MSHLIKHON/uiu-compass-multi-department/issues">Report a problem</a>
  </p>
  <p>
    <img src="https://img.shields.io/github/actions/workflow/status/MSHLIKHON/uiu-compass-multi-department/pages.yml?branch=main&label=Pages%20deploy" alt="GitHub Pages deployment status" />
    <img src="https://img.shields.io/badge/departments-multi--program-F37021" alt="Multi-program support" />
    <img src="https://img.shields.io/badge/app-static%20%26%20browser--based-0f172a" alt="Static browser-based app" />
  </p>
</div>

---

UIU Compass brings academic records and planning tools together in one browser-based app. Choose a program and curriculum, track courses and grades, estimate CGPA and fees, and check a planned course list for exam-slot clashes.

> UIU Compass is an independent student project, not an official UIU service. Academic rules and published information can change. Confirm important decisions with UIU and your department adviser.

## What you can do

- Track completed, current, and planned courses against a selected curriculum.
- Calculate CGPA, estimate a target CGPA, and plan retakes.
- Review degree progress, prerequisites, course advising, and graduation requirements.
- Estimate tuition and fees using the program and student settings in the app.
- Search courses for pre-advising, auto-fill CSE exam slots from the published **BSCSE Fall 2026** offering where available, override slots manually, and flag same-slot conflicts. These values are exam days/slots, not class meeting times; other programs and courses can be entered manually.
- Import supported UCAM course history and export or print planning information where available.
- Keep your workspace in the browser; no account is required.

The planner does not use fixed calendar exam dates. The advising auto-fill dataset is the CSE BSCSE Fall 2026 offering; verify that source against the routine for your trimester and adjust slots when needed. Other programs use manual slots until their official routine data is added.

## Try the app

Open the [live UIU Compass app](https://mshlikhon.github.io/uiu-compass-multi-department/). The current Phase 2 improvements are local only and are not on that published version. New visitors start with an empty record: choose a program and admission term, import or add courses, then continue to Home. **Try with sample data** is optional and visibly labels the example workspace. Exiting sample mode restores the previous empty workspace and profile.

The five primary destinations are **Home**, **My courses**, **Plan next term**, **CGPA and retakes**, and **Tools**. Desktop uses the workspace sidebar; mobile uses a fixed bottom navigation. Tools contains Fees, Exam clashes, Cover page, Reports, Backup and Help. Use **Tools → Backup** before clearing browser data or switching devices.

Calculated outputs have a dotted underline: tap or keyboard-activate a number for its explanation. Each section also has **How are these numbers calculated?**. An empty CGPA is shown as a dash; an actual F-only record can still correctly show 0.00.

## Run locally

This is a static site. Serve the repository root over HTTP so the browser can load `src/data.json`:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://localhost:8000>. The app uses public CDNs for some fonts and interface libraries, so those resources require an internet connection.

If you have Node.js installed, the same preview command is available as:

```bash
npm start
```

## Quality checks

The repository includes dependency-free Node tests for CGPA and retake rules, non-GPA statuses, credit totals, prerequisite/corequisite eligibility, graduation audits, fees and scholarships, UCAM parsing, state migration, hostile backups, safe HTML rendering, delegated events and dataset schemas. Syntax and structural smoke checks run in the same command.

```bash
npm test
```

GitHub Actions runs these checks for every pull request and every push to `main`. Browser diagnostics are available under **Settings & backup → App diagnostics** only when the URL includes `?debug=1`.

## Project layout

```text
.
├── assets/
│   └── compass-mark.svg       # App and repository icon
├── src/
│   ├── app.js                 # UI adapters and event handlers
│   ├── lib/                   # Pure academic, finance, parser, state and schema modules; HTML/event helpers
│   ├── data.js                # Loads the academic data, then starts the app
│   ├── data.json              # Programs, curricula, grade policy, and sample data
│   ├── exam-routines.json     # Published program exam-day/slot lookup data
│   └── styles.css             # App-specific styles
├── .github/workflows/
│   ├── ci.yml                 # Runs the complete test suite
│   └── pages.yml              # Manual-only GitHub Pages publication
├── tests/
│   └── smoke-test.mjs         # Dependency-free structural checks
├── index.html                 # Page structure and library setup
├── package.json               # Local preview and quality commands
└── README.md
```

`src/data.json` is the single source of academic data used at runtime. To update a curriculum or fee assumption, edit that dataset and keep its source and verification notes with the relevant records. Sample offerings are examples and should be checked against current department notices.

## Deployment

Deployment is manual-only. Pushes and pull requests run quality checks without publishing. An explicitly authorized publication can be started using **Actions → Deploy static site to GitHub Pages → Run workflow**; tests must pass first. No Phase 1 work has been deployed.

## Data and privacy

The app is browser-based and does not require a server account. Academic records are stored in the browser's local storage. They are not automatically synchronized between devices. Treat imports and exported backups as personal academic information and store them accordingly.

Backups are validated before confirmation and again before replacement. The previous state is retained in `uiu_compass_before_restore`; replace-mode UCAM imports retain `uiu_compass_before_import`. Malformed saved state is preserved rather than deleted. These recovery copies are local storage keys, not additional downloadable backups, and cannot survive clearing browser data.

HTML values use central escaping and composed template helpers. Events use a fixed delegated-handler registry. The Content Security Policy disallows inline scripts and eval; inline styles remain allowed for the existing interface and runtime Tailwind. Fonts and interface libraries still load from the explicitly allowed public CDNs. This is not an offline or third-party-free build.

See [PHASE1.md](PHASE1.md) and [PHASE2.md](PHASE2.md) for validation results, limitations and manual verification steps.

## Feedback

Please open a [GitHub issue](https://github.com/MSHLIKHON/uiu-compass-multi-department/issues) with the page, what you expected, and what happened. For academic data corrections, include a current official UIU source link so the information can be checked.
