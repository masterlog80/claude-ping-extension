const DEFAULT_INTERVAL_MINUTES = 305;
const ALARM_NAME = "claude-ping";
const PING_MESSAGE = "Continue";

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["enabled", "intervalMinutes", "targetUrl", "lastPing"], (data) => {
    const enabled = Boolean(data.enabled);
    const interval = Number(data.intervalMinutes) || DEFAULT_INTERVAL_MINUTES;
    const targetUrl = (data.targetUrl || "").trim();

    if (enabled && targetUrl) {
      startAlarm(interval);
    }
    chrome.storage.local.set({
      enabled: enabled && Boolean(targetUrl),
      intervalMinutes: interval,
      targetUrl,
      lastPing: data.lastPing || null,
      lastStatus: "installed"
    });
  });
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME) {
    await addLogEntry("Auto ping triggered");
    performPing();
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || !msg.type) {
    return false;
  }
  if (msg.type === "start") {
    const interval = Number(msg.intervalMinutes) || DEFAULT_INTERVAL_MINUTES;
    const targetUrl = (msg.targetUrl || "").trim();
    if (!targetUrl) {
      sendResponse({ ok: false, error: "No target URL set" });
      return true;
    }
    chrome.storage.local.set({ enabled: true, intervalMinutes: interval, targetUrl }, () => {
      startAlarm(interval);
      sendResponse({ ok: true });
    });
    return true;
  } else if (msg.type === "stop") {
    chrome.storage.local.set({ enabled: false }, () => {
      stopAlarm();
      sendResponse({ ok: true });
    });
    return true;
  } else if (msg.type === "ping-now") {
    handlePingNow(msg.targetUrl).then((res) => sendResponse(res));
    return true;
  } else if (msg.type === "reset-chat") {
    chrome.storage.local.remove(["pingChatId", "targetUrl"], () => sendResponse({ ok: true }));
    return true;
  }
  return false;
});

async function handlePingNow(overrideUrl) {
  const data = await chrome.storage.local.get(["enabled", "intervalMinutes", "targetUrl"]);
  const targetUrl = (overrideUrl || data.targetUrl || "").trim();

  if (overrideUrl) {
    await chrome.storage.local.set({ targetUrl });
  }
  if (data.enabled) {
    startAlarm(Number(data.intervalMinutes) || DEFAULT_INTERVAL_MINUTES);
  }
  if (!targetUrl) {
    const error = "No target URL set";
    await chrome.storage.local.set({ lastStatus: "error: " + error });
    await addLogEntry("Error: " + error);
    return { ok: false, error };
  }
  return await performPing();
}

function startAlarm(intervalMinutes) {
  chrome.alarms.create(ALARM_NAME, {
    delayInMinutes: intervalMinutes,
    periodInMinutes: intervalMinutes
  });
}

function stopAlarm() {
  chrome.alarms.clear(ALARM_NAME);
}

function extractChatId(url) {
  if (!url) return null;
  const match = url.match(/\/chat\/([a-f0-9-]+)/i);
  return match ? match[1] : null;
}

async function performPing() {
  const timestamp = new Date().toISOString();
  await chrome.storage.local.set({ lastStatus: "pinging..." });

  let tab;
  try {
    const data = await chrome.storage.local.get(["targetUrl"]);
    const targetUrl = (data.targetUrl || "").trim();
    if (!targetUrl) {
      throw new Error("No target URL set");
    }

    const targetChatId = extractChatId(targetUrl);
    const claudeTabs = await chrome.tabs.query({ url: "https://claude.ai/*" });
    tab = claudeTabs.find((t) => {
      if (!t.url) return false;
      if (targetChatId) return t.url.indexOf(targetChatId) !== -1;
      return t.url.indexOf(targetUrl) === 0;
    });

    if (!tab) {
      tab = await chrome.tabs.create({
        url: targetUrl,
        active: false
      });
      await waitForTabLoad(tab.id, 30000);
      await sleep(5000);
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: injectPing,
      args: [PING_MESSAGE]
    });

    await sleep(3000);

    const status = results && results[0] && results[0].result ? String(results[0].result) : "success";
    await addLogEntry("Ping result: " + status);
    await chrome.storage.local.set({
      lastPing: timestamp,
      lastStatus: status
    });
    return { ok: true, status };
  } catch (err) {
    const message = err && err.message ? err.message : String(err);
    await chrome.storage.local.set({
      lastPing: timestamp,
      lastStatus: "error: " + message
    });
    await addLogEntry("Error: " + message);
    return { ok: false, error: message };
  }
}

function injectPing(message) {
  return new Promise((resolve, reject) => {
    try {
      const editor =
        document.querySelector('div[contenteditable="true"].ProseMirror') ||
        document.querySelector('[contenteditable="true"]') ||
        document.querySelector("fieldset .relative [contenteditable]");

      if (!editor) {
        reject(new Error("Could not find input field"));
        return;
      }

      editor.focus();
      document.execCommand("selectAll", false, null);
      document.execCommand("delete", false, null);
      document.execCommand("insertText", false, message);

      setTimeout(() => {
        const sendButton =
          document.querySelector('button[data-testid="send-button"]') ||
          Array.from(document.querySelectorAll("button")).find((btn) => {
            const label = (btn.getAttribute("aria-label") || "").toLowerCase();
            return label.includes("send message") || label === "send";
          });

        if (sendButton && !sendButton.disabled && sendButton.getAttribute("aria-disabled") !== "true") {
          sendButton.click();
          resolve("sent-via-button");
          return;
        }

        const enterOpts = {
          key: "Enter",
          code: "Enter",
          keyCode: 13,
          which: 13,
          bubbles: true,
          cancelable: true
        };
        editor.dispatchEvent(new KeyboardEvent("keydown", enterOpts));
        editor.dispatchEvent(new KeyboardEvent("keypress", enterOpts));
        editor.dispatchEvent(new KeyboardEvent("keyup", enterOpts));
        resolve("sent-via-enter");
      }, 600);
    } catch (e) {
      reject(e);
    }
  });
}

async function addLogEntry(message) {
  const data = await chrome.storage.local.get(["log"]);
  const log = Array.isArray(data.log) ? data.log : [];
  log.unshift({ time: new Date().toISOString(), message });
  if (log.length > 20) log.length = 20;
  await chrome.storage.local.set({ log });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function waitForTabLoad(tabId, timeout) {
  const limit = timeout || 30000;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      reject(new Error("Tab load timeout"));
    }, limit);

    function listener(id, info) {
      if (id === tabId && info.status === "complete") {
        clearTimeout(timer);
        chrome.tabs.onUpdated.removeListener(listener);
        resolve();
      }
    }
    chrome.tabs.onUpdated.addListener(listener);
  });
}
