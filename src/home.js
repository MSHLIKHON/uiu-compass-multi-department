import { html, joinHtml } from './lib/html.js';
import { createPlanner } from './lib/planner.js';
import { GRADE_POINTS } from './lib/academic.js';

const destinations = [
  ['curriculum', 'Curriculum'], ['graduation', 'Graduation'], ['retakes', 'Retakes'],
  ['fees', 'Fees'], ['exams', 'Exam routine'], ['tools', 'Cover page'],
  ['reports', 'Reports'], ['settings', 'Backup'], ['manual', 'Help']
];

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
  return joinHtml(actions.slice(0, 3).map((args, index) => link(...args, index === 0)));
}


function heroNeedle() {
  return html`<svg class="hero-needle" width="58" height="58" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
    <path d="M32 12 L39 32 L32 28 L25 32 Z" fill="#F37021"/>
    <path d="M32 52 L25 32 L32 36 L39 32 Z" fill="#FFF7EF"/>
  </svg>`;
}
function quickTile(id, icon, tone, label, detail) {
  return html`<button class="quick-tile" data-ui-click="switchTab" data-ui-click-args="${JSON.stringify([id])}">
    <span class="tile-icon ${tone}"><i class="fa-solid ${icon}" aria-hidden="true"></i></span>
    <span><b>${label}</b><small>${detail}</small></span></button>`;
}
function termBars(trend) {
  if (trend.length < 2) return '';
  const max = Math.max(...trend.map(r => r.cgpa), 1);
  return html`<article class="ui-card"><div class="spread"><h3>Trimester GPA trend</h3><small>Cumulative CGPA each term</small></div>
    <div class="term-bars">${joinHtml(trend.map((row, i) => html`
      <div class="term-bar"><i style="height:${Math.max(14, Math.round(92 * row.cgpa / max))}px;animation-delay:${i * 70}ms"></i>
      <b>${row.cgpa.toFixed(2)}</b><span>${row.term}</span></div>`))}</div></article>`;
}

export function renderHome(m, state, data) {
  const earned = m.actualCompletedCredits;
  const required = m.reqDegreeCredits;
  const left = Math.max(0, required-earned);
  const load = Math.max(3, Number(state.profile.avgCreditsPerTerm) || 12);
  const pct = Math.min(100, Math.round(100*earned/required));
  const trend = termTrend(data, state);
  const gradeFormula = row => row.gradedCredits
    ? `${row.totalGradePoints.toFixed(2)} weighted grade points ÷ ${row.gradedCredits} graded credits. Repeat rule: ${state.profile.retakePolicy}. Withdrawals and ungraded courses are excluded.`
    : 'Add a graded course to calculate CGPA. An F counts as zero points.';
  const earnedFormula = `${m.passedCourseCredits} passed credits + ${m.transferCr} transfer credits.`;
  const hasRecord = earned > 0 || m.gradedCredits > 0 || m.runningCredits > 0;
  const graduationLabel = hasRecord ? m.auditOverallStatus : 'Add results to check status';
  const status = hasRecord && m.auditBadgeColor === 'emerald' ? 'completed' : 'locked';
  const links = joinHtml(destinations.map(([id, label]) => link(id, label)));
  document.getElementById('direct-links').innerHTML = links;
  const circumference = 2 * Math.PI * 52;
  const ringOffset = circumference * (1 - pct / 100);
  document.getElementById('home-content').innerHTML = html`
    <section class="home-hero" aria-label="Degree overview">
      ${heroNeedle()}
      <p class="hero-kicker">Your degree, at a glance</p>
      <h3>${left === 0 ? 'Credit requirement complete.' : left + ' credits to graduation.'}</h3>
      <p class="hero-sub">${hasRecord
        ? 'You are ' + pct + '% through your degree. One clear next step at a time — Compass keeps the arithmetic.'
        : 'Add your UCAM results or try the sample workspace, and Compass will map your path to graduation.'}</p>
      <div class="hero-row">
        <div class="hero-ring" role="img" aria-label="Degree completion ${pct}%">
          <svg viewBox="0 0 118 118" aria-hidden="true">
            <circle class="ring-bg" cx="59" cy="59" r="52"/>
            <circle class="ring-fg" cx="59" cy="59" r="52" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}"/>
          </svg>
          <div class="hero-ring-txt"><b>${pct}%</b><span>${earned} of ${required} credits</span></div>
        </div>
        <div class="hero-chips">
          <span class="hero-chip">CGPA <b>${m.gradedCredits ? m.cgpa.toFixed(2) : '—'}</b></span>
          <span class="hero-chip">${graduationLabel}</span>
          ${hasRecord && left > 0 ? html`<span class="hero-chip">About <b>${Math.ceil(left/load)} terms</b> left at your pace</span>` : ''}
        </div>
      </div>
      <button class="hero-cta" data-ui-click="switchTab" data-ui-click-args='${JSON.stringify([hasRecord ? 'advising' : 'record'])}'>${hasRecord ? 'Plan next term →' : 'Add my results →'}</button>
    </section>
    <nav class="quick-actions" aria-label="Quick actions">
      ${quickTile('record', 'fa-file-import', 'tile-orange', 'UCAM import', 'Bring in your results')}
      ${quickTile('advising', 'fa-calendar-plus', 'tile-green', 'Plan term', 'Prerequisites checked')}
      ${quickTile('fees', 'fa-chart-column', 'tile-blue', 'Fees', 'Waiver included')}
      ${quickTile('tools', 'fa-pen-nib', 'tile-rose', 'Cover page', 'Assignment-ready A4')}
    </nav>
    <div class="home-grid">
      <article class="ui-card degree">
        <div class="spread"><h3>Degree progress</h3>
          <button class="ui-badge" data-status="${status}" data-ui-click="switchTab" data-ui-click-args='["graduation"]' aria-label="Graduation status · ${graduationLabel}">${graduationLabel}</button>
        </div>
        <div class="degree-body">
          ${progressRing(pct, `${earned} completed ÷ ${required} required × 100, rounded and capped at 100%. ${earnedFormula}`)}
          <div><div class="earned">${metric('Remaining credits',left,`${required} required minus ${earned} completed, with a minimum of zero.`)}</div>
          <p>${left === 0 ? 'Credit requirement met' : 'Credits still needed'}</p>
          <p class="credits-total">${metric('Completed credits',earned,earnedFormula)} of ${metric('Required credits',required,'Degree requirement from your selected curriculum or manual credit override.')} completed</p></div>
        </div>
        <div class="spread pace"><span>${earned || m.gradedCredits ? m.paceStatus : 'Add courses to track your pace'}</span>
        ${hasRecord && left > 0 ? html`<span>About ${metric('Estimated terms', Math.ceil(left/load), `${left} credits left ÷ ${load} credits per term, rounded up. Course availability can change this estimate.`)} terms left</span>` : ''}
        </div>
      </article>
      <article class="grade">
        <div class="spread"><h3>Current CGPA</h3><button class="ui-button" data-ui-click="switchTab" data-ui-click-args='["cgpa"]'>Simulate ↗</button></div>
        <div class="cgpa-reading">
          <div class="gpa">${metric('Current CGPA',m.gradedCredits ? m.cgpa.toFixed(2) : '—',gradeFormula(m))}</div>
          ${m.gradedCredits ? html`<span class="cgpa-scale">out of 4.00</span>` : ''}
        </div>
        ${sparkline(trend, m.gradedCredits > 0, gradeFormula)}
      </article>
      <section class="actions"><h3>Next best actions</h3>${nextActions(m,state)}</section>
      <nav class="links" aria-label="Quick access"><h3>Quick access</h3><div>${links}</div></nav>
    </div>
    ${termBars(trend)}`;
  document.getElementById('term-history').innerHTML = trend.length ? html`
    <table class="ui-table" role="table"><caption>Cumulative results by term</caption>
      <thead role="rowgroup"><tr role="row"><th role="columnheader">Term</th><th role="columnheader">Graded credits</th><th role="columnheader">CGPA</th></tr></thead>
      <tbody role="rowgroup">${joinHtml(trend.map(row => html`<tr role="row"><th role="rowheader" scope="row">${row.term}</th>
        <td role="cell" data-label="Graded credits">${metric('Graded credits',row.gradedCredits,'Credits counted through this term under the selected repeat policy.')}</td>
        <td role="cell" data-label="CGPA">${metric('CGPA',row.cgpa.toFixed(2),gradeFormula(row))}</td></tr>`))}</tbody>
    </table>` : '';
}
