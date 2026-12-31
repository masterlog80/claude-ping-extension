# Privacy Policy for Claude Limit Resetter

**Effective Date:** December 31, 2026  
**Last Updated:** January 1, 2027

## Overview

This privacy policy describes how Claude Limit Resetter ("the Extension", "we", "us") handles information when you use the extension. Claude Limit Resetter is designed to keep data local to your browser and does not operate developer-controlled servers or analytics pipelines.

## Information We Collect

### Locally Stored Data
The Extension stores the following information locally on your device using Chrome's storage API:

- **Target Chat URL:** The `https://claude.ai/chat/...` URL you configure for scheduled pings.
- **Interval Setting:** Your configured ping interval in minutes (default: `305`).
- **Extension State:** Enabled/disabled status, last ping timestamp, and last ping status or error summary.
- **Activity Log:** Up to 20 recent local ping events and error messages displayed in the extension popup.

### Temporary Session Data
- In-memory scheduling and tab-wait state used while a ping runs (not persisted to external servers).

### Data We Do NOT Collect
- **No Personal Information:** We do not collect names, emails, account credentials, or personally identifiable information.
- **No Browsing History:** We do not track or record your general browsing history.
- **No Usage Analytics:** We do not collect telemetry, funnels, or behavioral analytics.
- **No Third-Party Tracking:** We do not embed advertising SDKs or cross-site trackers.
- **No Remote Storage:** The Extension does not upload your settings or logs to developer servers.

## How We Use Information

Information stored locally is used solely to:

1. **Execute Scheduled Pings:** Open or target your configured `https://claude.ai/` chat tab at the requested interval.
2. **Preserve Preferences:** Keep your interval, target URL, and enabled state across browser restarts.
3. **Surface Diagnostics:** Show recent ping results and errors inside the popup's Activity Log.

## Data Storage and Security

- **Local Storage Only:** Data is persisted in `chrome.storage.local` within your Chrome profile and is isolated from other websites and extensions.
- **No Developer Backend:** Network activity initiated by the Extension targets only your configured `claude.ai` session.
- **Security Boundaries:** Local storage is protected by your operating system user account and browser profile rather than custom extension-level encryption.

## Data Sharing and Disclosure

We do not sell, rent, lease, trade, or transfer user data to third parties for advertising, marketing, creditworthiness assessments, or any purpose unrelated to the Extension's single purpose.

## Your Privacy Rights and Retention

- **Access and Control:** View or update your target URL, interval, and enabled state in the Extension UI.
- **Data Retention:** Settings and the Activity Log remain in `chrome.storage.local` until you clear extension storage or remove the Extension.
- **Data Deletion:** Uninstalling the Extension removes its local `chrome.storage.local` data.

## Permissions Explanation

Each permission is requested strictly for core functionality:

- **`alarms`**: Schedules recurring background pings at your configured interval.
- **`scripting`**: Injects the message-submission script into your configured `https://claude.ai/` tab to send `"Continue"`.
- **`tabs`**: Checks whether your configured `claude.ai` tab is already open, opens it if needed, reads the active tab URL only when you explicitly trigger **Use Current Tab**, and waits for page load completion.
- **`storage`**: Reads and writes configuration, state, and the local Activity Log in `chrome.storage.local`.
- **Host permission (`https://claude.ai/*`)**: Scopes script injection and tab checks to `claude.ai`.

## Third-Party Services and Remote Code

- **No Remote Code:** All extension code is bundled in the package; no remote scripts are fetched or executed.
- **Claude.ai:** Pings run inside your existing authenticated `claude.ai` session and are subject to Anthropic's [Privacy Policy](https://www.anthropic.com/privacy) and Terms of Service.

## Children's Privacy

This Extension is not directed to children under 13 and does not knowingly collect personal information from children.

## Changes to This Policy

Updates to data handling or store requirements will revise the **Last Updated** date above and be reflected in release notes where appropriate.

## International Users

This Extension can be used worldwide. Please note:

- All data processing occurs locally on your device.
- No data is transferred internationally by the Extension.
- Your local privacy laws apply to your use of the Extension.

## Technical Implementation

### Chrome Storage API
- Uses Chrome's `chrome.storage.local` API, which is stored in your browser profile and isolated from websites and other extensions.
- Stored data is not encrypted by the Extension; it is protected by your operating system account and browser profile.

### Network Communications
- The Extension only interacts with your configured `https://claude.ai/` chat tab to submit the scheduled `"Continue"` message.
- No other network requests are made; there is no analytics, telemetry, or developer-operated server.

## Compliance

This Extension is designed to comply with:

- Chrome Web Store privacy requirements
- General data protection principles
- Minimal data collection best practices

## Open Source Transparency

This Extension's source code is available for review on GitHub (`https://github.com/masterlog80/claude-ping-extension`), allowing you to:

- Verify our privacy practices
- Understand exactly what data is used and how
- Contribute to improvements and security

## Contact Information

- **Maintainer:** Lorenzo Salvetti
- **Support Email:** `REPLACE_WITH_SUPPORT_EMAIL`
- **Issue Tracker:** `https://github.com/masterlog80/claude-ping-extension/issues`

---

**Summary:** Claude Limit Resetter prioritizes your privacy by storing all data locally, collecting no personal information, and interacting only with your configured `claude.ai` chat tab. We do not track, analyze, or share any user data.
