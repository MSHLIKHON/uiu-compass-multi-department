import { html, joinHtml } from './lib/html.js';
import { createPlanner } from './lib/planner.js';
import { GRADE_POINTS } from './lib/academic.js';

const shortcuts = {
  en: ['Quick links', 'CGPA Calculator', 'Academic Calendar', 'Fees & scholarship', 'Exam clashes', 'PDF Tools'],
  bn: ['দ্রুত লিংক', 'CGPA ক্যালকুলেটর', 'একাডেমিক ক্যালেন্ডার', 'ফি ও স্কলারশিপ', 'পরীক্ষার সময়', 'PDF Tools']
};
const shortcutTabs = ['calculator', 'calendar', 'fees', 'exams', 'pdf-tools'];

function link(id, label, detail = '', primary = false) {
  return html`<button class="${primary ? 'ui-button primary' : ''}" data-destination="${id}" data-ui-click="switchTab" data-ui-click-args="${JSON.stringify([id])}">
    <span>${label}${detail ? html`<small>${detail}</small>` : ''}</span>
    <svg class="workspace-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="./assets/workspace-icons.svg#arrow"></use></svg></button>`;
}

export function termTrend(data, state) {
  const history = Object.entries(state.courseHistory);
  const grades = history.flatMap(([, rows]) => rows).filter(row => Object.hasOwn(GRADE_POINTS, row.grade));
  const termCode = value => String(value || '').match(/^(\d{2}[123])$|\((\d{2}[123])\)$/)?.slice(1).find(Boolean);
  const terms = [...new Set(grades.map(row => termCode(row.term)))].filter(Boolean).sort();
  if (grades.some(row => !termCode(row.term))) return [];
  return terms.slice(-8).map(term => {
    const courseHistory = Object.fromEntries(history.map(([code, rows]) =>
      [code, rows.filter(row => termCode(row.term) && termCode(row.term) <= term)]).filter(([, rows]) => rows.length));
    const { cgpa, gradedCredits, totalGradePoints } = createPlanner(data, { ...state, courseHistory }).computeAcademicMetrics();
    return { term, cgpa, gradedCredits, totalGradePoints };
  });
}

function metric(label, value, formula) {
  return html`<button class="ui-figure" data-formula="${formula}" aria-label="${label} · ${value}"
    aria-haspopup="dialog" data-ui-click="explainNumber" data-ui-click-args='["$event"]'>${value}</button>`;
}

export function progressRing(percent, formula) {
  return html`<div class="ui-ring">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="43"/>
      <circle cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-percent}"/>
    </svg>${metric('Degree completion', percent+'%', formula)}
  </div>`;
}

function sparkline(series, hasGrades, gradeFormula) {
  if (!hasGrades) return html`<p>Add your UCAM results or enter grades to see your CGPA.</p>`;
  if (series.length < 2) return html`<p>Trend needs at least two graded terms with UIU term codes.</p>`;
  const values = series.map(row => row.cgpa);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(.2, max-min);
  const points = values.map((value,i) => [6+i*268/(values.length-1), 39-(value-(max+min)/2)*60/range]);
  const summary = series.map(row => row.term+' · '+row.cgpa.toFixed(2)).join(', ');
  const area = `M${points.map(([x,y]) => x+','+y).join(' L')} L274,74 L6,74 Z`;
  return html`<div class="cgpa-history"><small>CGPA by trimester</small><svg class="trend" viewBox="0 0 280 80" role="img" aria-label="Cumulative CGPA by term: ${summary}">
    <path class="trend-area" d="${area}"/>
    <path d="M6 69H274" stroke="currentColor" opacity=".25"/>
    <polyline points="${points.join(' ')}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
    ${joinHtml(points.map(([x,y],i) => html`<circle cx="${x}" cy="${y}" r="${i === points.length - 1 ? 4 : 2.5}"><title>${series[i].term} · ${values[i].toFixed(2)}</title></circle>`))}
  </svg><div class="spread"><small>${series[0].term} · ${metric('Starting CGPA', values[0].toFixed(2), gradeFormula(series[0]))}</small>
    <small>${series.at(-1).term} · ${metric('Latest term CGPA', values.at(-1).toFixed(2), gradeFormula(series.at(-1)))}</small></div></div>`;
}

function nextActions(metrics, state) {
  const actions = [];
  const hasPlan = state.advisingSelection.length > 0;
  if (!metrics.gradedCredits || metrics.hasUnresolvedIncomplete)
    actions.push(['record', 'Update your results', 'Import from UCAM or add grades manually']);
  if (metrics.failedCompulsoryCount)
    actions.push(['retakes', 'Review required retakes', 'Check failed compulsory courses']);
  if (!metrics.creditsMet)
    actions.push(['advising', hasPlan ? 'Review your plan' : 'Plan next term', 'Check prerequisites and choose courses']);
  if (hasPlan)
    actions.push(['exams', 'Check exam conflicts', 'Compare exam days and time slots']);
  if (metrics.runningCredits)
    actions.push(['cgpa', 'Estimate your next CGPA', 'Try grades for your running courses']);
  if (!metrics.failedCompulsoryCount && metrics.classifiedCourses.some(course => course.isRetakeCandidate))
    actions.push(['retakes', 'Explore retakes', 'Compare possible grade improvements']);
  actions.push(
    ['graduation', 'Check degree requirements', 'Review remaining requirements'],
    ['curriculum', 'Browse curriculum', 'Find courses in your program'],
    ['reports', 'View your report', 'Review your academic history']
  );
  return joinHtml(actions.slice(0, 3).map(args => link(...args)));
}


// Next UIU trimester from today's date (Spring Jan, Summer May, Fall Sep).
export function nextTermLabel(date = new Date()) {
  const month = date.getMonth() + 1, year = date.getFullYear();
  if (month >= 12) return `Spring ${year + 1}`;
  if (month >= 9) return `Spring ${year + 1}`;
  if (month >= 5) return `Fall ${year}`;
  return `Summer ${year}`;
}

const TERM_NAMES = { 1: 'Spring', 2: 'Summer', 3: 'Fall' };
export function termLabel(code) {
  const m = String(code || '').match(/^(\d{2})([123])$/);
  return m ? `${TERM_NAMES[m[2]]} ${m[1]}` : String(code || '');
}

// Per-trimester GPA (not cumulative) for the preview bar chart.
export function termGpas(state) {
  const byTerm = new Map();
  for (const rows of Object.values(state.courseHistory || {})) {
    for (const row of rows) {
      if (!Object.hasOwn(GRADE_POINTS, row.grade)) continue;
      const code = String(row.term || '').match(/^(\d{2}[123])$|\((\d{2}[123])\)$/)?.slice(1).find(Boolean);
      if (!code) continue;
      const credits = Number(row.credits) || 3;
      const entry = byTerm.get(code) || { term: code, points: 0, credits: 0 };
      entry.points += GRADE_POINTS[row.grade] * credits;
      entry.credits += credits;
      byTerm.set(code, entry);
    }
  }
  return [...byTerm.values()].sort((a, b) => a.term.localeCompare(b.term)).slice(-6)
    .map(row => ({ term: row.term, gpa: row.credits ? row.points / row.credits : 0 }));
}

function termBars(state, bn) {
  const bars = termGpas(state);
  if (!bars.length) return '';
  const max = 4;
  return html`<article class="ui-card fidelity-panel"><div class="spread"><h3>${bn ? 'Trimester অনুযায়ী GPA' : 'GPA by trimester'}</h3>
    <button class="ui-button" data-ui-click="switchTab" data-ui-click-args='["cgpa"]'>${bn ? 'হিসাব করো' : 'Simulate'} ↗</button></div>
    <div class="term-bars">${joinHtml(bars.map((row, i) => html`
      <div class="term-bar"><i style="height:${Math.max(0, Math.round(88 * row.gpa / max))}px;animation-delay:${i * 70}ms"></i>
      <b>${row.gpa.toFixed(2)}</b><span>${termLabel(row.term).replace("Summer","Sum").replace("Spring","Spr")}</span></div>`))}</div></article>`;
}

export function renderHome(m, state, data) {
  const bn = state.language === 'bn';
  const earned = m.actualCompletedCredits;
  const required = m.reqDegreeCredits;
  const left = Math.max(0, required - earned);
  const load = Math.max(3, Number(state.profile.avgCreditsPerTerm) || 12);
  const pct = Math.min(100, Math.round(100 * earned / required));
  const trend = termTrend(data, state);
  const gradeFormula = row => row.gradedCredits
    ? `${row.totalGradePoints.toFixed(2)} weighted grade points ÷ ${row.gradedCredits} graded credits. Repeat rule: ${state.profile.retakePolicy}. Withdrawals and ungraded courses are excluded.`
    : 'Add a graded course to calculate CGPA. An F counts as zero points.';
  const earnedFormula = `${m.passedCourseCredits} passed credits + ${m.transferCr} transfer credits.`;
  const hasRecord = earned > 0 || m.gradedCredits > 0 || m.runningCredits > 0;
  const graduationLabel = hasRecord ? m.auditOverallStatus : (bn ? 'ফল যোগ করে দেখো' : 'Add results to check');
  const [shortcutHeading, ...shortcutLabels] = shortcuts[bn ? 'bn' : 'en'];
  document.getElementById('direct-links').innerHTML = html`<h2>${shortcutHeading}</h2>
    ${joinHtml(shortcutTabs.map((id, index) => link(id, shortcutLabels[index])), '')}`;
  const circumference = 2 * Math.PI * 52;
  const ringOffset = circumference * (1 - pct / 100);
  const headline = bn ? `আর ${left} ক্রেডিট বাকি` : `${left} credits remaining`;
  document.getElementById('home-content').innerHTML = hasRecord ? html`
    <section class="home-hero degree-strip" aria-label="Degree overview" lang="${bn ? 'bn' : 'en'}">
        <div class="hero-ring" role="img" aria-label="Degree completion ${pct}%">
          <svg viewBox="0 0 118 118" aria-hidden="true">
            <circle class="ring-bg" cx="59" cy="59" r="52"/>
            <circle class="ring-fg" cx="59" cy="59" r="52" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}"/>
          </svg>
          <div class="hero-ring-txt"><b>${pct}%</b><span>${earned} / ${required} cr</span></div>
        </div>
        <div><p class="hero-kicker">${state.profile.programId} · ${bn ? 'অগ্রগতি' : 'Degree progress'}</p>
          <h3 tabindex="-1">${headline}</h3>
          <p>${graduationLabel} · ${Math.ceil(left/load)} ${bn ? 'টার্ম (আনুমানিক)' : 'terms at this pace'}</p>
        </div>
        <div class="home-score">CGPA<strong>${m.gradedCredits ? m.cgpa.toFixed(2) : '—'}</strong></div>
    </section>
    <nav class="home-tools" aria-label="Quick actions">
      ${link('calculator', 'CGPA Calculator', '', true)}
      ${link('advising', bn ? 'কোর্স বাছাই' : 'Plan next term')}
      ${link('fees', bn ? 'ফি হিসাব' : 'Estimate fees')}
    </nav>
    <div class="home-split">
      ${termBars(state,bn)}
      <section class="actions"><h3>${bn ? 'পরের ধাপ' : 'Next steps'}</h3>${nextActions(m,state)}</section>
    </div>
    <details class="more-panel"><summary>${bn ? 'হিসাব ও ফলের ইতিহাস' : 'Credit details & CGPA history'}</summary>
      <p class="home-pace">${m.paceStatus} · ${metric('Completed credits',earned,earnedFormula)} / ${metric('Required credits',required,'Your selected curriculum or credit override.')}
      · ${metric('Remaining credits',left,`${required} required minus ${earned} completed.`)}
      ${m.gradedCredits ? html`· CGPA ${metric('Current CGPA',m.cgpa.toFixed(2),gradeFormula(m))}` : ''}</p>
      ${sparkline(trend,m.gradedCredits > 0,gradeFormula)}
    </details>` : '';
  document.getElementById('term-history').innerHTML = trend.length ? html`
    <table class="ui-table" role="table"><caption>Cumulative results by term</caption>
      <thead role="rowgroup"><tr role="row"><th role="columnheader">Term</th><th role="columnheader">Graded credits</th><th role="columnheader">CGPA</th></tr></thead>
      <tbody role="rowgroup">${joinHtml(trend.map(row => html`<tr role="row"><th role="rowheader" scope="row">${row.term}</th>
        <td role="cell" data-label="Graded credits">${metric('Graded credits',row.gradedCredits,'Credits counted through this term under the selected repeat policy.')}</td>
        <td role="cell" data-label="CGPA">${metric('CGPA',row.cgpa.toFixed(2),gradeFormula(row))}</td></tr>`))}</tbody>
    </table>` : '';
}
