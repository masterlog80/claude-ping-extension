// Claude Limit Resetter — Popup Script

const $ = (sel) => document.querySelector(sel);

const statusDot = $("#statusDot");
const statusLabel = $("#statusLabel");
const lastPingEl = $("#lastPing");
const lastResultEl = $("#lastResult");
const countdownSection = $("#countdownSection");
const countdownTime = $("#countdownTime");
const targetUrlInput = $("#targetUrlInput");
const useCurrentTabBtn = $("#useCurrentTabBtn");
const intervalInput = $("#intervalInput");
const btnStart = $("#btnStart");
const btnPingNow = $("#btnPingNow");
const logToggle = $("#logToggle");
const logEntries = $("#logEntries");

// ── Init ──────────────────────────────────────────────────────

loadState();

btnStart.addEventListener("click", toggleEnabled);
btnPingNow.addEventListener("click", pingNow);
useCurrentTabBtn.addEventListener("click", useCurrentTab);
targetUrlInput.addEventListener("input", () => {
  chrome.storage.local.set({ targetUrl: targetUrlInput.value.trim() });
});
logToggle.addEventListener("click", () => {
  logEntries.classList.toggle("open");
  logToggle.textContent = logEntries.classList.contains("open")
    ? "▾ Activity Log"
    : "▸ Activity Log";
});

// Poll state every second for countdown
setInterval(updateCountdown, 1000);

// Listen for storage changes to update UI immediately
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local") {
    loadState();
  }
});

// ── State ─────────────────────────────────────────────────────

function loadState() {
  chrome.storage.local.get(
    ["enabled", "intervalMinutes", "targetUrl", "lastPing", "lastStatus", "log"],
    (data) => {
      const enabled = data.enabled ?? false;
      const interval = data.intervalMinutes ?? 305;

      if (document.activeElement !== targetUrlInput) {
        targetUrlInput.value = data.targetUrl || "";
      }
      if (document.activeElement !== intervalInput) {
        intervalInput.value = interval;
      }
      updateStatusUI(enabled, data.lastStatus);
      updateLastPing(data.lastPing);
      updateLastResult(data.lastStatus);
      updateButtonUI(enabled);
      renderLog(data.log || []);

      if (enabled) {
        countdownSection.style.display = "block";
        startCountdown(data.lastPing, interval);
      } else {
        countdownSection.style.display = "none";
      }
    }
  );
}

function useCurrentTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (!tab || !tab.url || !tab.url.startsWith("https://claude.ai/")) {
      addLog("Open a claude.ai chat tab first");
      return;
    }
    targetUrlInput.value = tab.url;
    chrome.storage.local.set({ targetUrl: tab.url });
    addLog("Saved current chat URL");
  });
}

function toggleEnabled() {
  chrome.storage.local.get(["enabled"], (data) => {
    const wasEnabled = data.enabled ?? false;

    if (wasEnabled) {
      chrome.runtime.sendMessage({ type: "stop" }, () => {
        addLog("Disabled");
        loadState();
      });
    } else {
      const targetUrl = targetUrlInput.value.trim();
      if (!targetUrl || !targetUrl.startsWith("https://claude.ai/")) {
        addLog("Set a valid https://claude.ai/ URL first");
        return;
      }
      const interval = parseInt(intervalInput.value, 10) || 305;
      chrome.runtime.sendMessage(
        { type: "start", intervalMinutes: interval, targetUrl },
        () => {
          addLog(`Enabled — interval: ${interval}m`);
          loadState();
        }
      );
    }
  });
}

function pingNow() {
  const targetUrl = targetUrlInput.value.trim();
  if (!targetUrl || !targetUrl.startsWith("https://claude.ai/")) {
    addLog("Set a valid https://claude.ai/ URL first");
    return;
  }
  btnPingNow.textContent = "Pinging…";
  btnPingNow.disabled = true;
  chrome.runtime.sendMessage({ type: "ping-now", targetUrl }, (res) => {
    addLog(res && res.ok === false ? `Error: ${res.error}` : "Manual ping triggered");
    setTimeout(() => {
      btnPingNow.textContent = "Ping Now";
      btnPingNow.disabled = false;
      loadState();
    }, 1500);
  });
}

// ── UI Updates ────────────────────────────────────────────────

function updateStatusUI(enabled, lastStatus) {
  statusDot.className = "status-dot";
  if (!enabled) {
    statusDot.classList.add("dot-idle");
    statusLabel.textContent = "Disabled";
  } else if (lastStatus === "pinging...") {
    statusDot.classList.add("dot-active");
    statusLabel.textContent = "Pinging…";
  } else if (lastStatus?.startsWith("error")) {
    statusDot.classList.add("dot-inactive");
    statusLabel.textContent = "Error";
  } else {
    statusDot.classList.add("dot-active");
    statusLabel.textContent = "Active";
  }
}

function updateLastPing(timestamp) {
  if (!timestamp) {
    lastPingEl.textContent = "—";
    return;
  }
  const d = new Date(timestamp);
  lastPingEl.textContent = d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function updateLastResult(status) {
  if (!status || status === "installed") {
    lastResultEl.textContent = "—";
    lastResultEl.style.color = "var(--text-dim)";
  } else if (status === "pinging...") {
    lastResultEl.textContent = "⟳ Sending…";
    lastResultEl.style.color = "var(--accent)";
  } else if (status.startsWith("error")) {
    lastResultEl.textContent = status.replace("error: ", "✗ ");
    lastResultEl.style.color = "var(--red)";
  } else {
    lastResultEl.textContent = "✓ Sent";
    lastResultEl.style.color = "var(--green)";
  }
}

function updateButtonUI(enabled) {
  if (enabled) {
    btnStart.textContent = "Disable";
    btnStart.className = "btn btn-danger";
    intervalInput.disabled = true;
  } else {
    btnStart.textContent = "Enable";
    btnStart.className = "btn btn-primary";
    intervalInput.disabled = false;
  }
}

// ── Countdown ─────────────────────────────────────────────────

function startCountdown(lastPing, intervalMinutes) {
  updateCountdown();
}

function updateCountdown() {
  chrome.storage.local.get(["enabled"], (data) => {
    if (!data.enabled) {
      countdownSection.style.display = "none";
      return;
    }
    countdownSection.style.display = "block";

    chrome.alarms.get("claude-ping", (alarm) => {
      if (!alarm) {
        countdownTime.textContent = "--:--:--";
        return;
      }

      const remaining = Math.max(0, alarm.scheduledTime - Date.now());

      const h = Math.floor(remaining / 3600000);
      const m = Math.floor((remaining % 3600000) / 60000);
      const s = Math.floor((remaining % 60000) / 1000);

      countdownTime.textContent =
        String(h).padStart(2, "0") +
        ":" +
        String(m).padStart(2, "0") +
        ":" +
        String(s).padStart(2, "0");
    });
  });
}

// ── Activity Log ──────────────────────────────────────────────

function addLog(message) {
  chrome.storage.local.get(["log"], (data) => {
    const log = data.log || [];
    log.unshift({
      time: new Date().toISOString(),
      message,
    });
    chrome.storage.local.set({ log: log.slice(0, 20) }, () => {
      renderLog(log);
    });
  });
}

function renderLog(log) {
  logEntries.innerHTML = log
    .map((entry) => {
      const t = new Date(entry.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      return `<div class="log-entry">${t} — ${entry.message}</div>`;
    })
    .join("");
}
