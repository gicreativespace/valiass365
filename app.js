let currentLang = "en";
let isNight = false;
let currentDay = 1;
let daysData = [];

// Starter fallback entry (replaced automatically when data/days.json loads)
const fallbackData = [
  {
    day: 1,
    theme: "Dreams & Action",
    personality: {
      en: "Dr. A.P.J. Abdul Kalam",
      te: "డా. ఎ.పి.జె. అబ్దుల్ కలాం",
      role_en: "Aerospace Scientist & 11th President of India",
      role_te: "అంతరిక్ష శాస్త్రవేత్త & భారత 11వ రాష్ట్రపతి",
      image_url: "https://wikimedia.org",
      initials: "APJ"
    },
    suri_intro: {
      en: "Welcome friend! Let's start today with big energy and bright confidence!",
      te: "స్వాగతం నేస్తమా! ఈరోజును గొప్ప ఉత్సాహం మరియు ఆత్మవిశ్వాసంతో ప్రారంభిద్దాం!"
    },
    subbu_story: {
      en: "From selling newspapers as a young boy to building India's space rockets, Dr. Kalam proved that daily hard work turns any dream into reality.",
      te: "చిన్నతనంలో వార్తాపత్రికలు అమ్మే స్థాయి నుండి భారతదేశపు రాకెట్లను నిర్మించే స్థాయికి ఎదిగిన కలాం గారు, రోజువారీ కృషి ఏ కలను అయినా నిజం చేస్తుందని నిరూపించారు."
    },
    quote: {
      en: "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.",
      te: "కలలు కనండి, కలలు కనండి, కలలు కనండి. కలలు ఆలోచనలుగా మారుతాయి మరియు ఆలోచనలు పనులుగా మారుతాయి."
    },
    daily_takeaway: {
      en: "Pick one important task today and give it your full focus.",
      te: "ఈరోజు ఒక ముఖ్యమైన పనిని ఎంచుకుని, దానిపై మీ పూర్తి దృష్టి పెట్టండి."
    },
    night_reflection: {
      en: "Before sleeping tonight, ask: What one small step did I take today toward my goals?",
      te: "ఈ రాత్రి నిద్రపోయే ముందు అడుగుకోండి: నా లక్ష్యాల వైపు ఈరోజు నేను వేసిన ఒక్క చిన్న అడుగు ఏమిటి?"
    }
  }
];

// 1. Live Date & Time Clock
function updateClock() {
  const now = new Date();
  document.getElementById("live-date").textContent = now.toLocaleDateString(
    currentLang === "te" ? "te-IN" : "en-IN",
    { weekday: "long", month: "short", day: "numeric", year: "numeric" }
  );
  document.getElementById("live-time").textContent = now.toLocaleTimeString("en-IN");
}
setInterval(updateClock, 1000);

// 2. Get Day of Year (1 to 365)
function getDayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.min(365, Math.max(1, Math.floor(diff / oneDay)));
}

// 3. Load JSON Data (Works Offline via Service Worker)
async function initApp() {
  updateClock();
  if (new Date().getHours() >= 19) {
    isNight = true;
    document.body.classList.add("night-mode");
  }
  try {
    const res = await fetch("data/days.json");
    daysData = await res.json();
  } catch (e) {
    daysData = fallbackData;
  }
  const todayIndex = getDayOfYear();
  currentDay = daysData.find(d => d.day === todayIndex) ? todayIndex : 1;
  renderDay(currentDay);
  renderLists();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
  }
}

// 4. Render Active Day on Home Screen
function renderDay(dayNum) {
  currentDay = dayNum;
  const item = daysData.find(d => d.day === dayNum) || daysData[0];
  const lang = currentLang;

  document.getElementById("day-number").textContent = `DAY ${item.day} / 365`;
  document.getElementById("stat-day").textContent = item.day;
  document.getElementById("welcome-heading").textContent = lang === "te" ? "స్వాగతం నేస్తమా!" : "Welcome, Friend!";
  document.getElementById("suri-intro").textContent = item.suri_intro[lang];
  document.getElementById("theme-chip").textContent = item.theme;
  document.getElementById("legend-name").textContent = item.personality[lang];
  document.getElementById("legend-role").textContent = lang === "te" ? item.personality.role_te : item.personality.role_en;
  document.getElementById("subbu-story").textContent = item.subbu_story[lang];
  document.getElementById("daily-quote").textContent = `"${item.quote[lang]}"`;

  const imgEl = document.getElementById("legend-img");
  const fbEl = document.getElementById("legend-fallback");
  fbEl.textContent = item.personality.initials;
  fbEl.style.display = "none";
  imgEl.style.display = "block";
  imgEl.src = item.personality.image_url;

  if (isNight) {
    document.getElementById("focus-label").textContent = lang === "te" ? "నిద్రపోయే ముందు ప్రశాంత ఆలోచన:" : "Night Peace Reflection:";
    document.getElementById("focus-text").textContent = item.night_reflection[lang];
    document.getElementById("mode-btn").textContent = "☀️ Morning";
  } else {
    document.getElementById("focus-label").textContent = lang === "te" ? "నేటి ఆత్మవిశ్వాస అడుగు:" : "Morning Confidence Boost:";
    document.getElementById("focus-text").textContent = item.daily_takeaway[lang];
    document.getElementById("mode-btn").textContent = "🌙 Night";
  }
}

// 5. Render Calendar, Quotes & Stories Tabs
function renderLists() {
  const calGrid = document.getElementById("calendar-grid");
  const qList = document.getElementById("quotes-list");
  const sList = document.getElementById("stories-list");
  calGrid.innerHTML = ""; qList.innerHTML = ""; sList.innerHTML = "";

  daysData.forEach(item => {
    const cell = document.createElement("div");
    cell.className = "cal-cell" + (item.day === currentDay ? " active-day" : "");
    cell.textContent = item.day;
    cell.onclick = () => {
      renderDay(item.day);
      switchTab("home", document.querySelector(".nav-item"));
    };
    calGrid.appendChild(cell);

    qList.innerHTML += `<div class="stack-item"><strong>Day ${item.day} • ${item.personality[currentLang]}</strong><p>"${item.quote[currentLang]}"</p></div>`;
    sList.innerHTML += `<div class="stack-item"><strong>Day ${item.day} • ${item.personality[currentLang]}</strong><p>${item.subbu_story[currentLang]}</p></div>`;
  });
}

// 6. Toggle Language & Day/Night Mode
function toggleLanguage() {
  stopSpeech();
  currentLang = currentLang === "en" ? "te" : "en";
  document.getElementById("lang-btn").textContent = currentLang === "en" ? "తెలుగు" : "English";
  document.getElementById("app-tagline").textContent = currentLang === "te"
    ? "ఉదయం ఆత్మవిశ్వాసంతో మొదలవ్వాలి. రాత్రి ప్రశాంతతతో ముగియాలి."
    : "Start your morning with confidence. End your night with peace.";
  updateClock();
  renderDay(currentDay);
  renderLists();
}

function toggleDayNight() {
  isNight = !isNight;
  document.body.classList.toggle("night-mode", isNight);
  renderDay(currentDay);
}

// 7. Offline Two-Voice Speech (Suri & Subbu)
function speakEpisode() {
  stopSpeech();
  if (!("speechSynthesis" in window)) return;
  const item = daysData.find(d => d.day === currentDay) || daysData[0];
  const lang = currentLang;
  const voiceLang = lang === "te" ? "te-IN" : "en-IN";

  const suriPart1 = new SpeechSynthesisUtterance(item.suri_intro[lang]);
  suriPart1.lang = voiceLang; suriPart1.pitch = 1.15;

  const subbuPart = new SpeechSynthesisUtterance(`${item.personality[lang]}. ${item.subbu_story[lang]}. ${item.quote[lang]}`);
  subbuPart.lang = voiceLang; subbuPart.pitch = 0.9;

  const suriPart2 = new SpeechSynthesisUtterance(isNight ? item.night_reflection[lang] : item.daily_takeaway[lang]);
  suriPart2.lang = voiceLang; suriPart2.pitch = 1.15;

  window.speechSynthesis.speak(suriPart1);
  window.speechSynthesis.speak(subbuPart);
  window.speechSynthesis.speak(suriPart2);
}

function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

// 8. Bottom Ribbon Navigation & GI Modal
function switchTab(tabName, btnEl) {
  document.querySelectorAll(".tab-view").forEach(el => el.classList.remove("active"));
  document.getElementById(`tab-${tabName}`).classList.add("active");
  document.querySelectorAll(".nav-item").forEach(btn => btn.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
}

function openGIModal() { document.getElementById("gi-modal").classList.add("open"); }
function forceCloseGIModal() { document.getElementById("gi-modal").classList.remove("open"); }
function closeGIModal(e) { if (e.target.id === "gi-modal") forceCloseGIModal(); }

initApp();
