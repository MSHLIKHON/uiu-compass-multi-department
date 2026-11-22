export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
export function html(strings, ...values) {
  return new Markup(strings.reduce((result, part, index) => {
    let value = values[index];
    if (/(?:href|src)\s*=\s*["']$/i.test(part) && value != null) value = safeUrl(value);
    return result + part + (index < values.length ? render(value) : '');
  }, ''));
}
export function safeUrl(value) {
  const url = String(value).trim();
  if (/^(?:https?:\/\/|data:image\/(?:png|jpeg|gif|webp);base64,|blob:|\.\.?\/|\/[^/]|#)/i.test(url)) return url;
  return '';
}
class Markup {
  constructor(value) { this.value = value; Object.freeze(this); }
  toString() { return this.value; }
}
const render = value => value instanceof Markup ? value.toString() : escapeHtml(value);
// Only call for source-code literals. User-controlled text belongs in html slots.
export const trustedHtml = source => new Markup(source);
export const joinHtml = (items, separator = '') => new Markup(items.map(render).join(escapeHtml(separator)));
