// Academic calendar: pure date logic + verified term data.
// Dates are ISO calendar dates (YYYY-MM-DD) handled in UTC so the grid never
// shifts with the visitor's timezone. Add a future term by appending one
// object to CALENDAR_TERMS — no other code changes needed.

export const CALENDAR_CATEGORIES = {
  deadline: { label: 'Deadline', labelBn: 'শেষ তারিখ' },
  exam: { label: 'Exam', labelBn: 'পরীক্ষা' },
  holiday: { label: 'Holiday', labelBn: 'ছুটি' },
  registration: { label: 'Registration', labelBn: 'রেজিস্ট্রেশন' },
  other: { label: 'Other', labelBn: 'অন্যান্য' }
};

// Official source cited in the UI. Event-level verification notes live in the
// PR description; only dates confirmed against official UIU sources ship as
// `verified: true`. Anything else must stay out of this list.
export const CALENDAR_SOURCE = {
  label: 'UIU official academic calendar',
  url: 'https://www.uiu.ac.bd/academics/calendar/'
};

// Verified 2026-12-21 against official UIU sources:
// - Fall 2026 table: uiu.ac.bd/academics/calendar/fall-2026-trimester-undergraduate-programs/
//   (official page prints Christmas as "Dec 25, 2027 Fri" — a typo; 2026-12-25 is the Friday)
// - Admission tests: official UIU admission notices (Fall 1st Aug 21 / last admission Sep 9;
//   Fall 2nd Oct 9; Spring 2027 1st Dec 4 / last admission Dec 23, 2nd Jan 15 / last admission Jan 31;
//   Spring classes begin Feb 9, 2027 for undergraduate programs)
// Excluded as unverified/contradicted: awesomeuiu.tech's "Oct 18 last admission (2nd)" —
// the official 2nd-test notice set a later payment deadline, so it is not shipped as fact.
export const CALENDAR_TERMS = [
  {
    id: 'fall-2026-undergrad',
    label: 'Fall 2026 · Undergraduate',
    startsOn: '2026-08-21',
    endsOn: '2027-02-04',
    events: [
      { date: '2026-08-21', title: '1st Admission Test (Fall 2026)', category: 'exam' },
      { date: '2026-09-09', title: 'Last date of admission — 1st Admission Test', category: 'deadline' },
      { date: '2026-10-09', title: '2nd Admission Test (Fall 2026)', category: 'exam' },
      { date: '2026-10-24', endDate: '2026-10-26', title: 'Course Advising and Registration', category: 'registration' },
      { date: '2026-10-26', title: 'Last day of advising & registration without fine', category: 'deadline' },
      { date: '2026-10-26', title: 'Open Day Orientation', category: 'other' },
      { date: '2026-10-27', title: 'Classes begin', category: 'other' },
      { date: '2026-10-31', title: 'Last day to drop course(s) with 100% adjustable refund', category: 'deadline' },
      { date: '2026-11-04', title: 'Last day to apply for grade change (Summer 2026)', category: 'deadline' },
      { date: '2026-11-05', title: 'Regular Saturday class (online)', category: 'other' },
      { date: '2026-11-07', title: 'Holiday: National Revolution and Solidarity Day', category: 'holiday' },
      { date: '2026-11-08', title: 'Last day of grade submission — Project/Thesis/Internship', category: 'deadline' },
      { date: '2026-11-09', title: 'Last day to drop course(s) with 50% adjustable refund', category: 'deadline' },
      { date: '2026-11-09', title: 'Last day of advising & registration with fine (Tk. 500)', category: 'deadline' },
      { date: '2026-11-09', title: 'Last day of grade submission — Incomplete grades (Summer 2026)', category: 'deadline' },
      { date: '2026-11-12', title: 'Regular Saturday class (online)', category: 'other' },
      { date: '2026-11-22', title: 'Last date of 1st installment', category: 'deadline', note: 'Tk. 500 fine if 40% of tuition + trimester fee is not paid.' },
      { date: '2026-11-26', title: 'Regular Sunday class (online)', category: 'other' },
      { date: '2026-12-05', endDate: '2026-12-12', title: 'Mid-Term Exam', category: 'exam' },
      { date: '2026-12-15', title: 'Last date of 2nd installment', category: 'deadline', note: 'Tk. 500 fine if 70% of tuition + trimester fee is not paid.' },
      { date: '2026-12-16', title: 'Holiday: Victory Day', category: 'holiday' },
      { date: '2026-12-17', title: 'Regular Wednesday class (online)', category: 'other' },
      { date: '2026-12-23', title: 'Last day of course withdrawal', category: 'deadline' },
      { date: '2026-12-25', title: 'Holiday: Christmas Day', category: 'holiday' },
      { date: '2026-12-31', title: 'Regular Saturday class (online)', category: 'other' },
      { date: '2027-01-13', title: 'Last date of 3rd installment', category: 'deadline', note: 'Tk. 500 fine if 100% is not paid.' },
      { date: '2027-01-21', endDate: '2027-01-24', title: 'Classes remain suspended', category: 'holiday' },
      { date: '2027-01-24', title: 'Holiday: Shab-e-Barat', category: 'holiday' },
      { date: '2027-01-25', endDate: '2027-02-01', title: 'Final Exam', category: 'exam' },
      { date: '2027-02-04', title: 'Last day of grade submission (incl. Self-Study)', category: 'deadline' }
    ]
  },
  {
    id: 'spring-2027-undergrad',
    label: 'Spring 2027 · Undergraduate',
    startsOn: '2026-12-04',
    endsOn: '2027-02-09',
    events: [
      { date: '2026-12-04', title: '1st Admission Test (Spring 2027)', category: 'exam' },
      { date: '2026-12-23', title: 'Last date of admission — 1st Admission Test', category: 'deadline' },
      { date: '2027-01-15', title: '2nd Admission Test (Spring 2027)', category: 'exam' },
      { date: '2027-01-31', title: 'Last date of admission — 2nd Admission Test', category: 'deadline' },
      { date: '2027-02-09', title: 'Classes begin (Spring 2027)', category: 'other', note: 'Full Spring 2027 calendar will be added when UIU publishes it.' }
    ]
  }
];

const DAY_MS = 86400000;

export function parseIsoDate(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return date.getUTCFullYear() === +m[1] && date.getUTCMonth() === +m[2] - 1 && date.getUTCDate() === +m[3]
    ? date : null;
}

export function toIsoDate(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayIso(now = new Date()) {
  // Dhaka calendar day, regardless of the visitor's timezone.
  const dhaka = new Date(now.getTime() + (6 * 60 + now.getTimezoneOffset()) * 60000);
  return toIsoDate(new Date(Date.UTC(dhaka.getFullYear(), dhaka.getMonth(), dhaka.getDate())));
}

export function addDays(iso, days) {
  const date = parseIsoDate(iso);
  if (!date) return null;
  return toIsoDate(new Date(date.getTime() + days * DAY_MS));
}

export function daysBetween(fromIso, toIso) {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  if (!from || !to) return null;
  return Math.round((to.getTime() - from.getTime()) / DAY_MS);
}

// Expand a term's events (single dates and ranges) into per-day entries.
export function expandEvents(term) {
  const days = [];
  for (const event of term?.events || []) {
    const start = parseIsoDate(event.date);
    const end = parseIsoDate(event.endDate || event.date);
    if (!start || !end || end < start) continue;
    for (let t = start.getTime(); t <= end.getTime(); t += DAY_MS) {
      days.push({ ...event, day: toIsoDate(new Date(t)) });
    }
  }
  return days.sort((a, b) => a.day.localeCompare(b.day));
}

export function eventsOnDate(term, iso) {
  return expandEvents(term).filter(event => event.day === iso);
}

// 6 rows x 7 columns, Sunday first, with adjacent-month days included.
export function monthGrid(year, month) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const start = new Date(first.getTime() - first.getUTCDay() * DAY_MS);
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getTime() + i * DAY_MS);
    return {
      iso: toIsoDate(date),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === month - 1
    };
  });
}

export function upcomingEvents(term, fromIso, limit = 8) {
  const seen = new Set();
  const upcoming = [];
  for (const event of expandEvents(term)) {
    if (event.day < fromIso) continue;
    const key = `${event.date}|${event.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    upcoming.push({ ...event, daysUntil: daysBetween(fromIso, event.day) });
    if (upcoming.length >= limit) break;
  }
  return upcoming;
}

export function nextDeadline(terms, fromIso) {
  let best = null;
  for (const term of terms || []) {
    for (const event of upcomingEvents(term, fromIso, 50)) {
      if (!['deadline', 'exam', 'registration'].includes(event.category)) continue;
      if (!best || event.day < best.day) best = { ...event, termId: term.id, termLabel: term.label };
      break;
    }
  }
  return best;
}

export function termForDate(terms, iso) {
  return (terms || []).find(term => iso >= term.startsOn && iso <= term.endsOn)
    || (terms || []).find(term => term.endsOn >= iso)
    || (terms || []).at(-1)
    || null;
}

export function countdownLabel(days, lang = 'en') {
  if (days === null || days === undefined) return '';
  if (lang === 'bn') {
    if (days === 0) return 'আজই';
    if (days === 1) return 'আগামীকাল';
    return `${days} দিন বাকি`;
  }
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `in ${days} days`;
}
