export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
export function html(strings, ...values) {
  return strings.reduce((result, part, index) => result + part + (index < values.length ? escapeHtml(values[index]) : ''), '');
}
