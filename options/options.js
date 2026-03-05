const intervalSlider = document.getElementById("polling-interval");
const intervalLabel = document.getElementById("interval-label");
const disableAnimation = document.getElementById("disable-animation");
const savedMsg = document.getElementById("saved-msg");

function formatInterval(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const min = seconds / 60;
  return min === 1 ? "1 min" : `${min} min`;
}

function showSaved() {
  savedMsg.classList.add("visible");
  setTimeout(() => savedMsg.classList.remove("visible"), 1500);
}

function save() {
  const options = {
    pollingInterval: parseInt(intervalSlider.value, 10),
    disableAnimation: disableAnimation.checked,
  };
  chrome.storage.local.set({ options }, showSaved);
}

// Load saved options
chrome.storage.local.get("options", ({ options }) => {
  if (options) {
    intervalSlider.value = options.pollingInterval || 60;
    disableAnimation.checked = options.disableAnimation || false;
  }
  intervalLabel.textContent = formatInterval(parseInt(intervalSlider.value, 10));
});

intervalSlider.addEventListener("input", () => {
  intervalLabel.textContent = formatInterval(parseInt(intervalSlider.value, 10));
});

intervalSlider.addEventListener("change", save);
disableAnimation.addEventListener("change", save);
