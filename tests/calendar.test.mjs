import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CALENDAR_TERMS, addDays, countdownLabel, daysBetween, eventsOnDate,
  monthGrid, nextDeadline, parseIsoDate, termForDate, upcomingEvents
} from '../src/lib/calendar.js';

const term = {
  id: 'fall-2026', label: 'Fall 2026', startsOn: '2026-10-24', endsOn: '2027-02-04',
  events: [
    { date: '2026-10-24', endDate: '2026-10-26', title: 'Advising', category: 'registration' },
    { date: '2026-12-15', title: '2nd installment', category: 'deadline' },
    { date: '2026-12-16', title: 'Victory Day', category: 'holiday' },
    { date: '2026-12-05', endDate: '2026-12-12', title: 'Mid-Term Exam', category: 'exam' }
  ]
};

test('ISO dates parse strictly and reject overflow dates', () => {
  assert.ok(parseIsoDate('2026-12-15'));
  assert.equal(parseIsoDate('2026-02-31'), null);
  assert.equal(parseIsoDate('15/12/2026'), null);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(daysBetween('2026-12-21', '2027-01-13'), 23);
});

test('month grid is Sunday-first with adjacent-month days', () => {
  const grid = monthGrid(2026, 12);
  assert.equal(grid.length, 42);
  assert.equal(grid[0].iso, '2026-11-29'); // Sunday before Tue Dec 1
  assert.equal(grid.find(cell => cell.iso === '2026-12-25').inMonth, true);
  assert.equal(grid.at(-1).iso, '2027-01-09');
});

test('range events appear on every day and upcoming dedupes them', () => {
  assert.equal(eventsOnDate(term, '2026-10-25')[0].title, 'Advising');
  assert.equal(eventsOnDate(term, '2026-12-08')[0].title, 'Mid-Term Exam');
  const upcoming = upcomingEvents(term, '2026-12-01', 3);
  assert.deepEqual(upcoming.map(e => e.title), ['Mid-Term Exam', '2nd installment', 'Victory Day']);
  assert.equal(upcoming[1].daysUntil, 14);
});

test('next deadline skips holidays and finds the closest actionable date', () => {
  const next = nextDeadline([term], '2026-12-13');
  assert.equal(next.title, '2nd installment');
  assert.equal(next.daysUntil, 2);
  assert.equal(nextDeadline([term], '2027-03-01'), null);
});

test('term lookup and countdown labels', () => {
  assert.equal(termForDate([term], '2026-12-21').id, 'fall-2026');
  assert.equal(countdownLabel(0), 'Today');
  assert.equal(countdownLabel(1, 'bn'), 'আগামীকাল');
  assert.equal(countdownLabel(6), 'in 6 days');
});

test('shipped calendar data is well-formed', () => {
  for (const shipped of CALENDAR_TERMS) {
    assert.ok(parseIsoDate(shipped.startsOn) && parseIsoDate(shipped.endsOn));
    assert.ok(shipped.startsOn <= shipped.endsOn);
    for (const event of shipped.events) {
      assert.ok(parseIsoDate(event.date), `${shipped.id}: ${event.title}`);
      if (event.endDate) assert.ok(event.endDate >= event.date, event.title);
      assert.ok(event.title && event.category, event.title);
    }
  }
});
