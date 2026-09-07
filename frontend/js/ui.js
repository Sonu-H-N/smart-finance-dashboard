// ui.js — toasts, confirm dialogs, and formatting helpers shared across pages.

export function ensureToastRegion() {
  let region = document.getElementById("toast-region");
  if (!region) {
    region = document.createElement("div");
    region.id = "toast-region";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }
  return region;
}

export function toast(message, type = "info", duration = 4000) {
  const region = ensureToastRegion();
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  region.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity 0.2s ease";
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 200);
  }, duration);
}

/**
 * Promise-based confirm dialog for destructive actions.
 * Usage: if (await confirmDialog({ title, message, confirmLabel })) { ... }
 */
export function confirmDialog({ title = "Are you sure?", message = "", confirmLabel = "Confirm", danger = true } = {}) {
  return new Promise(resolve => {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-title">
        <h3 id="modal-title">${title}</h3>
        <p>${message}</p>
        <div class="modal-actions">
          <button class="btn" data-action="cancel">Cancel</button>
          <button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-action="confirm">${confirmLabel}</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const cleanup = (result) => {
      backdrop.remove();
      document.removeEventListener("keydown", onKey);
      resolve(result);
    };
    const onKey = (e) => {
      if (e.key === "Escape") cleanup(false);
    };
    document.addEventListener("keydown", onKey);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) cleanup(false);
      const action = e.target.dataset?.action;
      if (action === "confirm") cleanup(true);
      if (action === "cancel") cleanup(false);
    });

    backdrop.querySelector('[data-action="confirm"]').focus();
  });
}

export function formatCurrency(amount) {
  const n = Number(amount) || 0;
  const sign = n < 0 ? "-" : "";
  return `${sign}₹${Math.abs(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function formatDate(isoDate) {
  if (!isoDate) return "";
  const d = new Date(isoDate.length <= 10 ? `${isoDate}T00:00:00` : isoDate);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

export const CATEGORY_ICONS = {
  Food: "🍔",
  Travel: "🚗",
  Bills: "💡",
  Shopping: "🛍️",
  Salary: "💼",
  Health: "🩺",
  Other: "📦",
};

export function categoryIcon(category) {
  return CATEGORY_ICONS[category] || "🏷️";
}

/** Applies field-level error messages returned by the API's validation details. */
export function applyFieldErrors(formEl, details = []) {
  formEl.querySelectorAll(".error-text").forEach(el => (el.textContent = ""));
  formEl.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
  details.forEach(({ field, message }) => {
    const input = formEl.querySelector(`[name="${field}"]`);
    if (input) input.setAttribute("aria-invalid", "true");
    const errorEl = formEl.querySelector(`[data-error-for="${field}"]`);
    if (errorEl) errorEl.textContent = message;
  });
}

export function initTheme(toggleBtnId = "themeToggle") {
  const btn = document.getElementById(toggleBtnId);
  const apply = (light) => {
    document.body.classList.toggle("light", light);
    if (btn) btn.textContent = light ? "☀️" : "🌙";
    if (btn) btn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  };
  apply(localStorage.getItem("sf_theme") === "light");
  btn?.addEventListener("click", () => {
    const light = !document.body.classList.contains("light");
    apply(light);
    localStorage.setItem("sf_theme", light ? "light" : "dark");
    document.dispatchEvent(new CustomEvent("themechange", { detail: { light } }));
  });
}
