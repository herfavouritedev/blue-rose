/**
 * Language count-up display and live "Days Together" counter.
 */

export function updateLanguageCounter(count, total) {
  const box = document.getElementById('lang-counter');
  const numEl = document.getElementById('lang-count-num');
  if (!box || !numEl) return;
  box.classList.add('is-visible');
  numEl.textContent = String(Math.min(total, Math.max(0, Math.round(count))));
}

export function startDaysTogetherCounter(isoStartDate) {
  const el = document.getElementById('days-together');
  if (!el) return () => {};

  const startMs = new Date(`${isoStartDate}T00:00:00`).getTime();

  function render() {
    const now = Date.now();
    const diffMs = Math.max(0, now - startMs);
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs % 86400000) / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    el.textContent = `${days.toLocaleString()} days, ${hours}h ${mins}m together since 19 March 2024`;
  }

  render();
  const id = setInterval(render, 30000);
  return () => clearInterval(id);
}
