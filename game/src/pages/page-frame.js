// One way to show a page and hear its buttons.
export function showPage(root, name, html, on = {}) {
  root.className = name; root.innerHTML = html; root.hidden = false;
  root.onclick = (e) => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) { const [what, arg] = b.dataset.do.split(':'); on[what]?.(arg, b); } };
  root.oninput = (e) => { const b = e.target.closest('[data-set]'); if (b) on.set?.(b.dataset.set, b.type === 'checkbox' ? b.checked : b.value); };
}
export const seal = (n) => `<span class="seal s${n}" title="${['not flown', 'bronze', 'silver', 'gold'][n]} seal">${n ? '★' : ''}</span>`;
