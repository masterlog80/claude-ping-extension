# Privacy Policy for Claude Limit Resetter

**Effective Date:** December 31, 2026

## Overview

Claude Limit Resetter is a 100% client-side Chrome extension that automatically sends a scheduled `"Continue"` message to a user-configured `https://claude.ai/` chat URL to help keep your rate limit window anchored on a predictable schedule.

Your privacy is important. This extension **does not collect, store on external servers, transmit, or sell any personal data or user information.**

## Data Collection & Storage

All data used by Claude Limit Resetter is stored **exclusively locally** on your device using Chrome's built-in `chrome.storage.local` API:

* **Target Chat URL:** The `https://claude.ai/chat/...` URL you choose to ping.
* **Interval Setting:** Your configured ping interval in minutes (default: `305`).
* **Extension State:** Whether the extension is enabled or disabled, the last ping timestamp, and the last ping status.
* **Activity Log:** A local history of up to 20 recent ping events and errors displayed inside the extension popup.

None of this data ever leaves your browser. You can inspect, clear, or delete it at any time by removing the extension or clearing its local storage in Chrome.

## Permissions Used

To perform its single purpose, the extension requests the following Chrome permissions:

* **`alarms`**: Schedules recurring background pings at your configured interval.
* **`scripting`**: Injects the message-sending script into your configured `https://claude.ai/` chat tab to enter and submit the `"Continue"` ping message.
* **`tabs`**: Checks whether your configured `claude.ai` chat tab is already open, opens it in the background if not, reads the active tab URL when you click **Use Current Tab**, and waits for the tab to finish loading before sending the ping.
* **`storage`**: Saves your settings, state, and local Activity Log inside `chrome.storage.local`.
* **Host permission (`https://claude.ai/*`)**: Allows the extension to interact only with `claude.ai` tabs.

## Third-Party Services & Remote Code

* **No external servers or analytics:** This extension does not communicate with any developer-controlled servers, analytics platforms, or tracking services.
* **No remote code:** All code is bundled directly inside the extension package.
* **Claude.ai:** The extension operates directly inside your existing, authenticated `claude.ai` browser session. Any messages sent through the extension are subject to Anthropic's [Privacy Policy](https://www.anthropic.com/privacy) and Terms of Service.

## Changes to This Policy

If the extension's behavior or data practices change in a future update, this `PRIVACY.md` file will be updated accordingly.

## Contact

If you have any questions or concerns about this Privacy Policy, please open an issue in the extension's GitHub repository.
