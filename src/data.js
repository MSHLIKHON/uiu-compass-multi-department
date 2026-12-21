// Validate the catalog and load pure modules before starting UI adapters.
const loaderScriptUrl = document.currentScript.src;

Promise.all([
  fetch(new URL('./data.json?v=2.5.0', loaderScriptUrl)),
  fetch(new URL('./exam-routines.json?v=6.0.4', loaderScriptUrl))
])
  .then(async ([dataResponse, routineResponse]) => {
    if (!dataResponse.ok) throw new Error(`Academic data request failed (${dataResponse.status}).`);
    if (!routineResponse.ok) throw new Error(`Exam routine data request failed (${routineResponse.status}).`);
    return Promise.all([dataResponse.json(), routineResponse.json()]);
  })
  .then(async ([data, routines]) => {
    const coreFlows = await import('./core-flows.js');
    const home = await import('./home.js?v=6.0.4');
    const firstRun = await import('./first-run.js');
    const cohorts = await import('./lib/cohorts.js');
    const academic = await import('./lib/academic.js');
    const calculator = await import('./lib/calculator.js?v=6.0.4');
    const finance = await import('./lib/finance.js');
    const state = await import('./lib/state.js');
    const planner = await import('./lib/planner.js');
    const ucam = await import('./lib/ucam.js');
    const markup = await import('./lib/html.js');
    const events = await import('./lib/events.js');
    const calendar = await import('./lib/calendar.js?v=6.0.4');
    const pdfLogic = await import('./lib/pdf-logic.js?v=6.0.4');
    const { validateDatasets } = await import('./lib/schema.js');
    validateDatasets(data, routines);
    window.UIU_LOGIC = { ...cohorts, ...coreFlows, ...home, ...firstRun, ...academic, ...calculator, ...finance, ...state, ...planner, ...ucam, ...markup, ...events, calendar, pdfLogic };
    window.UIU_COMPASS_DATA = data;
    window.UIU_COMPASS_EXAM_ROUTINES = routines;
    const app = document.createElement('script');
    app.src = new URL('./app.js?v=6.0.4', loaderScriptUrl).href;
    app.onerror = () => showDataError('The application script could not be loaded. Refresh the page and try again.');
    document.body.appendChild(app);
  })
  .catch((error) => {
    console.error('UIU Compass could not load its academic data:', error);
    showDataError('Academic data could not be loaded. Run the project from a local web server and refresh.');
  });

function showDataError(message) {
  const main = document.createElement('main');
  const title = document.createElement('h1');
  title.textContent = 'UIU Compass could not start';
  const detail = document.createElement('p');
  detail.textContent = message;
  main.append(title, detail);
  document.body.replaceChildren(main);
}
