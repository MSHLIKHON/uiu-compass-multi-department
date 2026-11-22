let installed = false;
export function installEvents(actions) {
  if (installed) return;
  installed = true;
  for (const type of ['click', 'input', 'change']) {
    document.addEventListener(type, event => {
      const element = event.target.closest(`[data-ui-${type}]`);
      if (!element || element.disabled) return;
      const name = element.getAttribute(`data-ui-${type}`);
      if (!Object.hasOwn(actions, name) || typeof actions[name] !== 'function') return;
      let args;
      try { args = JSON.parse(element.getAttribute(`data-ui-${type}-args`) || '[]'); }
      catch { return; }
      if (!Array.isArray(args) || args.length > 5) return;
      args = args.map(value => value === '$value' ? element.value : value === '$checked' ? element.checked : value === '$event' ? event : value);
      if (type === 'click' && element.tagName === 'BUTTON') event.preventDefault();
      actions[name](...args);
    });
  }
}
