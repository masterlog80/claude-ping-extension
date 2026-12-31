# Privacy Policy for Claude Limit Resetter

**Effective Date:** December 31, 2026  
**Last Updated:** January 1, 2027

## Overview

Claude Limit Resetter is a client-side browser extension that sends a scheduled `"Continue"` message to a user-configured `https://claude.ai/` chat URL to help keep your rate limit window anchored on a predictable schedule.

We do not collect, sell, rent, lease, or transmit your personal information, browsing history, or extension data to developer-controlled servers.

## Data We Access and Store

All data used by the extension is stored locally on your device via `chrome.storage.local` and is not synced or uploaded by the extension:

* **Target Chat URL:** The `https://claude.ai/chat/...` URL you configure.
* **Interval Setting:** Your configured ping interval in minutes (default: `305`).
* **Extension State:** Enabled/disabled status, last ping timestamp, and last ping result/status.
* **Activity Log:** Up to 20 recent local ping events and error messages shown in the popup.

### Data Retention and Deletion

Data remains in local storage until you clear it or uninstall the extension. Removing the extension from your browser deletes its local extension storage.

## Permissions and Limited Use

Each permission is used strictly for the extension's stated functionality:

* **`alarms`**: Schedules recurring background pings at your chosen interval.
* **`scripting`**: Injects the script into your configured `https://claude.ai/` tab to submit the `"Continue"` message.
* **`tabs`**: Checks whether your configured `claude.ai` tab is open, opens it if needed, reads the active tab URL only when you explicitly click **Use Current Tab**, and waits for page load completion.
* **`storage`**: Reads and writes settings, state, and the local Activity Log in `chrome.storage.local`.
* **Host permission (`https://claude.ai/*`)**: Restricts script execution and tab interaction to `claude.ai`.

We do not use user data for advertising, profiling, creditworthiness checks, or purposes unrelated to the extension's single purpose.

## Third-Party Services and Remote Code

* **No analytics or remote code:** No telemetry, tracking pixels, or remotely hosted code are used; all extension code is bundled in the package.
* **Claude.ai:** Pings execute inside your existing `claude.ai` session and are governed by Anthropic's [Privacy Policy](https://www.anthropic.com/privacy) and Terms of Service.

## Policy Updates

Material changes to data handling will be reflected in this document with an updated **Last Updated** date.

## Contact

For privacy questions or requests, contact **Lorenzo Salvetti** at `REPLACE_WITH_SUPPORT_EMAIL` or open an issue at `https://github.com/masterlog80/claude-ping-extension/issues`.
