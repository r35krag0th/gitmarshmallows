const STATUS_CLASSES = [
  "gh-status-minor",
  "gh-status-major",
  "gh-status-critical",
  "gh-status-critical-no-animation",
  "gh-status-tooltip",
];

// Try multiple selectors — GitHub changes markup periodically
const LOGO_SELECTORS = [
  ".AppHeader-logo",
  ".AppHeader-logo svg",
  "a.header-logo-invertocat",
  '[aria-label="Homepage"] svg',
  '[aria-label="Homepage"]',
  ".octicon-mark-github",
  // Dashboard logo link
  'a[href="/"] svg.octicon-mark-github',
  'a[data-hotkey="g d"] svg',
].join(", ");

function findLogo() {
  // Find the best target — prefer the anchor/container that wraps the SVG
  const candidates = document.querySelectorAll(LOGO_SELECTORS);
  for (const el of candidates) {
    // Prefer an element that contains or is an SVG
    if (el.tagName === "svg" || el.querySelector("svg")) {
      return el;
    }
  }
  // Fallback: return first match
  return candidates[0] || null;
}

function clearStatus(el) {
  STATUS_CLASSES.forEach((cls) => el.classList.remove(cls));
  el.removeAttribute("data-gh-status");
}

function applyStatus(el, indicator, description, disableAnimation) {
  clearStatus(el);

  if (indicator === "none") return;

  if (indicator === "critical") {
    el.classList.add(
      disableAnimation
        ? "gh-status-critical-no-animation"
        : "gh-status-critical"
    );
  } else if (indicator === "major") {
    el.classList.add("gh-status-major");
  } else if (indicator === "minor") {
    el.classList.add("gh-status-minor");
  }

  el.classList.add("gh-status-tooltip");
  el.setAttribute("data-gh-status", description || `GitHub: ${indicator}`);
}

async function updateLogo() {
  const logo = findLogo();
  if (!logo) return;

  const data = await chrome.storage.local.get(["githubStatus", "options"]);
  const status = data.githubStatus;
  const options = data.options;

  if (!status) return;

  applyStatus(
    logo,
    status.indicator,
    status.description,
    options?.disableAnimation ?? false
  );
}

// Initial apply
updateLogo();

// React to storage changes (new status from background worker)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.githubStatus || changes.options)) {
    updateLogo();
  }
});

// MutationObserver for SPA navigation (GitHub uses Turbo/pjax)
let debounceTimer = null;
const observer = new MutationObserver(() => {
  // Debounce rapid mutations
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    const logo = findLogo();
    if (logo && !logo.classList.contains("gh-status-tooltip")) {
      updateLogo();
    }
  }, 200);
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
});
