# GitMarshmallows

Grab your marshmallows — the octocat's on fire.

A browser extension that colors the GitHub logo based on real-time system status from [githubstatus.com](https://www.githubstatus.com). Minor incidents turn the octocat amber, major outages make it orange, and critical outages set it ablaze with a CSS fire animation.

Because you shouldn't have to wonder why `git push` is hanging.

## What It Looks Like

| Status                  | Logo Effect                         |
| ----------------------- | ----------------------------------- |
| All Systems Operational | Default logo (no change)            |
| Minor Incident          | Amber octocat with yellow glow      |
| Major Outage            | Orange octocat with orange glow     |
| Critical Outage         | Red octocat with animated fire glow |

Hover over the logo for a tooltip showing the current status description.

## Features

- Polls the GitHub Status API at a configurable interval (default: 60s)
- Colors the GitHub logo via direct SVG fill override — works in both light and dark themes
- Fire animation for critical outages (can be disabled for accessibility)
- Popup showing overall status + affected components
- Extension badge indicator for at-a-glance status without visiting GitHub
- Handles GitHub's SPA navigation (Turbo/pjax) via MutationObserver

## Install

### Chrome

1. Clone or download this repo
2. Go to `chrome://extensions`
3. Enable **Developer mode**
4. Click **Load unpacked** and select the `gitmarshmallows/` directory

### Firefox

1. Clone or download this repo
2. Go to `about:debugging#/runtime/this-firefox`
3. Click **Load Temporary Add-on**
4. Select `manifest.json` from the `gitmarshmallows/` directory

## Settings

Click the extension icon → right-click → **Options** (or **Manage Extension** → **Preferences** in Firefox):

- **Polling interval** — how often to check githubstatus.com (30s to 10 min)
- **Disable fire animation** — uses a static red glow instead of the flickering animation

## How It Works

```
Background Worker ──polls──▶ githubstatus.com/api/v2/summary.json
       │
       ▼
chrome.storage.local ──onChange──▶ Content Script (colors logo)
       │                          Popup (shows status)
       ▼
Extension Badge (! / !! / !!!)
```

- **Background service worker** uses `chrome.alarms` for reliable polling in Manifest V3
- **Content script** finds the GitHub logo SVG and applies CSS classes for coloring + glow effects
- **MutationObserver** re-applies styling after GitHub's SPA navigation swaps the DOM

## Testing Without an Outage

To test different status states, temporarily modify `background.js` — change the `fetchStatus` function to mock the indicator:

```js
// Add this after the fetch, before writing to storage:
status.indicator = "critical"; // or "major", "minor", "none"
status.description = "Testing GitMarshmallows";
```

Reload the extension and refresh GitHub.

## Permissions

| Permission                     | Why                                                        |
| ------------------------------ | ---------------------------------------------------------- |
| `alarms`                       | Periodic polling (service workers can't use `setInterval`) |
| `storage`                      | Cache status data + user settings                          |
| `host: githubstatus.com`       | Fetch the status API                                       |
| Content script on `github.com` | Color the logo                                             |

## License

MIT
