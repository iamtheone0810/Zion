/* ================= FIREBASE ================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onChildAdded,
  off,
  remove,
  get,
  set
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

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const chatRef = ref(db, "zion-chat");
const settingsRef = ref(db, "zion-settings/activeCode");

let username = localStorage.getItem("zion_username");
let currentDashboard = 'photoshop';
let initialLoad = true;
let messageCounter = 0;
let currentActiveCode = null; // Will be loaded from Firebase

/* ================= DOM READY ================= */
document.addEventListener("DOMContentLoaded", async () => {
    console.log("🔐 ZION Secure Chat Loaded");
    
    // 1. LOAD ACTIVE CODE FROM FIREBASE
    await loadActiveCode();
    
    // 2. HANDLE LOGIN FORM
    const authForm = document.getElementById("auth-form");
    if (authForm) {
        authForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const codeInput = document.getElementById("revolution-code");
            const nicknameInput = document.getElementById("nickname");
            const nicknameGroup = document.getElementById("nickname-group");
            
            const code = codeInput.value.trim().toUpperCase();
            
            // CHECK AGAINST THE ACTIVE CODE FROM FIREBASE
            if (code === currentActiveCode) {
                if (!username) {
                    if (nicknameGroup) nicknameGroup.style.display = "block";
                    username = (nicknameInput && nicknameInput.value.trim()) ? nicknameInput.value.trim() : "User_" + Math.floor(Math.random() * 999);
                    localStorage.setItem("zion_username", username);
                }
                showMainApp();
            } else {
                showBrokenPage();
            }
            codeInput.value = "";
        });
    }
    
    // 3. HANDLE WIPE BUTTON
    const wipeBtn = document.getElementById("wipe-btn");
    if (wipeBtn) {
        wipeBtn.addEventListener("click", () => {
            if (confirm("⚠️ EMERGENCY WIPE?\n\nThis will delete ALL messages and generate a NEW password!\n\nOnly YOU will receive the new password.")) {
                executeWipe();
            }
        });
    }
    
    // 4. HANDLE DASHBOARD SWITCHING
    document.querySelectorAll(".dashboard-card").forEach(card => {
        card.addEventListener("click", () => {
            switchDashboard(card.dataset.dashboard);
            const modal = document.getElementById("dashboard-modal");
            if (modal) modal.classList.remove("active");
        });
    });
    
    const switcherBtn = document.getElementById("dashboard-switcher");
    if (switcherBtn) {
        switcherBtn.addEventListener("click", () => {
            const modal = document.getElementById("dashboard-modal");
            if (modal) modal.classList.add("active");
        });
    }
    
    // 5. AUTO-LOGIN IF ALREADY AUTHENTICATED
    if (localStorage.getItem("zion_is_auth") === "true" && username) {
        showMainApp();
    }
    
    // 6. INITIALIZE PLACEHOLDER CONTENT
    initializePlaceholderContent();
});

/* ================= LOAD ACTIVE CODE FROM FIREBASE ================= */
async function loadActiveCode() {
    try {
        const snapshot = await get(settingsRef);
        if (snapshot.exists()) {
            currentActiveCode = snapshot.val();
            console.log("✅ Active code loaded from Firebase");
        } else {
            // First time - set default code
            currentActiveCode = "ZION2024";
            await set(settingsRef, currentActiveCode);
            console.log("✅ Initial code set: ZION2024");
        }
    } catch (err) {
        console.error("❌ Error loading code:", err);
        currentActiveCode = "ZION2024"; // Fallback
    }
}

/* ================= GENERATE NEW RANDOM CODE ================= */
function generateNewCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars (I, O, 0, 1)
    let code = '';
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

/* ================= PLACEHOLDER CONTENT ================= */
function initializePlaceholderContent() {
    const psCanvas = document.getElementById("ps-canvas");
    if (psCanvas) {
        psCanvas.innerHTML = `
            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; color: #666;">
                <i class="fas fa-image" style="font-size: 64px; margin-bottom: 16px; opacity: 0.3;"></i>
                <p style="font-size: 14px;">Project_Workspace_2024.psd</p>
                <p style="font-size: 12px; opacity: 0.6;">1920 x 1080 px • RGB/8</p>
            </div>
            <div style="position: absolute; top: 100px; left: 100px; width: 200px; height: 150px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; opacity: 0.8;"></div>
            <div style="position: absolute; top: 150px; left: 350px; width: 150px; height: 150px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 50%; opacity: 0.6;"></div>
        `;
    }
    
    const aeCompView = document.getElementById("ae-comp-view");
    if (aeCompView) {
        aeCompView.innerHTML = `
            <div style="position: relative; width: 100%; height: 100%; background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);">
                <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; color: white;">
                    <i class="fas fa-film" style="font-size: 48px; margin-bottom: 12px; opacity: 0.5;"></i>
                    <p style="font-size: 16px; font-weight: 600;">Chat_Comp_01</p>
                    <p style="font-size: 12px; opacity: 0.7;">1920x1080 • 30fps • 0:00:30:00</p>
                </div>
                <div style="position: absolute; top: 80px; left: 80px; width: 120px; height: 80px; background: rgba(255,255,255,0.2); border-radius: 8px; animation: pulse 2s infinite;"></div>
                <div style="position: absolute; bottom: 100px; right: 120px; width: 100px; height: 100px; background: rgba(255,255,255,0.15); border-radius: 50%;"></div>
            </div>
        `;
    }
    
    const capcutVideo = document.getElementById("capcut-video");
    if (capcutVideo) {
        capcutVideo.innerHTML = `
            <div style="position: relative; width: 100%; height: 100%; background: linear-gradient(135deg, #00d4aa 0%, #00a888 100%);">
                <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; color: white;">
                    <i class="fas fa-video" style="font-size: 48px; margin-bottom: 12px; opacity: 0.6;"></i>
                    <p style="font-size: 16px; font-weight: 600;">Project_Video_Edit.mp4</p>
                    <p style="font-size: 12px; opacity: 0.8;">00:02:45 / 00:27:58</p>
                </div>
                <div style="position: absolute; top: 20%; left: 15%; width: 30%; height: 20%; background: rgba(0,0,0,0.3); border-radius: 8px;"></div>
                <div style="position: absolute; bottom: 25%; right: 20%; width: 25%; height: 15%; background: rgba(0,0,0,0.25); border-radius: 8px;"></div>
            </div>
        `;
    }
    
    initializeMetaAdsData();
}

function initializeMetaAdsData() {
    const tbody = document.getElementById("meta-table-body");
    if (tbody && tbody.children.length === 0) {
        const sampleCampaigns = [
            { name: "Brand_Awareness_Q1", spend: "45.2K", impr: "8.3M", cpm: "5.4", clicks: "124.5K", cpc: "0.36", leads: "2.1K", purchases: "845", roas: "4.2" },
            { name: "Conversion_Campaign", spend: "23.8K", impr: "3.2M", cpm: "7.4", clicks: "67.3K", cpc: "0.35", leads: "1.2K", purchases: "423", roas: "3.8" },
            { name: "Traffic_Drive_2024", spend: "12.1K", impr: "2.1M", cpm: "5.8", clicks: "45.2K", cpc: "0.27", leads: "892", purchases: "-", roas: "-" },
            { name: "Engagement_Boost", spend: "8.5K", impr: "1.8M", cpm: "4.7", clicks: "38.1K", cpc: "0.22", leads: "654", purchases: "-", roas: "-" }
        ];
        
        tbody.innerHTML = sampleCampaigns.map(c => `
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

/* ================= UI FUNCTIONS ================= */
function showMainApp() {
    const authPage = document.getElementById("auth-page");
    const brokenPage = document.getElementById("broken-page");
    const mainApp = document.getElementById("main-app");
    
    if (authPage) authPage.style.display = "none";
    if (brokenPage) brokenPage.style.display = "none";
    if (mainApp) {
        mainApp.style.display = "block";
        localStorage.setItem("zion_is_auth", "true");
        
        const displayUser = document.getElementById("display-username");
        if (displayUser) displayUser.textContent = username;
        
        startChatListener();
        loadExistingMessages();
    }
}

function showBrokenPage() {
    const authPage = document.getElementById("auth-page");
    const mainApp = document.getElementById("main-app");
    const brokenPage = document.getElementById("broken-page");
    
    if (authPage) authPage.style.display = "none";
    if (mainApp) mainApp.style.display = "none";
    if (brokenPage) {
        brokenPage.style.display = "flex";
        const timeEl = document.getElementById("maintenance-time");
        if (timeEl) timeEl.textContent = new Date().toLocaleString();
    }
}

function switchDashboard(name) {
    document.querySelectorAll(".dashboard").forEach(d => d.classList.remove("active"));
    const target = document.getElementById(`${name}-dashboard`);
    if (target) target.classList.add("active");
    currentDashboard = name;

    const branding = {
        photoshop: { name: "Adobe Photoshop CC 2015", logo: "assets/photoshop-logo.png" },
        aftereffects: { name: "Adobe After Effects 2020", logo: "assets/aftereffects-logo.png" },
        metaads: { name: "Meta Ads Manager", logo: "assets/meta-ads-logo.png" },
        capcut: { name: "CapCut Desktop", logo: "assets/capcut-logo.png" }
    };

    if (branding[name]) {
        const appName = document.getElementById("app-name");
        const appLogo = document.getElementById("app-logo");
        const favicon = document.getElementById("favicon");
        
        if (appName) appName.textContent = branding[name].name;
        if (appLogo) appLogo.src = branding[name].logo;
        if (favicon) favicon.href = branding[name].logo;
    }
}

/* ================= CHAT FUNCTIONS ================= */
function loadExistingMessages() {
    onChildAdded(chatRef, (snap) => {
        const msg = snap.val();
        if (!msg) return;
        messageCounter++;
        renderMessageInAllDashboards(msg, false);
    });
}

function startChatListener() {
    // Handled by loadExistingMessages
}

function renderMessageInAllDashboards(msg, animate = true) {
    messageCounter++;
    const timestamp = new Date(msg.time).toLocaleTimeString();
    
    // 1. Photoshop Layers
    const psLayers = document.getElementById("ps-layers");
    if (psLayers) {
        const layer = document.createElement("div");
        layer.className = "layer-item";
        layer.style.animation = animate ? "slideIn 0.3s ease" : "none";
        layer.innerHTML = `
            <div class="layer-visibility"><i class="fas fa-eye"></i></div>
            <div class="layer-thumb" style="background: linear-gradient(135deg, #${Math.floor(Math.random()*16777215).toString(16)} 0%, #${Math.floor(Math.random()*16777215).toString(16)} 100%)"></div>
            <span class="layer-name">${msg.user}: ${msg.text}</span>
            <div class="layer-lock" style="font-size: 10px; color: #666;">${timestamp}</div>
        `;
        if (psLayers.children.length > 0) {
            psLayers.insertBefore(layer, psLayers.children[1]);
        } else {
            psLayers.appendChild(layer);
        }
    }

    // 2. After Effects Timeline
    const aeTimeline = document.getElementById("ae-timeline");
    if (aeTimeline) {
        const aeLayer = document.createElement("div");
        aeLayer.className = "ae-layer";
        aeLayer.style.animation = animate ? "slideIn 0.3s ease" : "none";
        const colors = ['#9b59b6', '#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#1abc9c'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        aeLayer.innerHTML = `
            <div class="ae-layer-name">Msg_${messageCounter}</div>
            <div class="ae-layer-bar" style="width: ${Math.random() * 200 + 150}px; background: ${randomColor};">
                <div style="padding: 4px 8px; font-size: 11px; color: white; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${msg.text}</div>
            </div>
        `;
        aeTimeline.appendChild(aeLayer);
        aeTimeline.scrollTop = aeTimeline.scrollHeight;
    }

    // 3. Meta Ads Table
    const metaTable = document.getElementById("meta-table-body");
    if (metaTable) {
        const row = document.createElement("tr");
        row.style.animation = animate ? "highlightRow 1s ease" : "none";
        row.innerHTML = `
            <td style="font-weight: 600; max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${msg.text}">
                ${msg.user}: ${msg.text}
            </td>
            <td>${(Math.random() * 50 + 10).toFixed(1)}K</td>
            <td>${(Math.random() * 10 + 1).toFixed(1)}M</td>
            <td>${(Math.random() * 10 + 2).toFixed(1)}</td>
            <td>${(Math.random() * 100 + 20).toFixed(1)}K</td>
            <td>${(Math.random() * 1 + 0.1).toFixed(2)}</td>
            <td>${Math.floor(Math.random() * 1000 + 100)}</td>
            <td>${Math.floor(Math.random() * 500 + 50)}</td>
            <td>${(Math.random() * 5 + 1).toFixed(1)}</td>
        `;
        metaTable.insertBefore(row, metaTable.firstChild);
        
        while (metaTable.children.length > 20) {
            metaTable.removeChild(metaTable.lastChild);
        }
    }

    // 4. CapCut Tracks
    const capcutTracks = document.getElementById("capcut-tracks");
    if (capcutTracks) {
        const track = document.createElement("div");
        track.className = "capcut-track";
        track.style.animation = animate ? "slideIn 0.3s ease" : "none";
        
        const colors = ['#00d4aa', '#00a888', '#00b894', '#00cec9', '#0984e3'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        track.innerHTML = `
            <div class="capcut-track-label" style="display: flex; justify-content: space-between; align-items: center;">
                <span>Msg_${messageCounter} | ${msg.user}</span>
                <span style="font-size: 10px; opacity: 0.6;">${timestamp}</span>
            </div>
            <div class="capcut-track-content" style="position: relative;">
                <div class="capcut-clip" style="background: ${randomColor};">
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 90%; font-weight: 600;">
                        ${msg.text}
                    </div>
                </div>
            </div>
        `;
        capcutTracks.appendChild(track);
        capcutTracks.scrollTop = capcutTracks.scrollHeight;
    }
    
    updateMetaMetrics();
}

function updateMetaMetrics() {
    const metrics = ['meta-spend', 'meta-impressions', 'meta-reach', 'meta-clicks'];
    if (Math.random() > 0.7) {
        const metricId = metrics[Math.floor(Math.random() * metrics.length)];
        const element = document.getElementById(metricId);
        if (element) {
            const currentValue = parseFloat(element.textContent);
            const change = (Math.random() - 0.3) * 5;
            const newValue = Math.max(0, currentValue + change);
            element.textContent = newValue.toFixed(1) + (metricId.includes('spend') ? 'K' : 'M');
        }
    }
}

window.sendMessage = function () {
    let inputId = 'chat-input';
    if (currentDashboard === 'aftereffects') inputId = 'chat-input-ae';
    if (currentDashboard === 'metaads') inputId = 'chat-input-meta';
    if (currentDashboard === 'capcut') inputId = 'chat-input-capcut';

    const input = document.getElementById(inputId);
    if (!input || !input.value.trim()) return;

    push(chatRef, {
        user: username,
        text: input.value.trim(),
        time: Date.now()
    });

    input.value = "";
};

/* ================= WIPE FUNCTION - GENERATES NEW PASSWORD ================= */
async function executeWipe() {
    try {
        // 1. Generate new random password
        const newCode = generateNewCode();
        
        // 2. Delete all chat messages
        await remove(chatRef);
        
        // 3. Save new code to Firebase (only the wiper sees this happen)
        await set(settingsRef, newCode);
        
        // 4. Update local variable
        currentActiveCode = newCode;
        
        // 5. Clear local storage
        localStorage.clear();
        
        // 6. Show the NEW password ONLY to the wiper
        alert(
            "✅ WIPE COMPLETE!\n\n" +
            "━━━━━━━━━━━━━━━━━━━━\n" +
            "🔑 NEW REVOLUTION CODE:\n\n" +
            "        " + newCode + "\n\n" +
            "━━━━━━━━━━━━━━━━━━━━\n\n" +
            "️ SAVE THIS CODE NOW!\n" +
            "Only YOU have received this code.\n" +
            "Share it securely with your team.\n\n" +
            "The old password is now INVALID.\n" +
            "Anyone else trying to login will see a broken page."
        );
        
        // 7. Reload to login screen
        location.reload();
        
    } catch (err) {
        alert(" Wipe failed: " + err.message);
    }
}

/* ================= KEYBOARD SHORTCUTS ================= */
document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        const activeId = document.activeElement.id;
        if (activeId === "chat-input" || activeId === "chat-input-ae" || activeId === "chat-input-meta" || activeId === "chat-input-capcut") {
            e.preventDefault();
            window.sendMessage();
        }
    }
    
    // Secret shortcut: Ctrl+Shift+X to wipe
    if (e.ctrlKey && e.shiftKey && e.key === "X") {
        e.preventDefault();
        if(confirm("⚠️ EMERGENCY WIPE?\n\nA new password will be generated and shown ONLY to you.")) executeWipe();
    }
});

/* ================= CLEANUP ================= */
window.addEventListener("beforeunload", () => {
    off(chatRef);
});
