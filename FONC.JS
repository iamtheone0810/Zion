/* ================= FIREBASE ================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onChildAdded,
  off,
  set,
  get,
  remove
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-database.js";

/* ================= CONFIG ================= */
const firebaseConfig = {
  apiKey: "AIzaSyCAmtfnW4THCLj9dDGx77Z-MZoEESwyqk8",
  authDomain: "wyrm-chat.firebaseapp.com",
  databaseURL: "https://wyrm-chat-default-rtdb.firebaseio.com",
  projectId: "wyrm-chat",
  storageBucket: "wyrm-chat.firebasestorage.app",
  messagingSenderId: "543614890114",
  appId: "1:543614890114:web:03400887e27a640c01849b"
};

/* ================= INIT FIREBASE ================= */
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const chatRef = ref(db, "zion-chat");
const authRef = ref(db, "zion-auth");
const codesRef = ref(db, "zion-codes");

/* ================= STATE ================= */
let currentDashboard = 'photoshop';
let username = null;
let revolutionCode = null;
let isAuthenticated = false;
let initialLoad = true;
let messageCount = 0;
let lastAutoSave = Date.now();

/* ================= VALID REVOLUTION CODES ================= */
// These are example codes - in production, generate dynamically
const validCodes = [
  'ZION2024',
  'WYRMSHIP',
  'SECURE01',
  'PRIVATEX',
  'ALPHA999'
];

/* ================= AUTHENTICATION ================= */
document.addEventListener("DOMContentLoaded", () => {
  const authForm = document.getElementById("auth-form");
  if (authForm) {
    authForm.addEventListener("submit", handleAuth);
  }
  
  // Check for existing session
  checkExistingSession();
});

function checkExistingSession() {
  const savedCode = localStorage.getItem("zion_revolution_code");
  const savedUser = localStorage.getItem("zion_username");
  
  if (savedCode && savedUser) {
    // Verify code is still valid
    verifyRevolutionCode(savedCode).then(valid => {
      if (valid) {
        revolutionCode = savedCode;
        username = savedUser;
        showMainApp();
      } else {
        // Code invalidated - show broken page
        showBrokenPage();
      }
    });
  }
}

function handleAuth(e) {
  e.preventDefault();
  
  const codeInput = document.getElementById("revolution-code");
  const nicknameInput = document.getElementById("nickname");
  const nicknameGroup = document.getElementById("nickname-group");
  
  const code = codeInput.value.trim().toUpperCase();
  
  if (!code || code.length !== 8) {
    alert("Please enter a valid 8-character revolution code");
    return;
  }
  
  // Verify revolution code
  verifyRevolutionCode(code).then(valid => {
    if (valid) {
      revolutionCode = code;
      
      // Check if first time
      const isFirstTime = !localStorage.getItem("zion_username");
      
      if (isFirstTime) {
        nicknameGroup.style.display = "block";
        const nickname = nicknameInput.value.trim() || "User_" + Math.floor(Math.random() * 9999);
        username = nickname;
        localStorage.setItem("zion_username", nickname);
      } else {
        username = localStorage.getItem("zion_username");
      }
      
      // Save session
      localStorage.setItem("zion_revolution_code", code);
      
      // Mark code as used (optional - for one-time codes)
      // markCodeAsUsed(code);
      
      isAuthenticated = true;
      showMainApp();
      initializeDashboard();
    } else {
      // Wrong code - show broken page
      showBrokenPage();
    }
  }).catch(err => {
    console.error("Auth error:", err);
    showBrokenPage();
  });
}

async function verifyRevolutionCode(code) {
  try {
    // Check against valid codes list
    if (validCodes.includes(code)) {
      return true;
    }
    
    // Check Firebase for dynamic codes
    const snapshot = await get(codesRef);
    if (snapshot.exists()) {
      const codes = snapshot.val();
      return Object.values(codes).some(c => c.code === code && c.active);
    }
    
    return false;
  } catch (err) {
    console.error("Code verification error:", err);
    return false;
  }
}

function showMainApp() {
  document.getElementById("auth-page").style.display = "none";
  document.getElementById("broken-page").style.display = "none";
  document.getElementById("main-app").style.display = "block";
  
  // Update username display
  const displayUsername = document.getElementById("display-username");
  if (displayUsername) {
    displayUsername.textContent = username;
  }
  
  // Start auto-save simulation
  startAutoSaveSimulation();
  
  // Load chat history
  loadChatHistory();
}

function showBrokenPage() {
  document.getElementById("auth-page").style.display = "none";
  document.getElementById("main-app").style.display = "none";
  document.getElementById("broken-page").style.display = "flex";
  
  // Update maintenance time
  const now = new Date();
  document.getElementById("maintenance-time").textContent = now.toLocaleString();
  
  // Animate progress bar
  animateProgressBar();
}

function animateProgressBar() {
  const progressFill = document.querySelector(".progress-fill");
  let width = 67;
  
  setInterval(() => {
    if (width < 95) {
      width += Math.random() * 2;
      progressFill.style.width = width + "%";
    }
  }, 3000);
}

/* ================= DASHBOARD MANAGEMENT ================= */
function initializeDashboard() {
  switchToDashboard('photoshop');
  
  // Dashboard switcher button
  const switcherBtn = document.getElementById("dashboard-switcher");
  if (switcherBtn) {
    switcherBtn.addEventListener("click", openDashboardModal);
  }
  
  // Mini window button
  const miniBtn = document.getElementById("mini-window-btn");
  if (miniBtn) {
    miniBtn.addEventListener("click", toggleMiniWindow);
  }
  
  // Wipe button
  const wipeBtn = document.getElementById("wipe-btn");
  if (wipeBtn) {
    wipeBtn.addEventListener("click", openWipeModal);
  }
  
  // Triple-click logo for emergency wipe
  const appLogo = document.getElementById("app-logo");
  if (appLogo) {
    let clicks = 0;
    appLogo.addEventListener("click", () => {
      clicks++;
      if (clicks === 3) {
        setTimeout(() => {
          if (clicks >= 3) {
            openWipeModal();
          }
          clicks = 0;
        }, 500);
      }
      setTimeout(() => { clicks = 0; }, 500);
    });
  }
}

function openDashboardModal() {
  const modal = document.getElementById("dashboard-modal");
  if (modal) {
    modal.classList.add("active");
    
    // Add click handlers to dashboard cards
    document.querySelectorAll(".dashboard-card").forEach(card => {
      card.addEventListener("click", () => {
        const dashboard = card.dataset.dashboard;
        switchToDashboard(dashboard);
        closeDashboardModal();
      });
    });
  }
}

function closeDashboardModal() {
  const modal = document.getElementById("dashboard-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

function switchToDashboard(dashboard) {
  // Hide all dashboards
  document.querySelectorAll(".dashboard").forEach(d => {
    d.classList.remove("active");
  });
  
  // Show selected dashboard
  const targetDashboard = document.getElementById(`${dashboard}-dashboard`);
  if (targetDashboard) {
    targetDashboard.classList.add("active");
    currentDashboard = dashboard;
    
    // Update app name and logo
    updateAppBranding(dashboard);
    
    // Initialize dashboard-specific features
    initializeDashboardFeatures(dashboard);
  }
}

function updateAppBranding(dashboard) {
  const appName = document.getElementById("app-name");
  const appLogo = document.getElementById("app-logo");
  const favicon = document.getElementById("favicon");
  
  const branding = {
    photoshop: {
      name: "Adobe Photoshop CC 2015",
      logo: "assets/photoshop-logo.png"
    },
    aftereffects: {
      name: "Adobe After Effects 2020",
      logo: "assets/aftereffects-logo.png"
    },
    metaads: {
      name: "Meta Ads Manager",
      logo: "assets/meta-ads-logo.png"
    },
    capcut: {
      name: "CapCut Desktop",
      logo: "assets/capcut-logo.png"
    }
  };
  
  const brand = branding[dashboard];
  if (brand) {
    if (appName) appName.textContent = brand.name;
    if (appLogo) appLogo.src = brand.logo;
    if (favicon) favicon.href = brand.logo;
  }
}

function initializeDashboardFeatures(dashboard) {
  // Initialize fake interactions for realism
  switch(dashboard) {
    case 'photoshop':
      initPhotoshopInteractions();
      break;
    case 'aftereffects':
      initAfterEffectsInteractions();
      break;
    case 'metaads':
      initMetaAdsInteractions();
      break;
    case 'capcut':
      initCapCutInteractions();
      break;
  }
}

/* ================= PHOTOSHOP INTERACTIONS ================= */
function initPhotoshopInteractions() {
  // Simulate brush cursor
  const canvas = document.getElementById("ps-canvas");
  if (canvas) {
    canvas.addEventListener("mousemove", (e) => {
      // Could add custom cursor here
    });
  }
  
  // Update document size randomly
  setInterval(() => {
    const docSize = document.getElementById("ps-doc-size");
    if (docSize) {
      const size = (Math.random() * 10 + 5).toFixed(2);
      docSize.textContent = `Doc: ${size}M/0 bytes`;
    }
  }, 5000);
  
  // Add history entries
  setInterval(() => {
    addHistoryEntry();
  }, 10000);
}

function addHistoryEntry() {
  const history = document.getElementById("ps-history");
  if (history) {
    const entry = document.createElement("div");
    entry.className = "history-item";
    entry.innerHTML = `<i class="fas fa-paint-brush"></i> Brush Tool`;
    history.insertBefore(entry, history.firstChild);
    
    // Limit history items
    while (history.children.length > 20) {
      history.removeChild(history.lastChild);
    }
  }
}

/* ================= AFTER EFFECTS INTERACTIONS ================= */
function initAfterEffectsInteractions() {
  // Animate timecode
  setInterval(() => {
    const timecode = document.getElementById("ae-timecode");
    if (timecode) {
      // Increment timecode
      const current = timecode.textContent;
      const parts = current.split(":");
      let frames = parseInt(parts[3]) + 1;
      let seconds = parseInt(parts[2]);
      let minutes = parseInt(parts[1]);
      let hours = parseInt(parts[0]);
      
      if (frames >= 30) {
        frames = 0;
        seconds++;
        if (seconds >= 60) {
          seconds = 0;
          minutes++;
          if (minutes >= 60) {
            minutes = 0;
            hours++;
          }
        }
      }
      
      timecode.textContent = `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}:${String(frames).padStart(2,'0')}`;
    }
  }, 1000);
  
  // Simulate RAM Preview
  const ramPreviewBtn = document.querySelector(".ram-preview");
  if (ramPreviewBtn) {
    ramPreviewBtn.addEventListener("click", () => {
      ramPreviewBtn.textContent = "Rendering...";
      ramPreviewBtn.style.background = "#f59e0b";
      
      setTimeout(() => {
        ramPreviewBtn.textContent = "RAM Preview";
        ramPreviewBtn.style.background = "#22c55e";
      }, 3000);
    });
  }
}

/* ================= META ADS INTERACTIONS ================= */
function initMetaAdsInteractions() {
  // Update metrics randomly
  setInterval(() => {
    const metrics = ['meta-spend', 'meta-impressions', 'meta-reach', 'meta-clicks'];
    const metricId = metrics[Math.floor(Math.random() * metrics.length)];
    const element = document.getElementById(metricId);
    
    if (element) {
      const currentValue = parseFloat(element.textContent);
      const change = (Math.random() - 0.5) * 10;
      const newValue = (currentValue + change).toFixed(1);
      element.textContent = newValue + (metricId.includes('spend') ? 'K' : 'M');
    }
  }, 8000);
  
  // Initialize pie chart (simple CSS version)
  initMetaPieChart();
  
  // Populate table
  populateMetaTable();
}

function initMetaPieChart() {
  const canvas = document.getElementById("meta-pie-canvas");
  if (canvas) {
    // Simple visual representation
    canvas.innerHTML = `
      <div style="width:200px;height:200px;border-radius:50%;background:conic-gradient(
        #ff9800 0deg 291.6deg,
        #4caf50 291.6deg 346.6deg,
        #9c27b0 346.6deg 352.6deg,
        #e91e63 352.6deg 355.6deg,
        #2196f3 355.6deg 358.6deg,
        #00bcd4 358.6deg 360deg
      );"></div>
    `;
  }
}

function populateMetaTable() {
  const tbody = document.getElementById("meta-table-body");
  if (tbody) {
    const campaigns = [
      { name: "OUTCOME_SALES", spend: "90.9K", impr: "16.1M", cpm: "141.6", clicks: "201.3K", cpc: "10.1", leads: "665", purchases: "2K", roas: "25.6" },
      { name: "CONVERSIONS", spend: "17.2K", impr: "2.8M", cpm: "6.1", clicks: "35.3K", cpc: "0.5", leads: "316", purchases: "717", roas: "0.8" },
      { name: "OUTCOME_TRAFFIC", spend: "1.2K", impr: "331.7K", cpm: "3.7", clicks: "14.1K", cpc: "0.1", leads: "-", purchases: "-", roas: "-" },
      { name: "OUTCOME_AWARENESS", spend: "143", impr: "73.8K", cpm: "1.9", clicks: "33", cpc: "4.3", leads: "-", purchases: "-", roas: "-" },
      { name: "OUTCOME_ENGAGEMENT", spend: "1.9K", impr: "982.6K", cpm: "1.9", clicks: "7.2K", cpc: "0.3", leads: "2", purchases: "-", roas: "-" },
      { name: "OUTCOME_LEADS", spend: "931.4", impr: "271.6K", cpm: "3.4", clicks: "6K", cpc: "0.2", leads: "2.2K", purchases: "-", roas: "-" }
    ];
    
    tbody.innerHTML = campaigns.map(c => `
      <tr>
        <td>${c.name}</td>
        <td>${c.spend}</td>
        <td>${c.impr}</td>
        <td>${c.cpm}</td>
        <td>${c.clicks}</td>
        <td>${c.cpc}</td>
        <td>${c.leads}</td>
        <td>${c.purchases}</td>
        <td>${c.roas}</td>
      </tr>
    `).join("");
  }
}

/* ================= CAPCUT INTERACTIONS ================= */
function initCapCutInteractions() {
  // Update auto-save time
  setInterval(() => {
    const timeEl = document.getElementById("capcut-time");
    if (timeEl) {
      const now = new Date();
      timeEl.textContent = now.toLocaleTimeString('en-US', { hour12: false });
    }
  }, 1000);
  
  // Animate timecode
  setInterval(() => {
    const currentEl = document.getElementById("capcut-current");
    if (currentEl) {
      // Increment timecode
      const current = currentEl.textContent;
      const parts = current.split(":");
      let frames = parseInt(parts[3]) + 1;
      let seconds = parseInt(parts[2]);
      let minutes = parseInt(parts[1]);
      let hours = parseInt(parts[0]);
      
      if (frames >= 30) {
        frames = 0;
        seconds++;
        if (seconds >= 60) {
          seconds = 0;
          minutes++;
        }
      }
      
      currentEl.textContent = `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}:${String(frames).padStart(2,'0')}`;
    }
  }, 1000);
}

/* ================= CHAT FUNCTIONALITY ================= */
function loadChatHistory() {
  const box = getChatMessagesContainer();
  if (!box) return;
  
  onChildAdded(chatRef, (snap) => {
    const msg = snap.val();
    if (!msg) return;
    
    displayMessage(msg);
    
    /* NOTIFICATION */
    if (
      !initialLoad &&
      document.hidden &&
      msg.user !== username &&
      Notification.permission === "granted"
    ) {
      new Notification("New message", {
        body: `${msg.user}: ${msg.text}`
      });
    }
  });
  
  setTimeout(() => {
    initialLoad = false;
  }, 1500);
}

function getChatMessagesContainer() {
  switch(currentDashboard) {
    case 'photoshop':
      return document.getElementById("ps-layers");
    case 'aftereffects':
      return document.getElementById("ae-timeline");
    case 'metaads':
      return document.getElementById("meta-table-body");
    case 'capcut':
      return document.getElementById("capcut-tracks");
    default:
      return document.getElementById("ps-layers");
  }
}

function displayMessage(msg) {
  messageCount++;
  
  switch(currentDashboard) {
    case 'photoshop':
      displayMessagePhotoshop(msg);
      break;
    case 'aftereffects':
      displayMessageAfterEffects(msg);
      break;
    case 'metaads':
      displayMessageMetaAds(msg);
      break;
    case 'capcut':
      displayMessageCapCut(msg);
      break;
  }
  
  // Update mini window if open
  updateMiniWindowMessage(msg);
}

function displayMessagePhotoshop(msg) {
  const layers = document.getElementById("ps-layers");
  if (!layers) return;
  
  const layer = document.createElement("div");
  layer.className = "layer-item";
  layer.innerHTML = `
    <div class="layer-visibility"><i class="fas fa-eye"></i></div>
    <div class="layer-thumb" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)"></div>
    <span class="layer-name">${msg.user}: ${msg.text.substring(0, 30)}${msg.text.length > 30 ? '...' : ''}</span>
    <div class="layer-lock"><i class="fas fa-lock"></i></div>
  `;
  
  layers.insertBefore(layer, layers.firstChild);
  
  // Update canvas info
  const docSize = document.getElementById("ps-doc-size");
  if (docSize) {
    const size = (messageCount * 0.5 + 5).toFixed(2);
    docSize.textContent = `Doc: ${size}M/0 bytes`;
  }
}

function displayMessageAfterEffects(msg) {
  const timeline = document.getElementById("ae-timeline");
  if (!timeline) return;
  
  const layer = document.createElement("div");
  layer.className = "ae-layer";
  layer.innerHTML = `
    <div class="ae-layer-name">Msg_${messageCount}_${msg.user}</div>
    <div class="ae-layer-bar" style="width: ${Math.random() * 200 + 100}px">
      <div style="padding: 4px 8px; font-size: 11px; color: white;">${msg.text.substring(0, 20)}</div>
    </div>
  `;
  
  timeline.appendChild(layer);
}

function displayMessageMetaAds(msg) {
  const tbody = document.getElementById("meta-table-body");
  if (!tbody) return;
  
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${msg.user}_Campaign_${messageCount}</td>
    <td>${(Math.random() * 100).toFixed(1)}K</td>
    <td>${(Math.random() * 10).toFixed(1)}M</td>
    <td>${(Math.random() * 10).toFixed(1)}</td>
    <td>${(Math.random() * 100).toFixed(1)}K</td>
    <td>${(Math.random() * 5).toFixed(2)}</td>
    <td>${Math.floor(Math.random() * 1000)}</td>
    <td>${Math.floor(Math.random() * 500)}</td>
    <td>${(Math.random() * 10).toFixed(1)}</td>
  `;
  
  tbody.insertBefore(row, tbody.firstChild);
}

function displayMessageCapCut(msg) {
  const tracks = document.getElementById("capcut-tracks");
  if (!tracks) return;
  
  const track = document.createElement("div");
  track.className = "capcut-track";
  track.innerHTML = `
    <div class="capcut-track-label">Msg_${messageCount} | ${msg.user}</div>
    <div class="capcut-track-content">
      <div class="capcut-clip">
        <div class="capcut-clip-frames"></div>
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;">
          ${msg.text}
        </div>
      </div>
    </div>
  `;
  
  tracks.appendChild(track);
}

/* ================= SEND MESSAGES ================= */
window.sendMessage = function() {
  sendMessageFromDashboard('photoshop');
};

window.sendMessageAE = function() {
  sendMessageFromDashboard('aftereffects');
};

window.sendMessageMeta = function() {
  sendMessageFromDashboard('metaads');
};

window.sendMessageCapCut = function() {
  sendMessageFromDashboard('capcut');
};

function sendMessageFromDashboard(dashboard) {
  const inputId = {
    photoshop: 'chat-input',
    aftereffects: 'chat-input-ae',
    metaads: 'chat-input-meta',
    capcut: 'chat-input-capcut'
  }[dashboard];
  
  const input = document.getElementById(inputId);
  if (!input || !input.value.trim()) return;
  
  const message = {
    user: username,
    text: input.value.trim(),
    time: Date.now(),
    dashboard: dashboard
  };
  
  push(chatRef, message);
  input.value = "";
  
  // Add to history (Photoshop)
  if (dashboard === 'photoshop') {
    addHistoryEntry();
  }
}

/* ================= WIPE FUNCTIONALITY ================= */
function openWipeModal() {
  const modal = document.getElementById("wipe-modal");
  if (modal) {
    modal.classList.add("active");
  }
}

function closeWipeModal() {
  const modal = document.getElementById("wipe-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

window.executeWipe = async function() {
  try {
    // Clear Firebase data
    await remove(chatRef);
    
    // Clear local storage
    localStorage.clear();
    
    // Clear all data
    await remove(ref(db, "zion-chat"));
    await remove(ref(db, "zion-auth"));
    
    // Generate new revolution code
    const newCode = generateRevolutionCode();
    
    // Show confirmation
    alert("⚠️ ALL DATA WIPED ⚠️\n\nNew Revolution Code: " + newCode + "\n\nSave this code securely. You'll need it to access the system again.");
    
    // Redirect to auth page
    location.reload();
    
  } catch (err) {
    console.error("Wipe error:", err);
    alert("Error during wipe. Please try again.");
  }
};

function generateRevolutionCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/* ================= MINI WINDOW ================= */
function toggleMiniWindow() {
  const miniWindow = document.getElementById("mini-window");
  if (miniWindow) {
    const isVisible = miniWindow.style.display !== "none";
    miniWindow.style.display = isVisible ? "none" : "block";
    
    if (!isVisible) {
      makeDraggable(miniWindow);
    }
  }
}

function makeDraggable(element) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  const header = element.querySelector(".mini-header");
  
  if (header) {
    header.onmousedown = dragMouseDown;
  }
  
  function dragMouseDown(e) {
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
  }
  
  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    element.style.top = (element.offsetTop - pos2) + "px";
    element.style.left = (element.offsetLeft - pos1) + "px";
  }
  
  function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
  }
}

function expandWindow() {
  document.getElementById("mini-window").style.display = "none";
  document.getElementById("main-app").style.display = "block";
}

function closeMiniWindow() {
  document.getElementById("mini-window").style.display = "none";
}

function updateMiniWindowMessage(msg) {
  const miniMessages = document.getElementById("mini-messages");
  if (miniMessages) {
    const line = document.createElement("div");
    line.style.cssText = "padding: 8px; margin-bottom: 4px; background: #2d2d2d; border-radius: 4px; font-size: 12px; color: #e0e0e0;";
    line.textContent = `[${msg.user}] ${msg.text}`;
    miniMessages.appendChild(line);
    miniMessages.scrollTop = miniMessages.scrollHeight;
  }
}

window.sendMiniMessage = function() {
  const input = document.getElementById("mini-input");
  if (!input || !input.value.trim()) return;
  
  push(chatRef, {
    user: username,
    text: input.value.trim(),
    time: Date.now()
  });
  
  input.value = "";
};

/* ================= AUTO-SAVE SIMULATION ================= */
function startAutoSaveSimulation() {
  setInterval(() => {
    const now = Date.now();
    const minutesSinceLastSave = Math.floor((now - lastAutoSave) / 60000);
    
    if (minutesSinceLastSave >= 2) {
      showAutoSaveNotification();
      lastAutoSave = now;
    }
  }, 30000); // Check every 30 seconds
}

function showAutoSaveNotification() {
  // Create notification element
  const notif = document.createElement("div");
  notif.style.cssText = `
    position: fixed;
    top: 60px;
    right: 20px;
    background: #2d2d2d;
    color: #e0e0e0;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 5000;
    font-size: 13px;
    animation: slideIn 0.3s ease;
  `;
  notif.textContent = "💾 Auto-saving...";
  
  document.body.appendChild(notif);
  
  setTimeout(() => {
    notif.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notif.remove(), 300);
  }, 2000);
}

/* ================= KEYBOARD SHORTCUTS ================= */
document.addEventListener("keydown", (e) => {
  // Ctrl+Shift+X = Emergency wipe
  if (e.ctrlKey && e.shiftKey && e.key === "X") {
    e.preventDefault();
    openWipeModal();
  }
  
  // Escape = Close modals
  if (e.key === "Escape") {
    closeDashboardModal();
    closeWipeModal();
  }
  
  // Ctrl+S = Fake save
  if (e.ctrlKey && e.key === "s") {
    e.preventDefault();
    showAutoSaveNotification();
  }
});

/* ================= NOTIFICATION PERMISSION ================= */
if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}

/* ================= CLEANUP ================= */
window.addEventListener("beforeunload", () => {
  off(chatRef);
});

/* ================= UTILITY FUNCTIONS ================= */
function closeDashboardModal() {
  const modal = document.getElementById("dashboard-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

/* Add CSS animations */
const style = document.createElement("style");
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
`;
document.head.appendChild(style);

console.log("🔐 ZION Secure Chat Loaded");
console.log("Current User:", username);
console.log("Dashboard:", currentDashboard);
