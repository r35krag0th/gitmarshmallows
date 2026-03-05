const STATUS_API = "https://www.githubstatus.com/api/v2/summary.json";
const ALARM_NAME = "github-status-poll";
const DEFAULT_INTERVAL_MINUTES = 1;

const BADGE_COLORS = {
  none: "#2da44e",
  minor: "#d4a72c",
  major: "#e16f24",
  critical: "#cf222e",
};

async function fetchStatus() {
  try {
    const response = await fetch(STATUS_API);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    const status = {
      indicator: data.status.indicator,
      description: data.status.description,
      components: data.components
        .filter((c) => c.name !== "Visit www.githubstatus.com for more information")
        .map((c) => ({
          name: c.name,
          status: c.status,
          description: c.description,
        })),
      updatedAt: data.page.updated_at,
      fetchedAt: new Date().toISOString(),
    };

    await chrome.storage.local.set({ githubStatus: status });
    updateBadge(status.indicator);
  } catch (err) {
    console.error("GitHub Status fetch failed:", err);
  }
}

function updateBadge(indicator) {
  const color = BADGE_COLORS[indicator] || BADGE_COLORS.none;
  chrome.action.setBadgeBackgroundColor({ color });

  if (indicator === "none") {
    chrome.action.setBadgeText({ text: "" });
  } else {
    const labels = { minor: "!", major: "!!", critical: "!!!" };
    chrome.action.setBadgeText({ text: labels[indicator] || "" });
  }
}

async function setupAlarm() {
  const { options } = await chrome.storage.local.get("options");
  const intervalMinutes = options?.pollingInterval
    ? options.pollingInterval / 60
    : DEFAULT_INTERVAL_MINUTES;

  await chrome.alarms.clear(ALARM_NAME);
  chrome.alarms.create(ALARM_NAME, {
    delayInMinutes: 0,
    periodInMinutes: Math.max(0.5, intervalMinutes),
  });
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    fetchStatus();
  }
});

chrome.runtime.onInstalled.addListener(() => {
  fetchStatus();
  setupAlarm();
});

chrome.runtime.onStartup.addListener(() => {
  fetchStatus();
  setupAlarm();
});

// Re-setup alarm if polling interval changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.options) {
    setupAlarm();
  }
});
