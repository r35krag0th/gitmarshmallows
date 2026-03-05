const STATUS_LABELS = {
  operational: "Operational",
  degraded_performance: "Degraded",
  partial_outage: "Partial Outage",
  major_outage: "Major Outage",
};

function formatTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function createComponentEl(component) {
  const row = document.createElement("div");
  row.className = "component";

  const name = document.createElement("span");
  name.className = "component-name";
  name.textContent = component.name;

  const status = document.createElement("span");
  status.className = `component-status ${component.status}`;
  status.textContent = STATUS_LABELS[component.status] || component.status;

  row.appendChild(name);
  row.appendChild(status);
  return row;
}

function render(status) {
  const banner = document.getElementById("status-banner");
  const indicator = document.getElementById("status-indicator");
  const text = document.getElementById("status-text");
  const componentsEl = document.getElementById("components");
  const lastUpdated = document.getElementById("last-updated");

  if (!status) {
    text.textContent = "No status data yet";
    return;
  }

  // Banner
  banner.className = `status-banner status-${status.indicator}`;
  indicator.className = `indicator indicator-${status.indicator}`;
  text.textContent = status.description;

  // Components — show affected ones if any, otherwise show all
  const affected = status.components.filter(
    (c) => c.status !== "operational"
  );
  const components = affected.length > 0 ? affected : status.components;

  componentsEl.replaceChildren(...components.map(createComponentEl));

  // Timestamp
  lastUpdated.textContent = `Updated ${formatTime(status.fetchedAt)}`;
}

chrome.storage.local.get("githubStatus", ({ githubStatus }) => {
  render(githubStatus);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.githubStatus) {
    render(changes.githubStatus.newValue);
  }
});
