let currentLang = "en";
let isNight = false;
let currentDay = 1;
let daysData = [];

// Starter fallback entry if data files are still loading
const fallbackData = [
  {
    day: 1,
    theme: "Dreams & Action",
    personality: {
      en: "Dr. A.P.J. Abdul Kalam",
      te: "డా. ఎ.పి.జె. అబ్దుల్ కలాం",
      role_en: "Aerospace Scientist & 11th President of India",
      role_te: "అంతరిక్ష శాస్త్రవేత్త & భారత 11వ రాష్ట్రపతి",
      image_url: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIj48Y2lyY2xlIGN4PSI2MCIgY3k9IjYwIiByPSI1OCIgZmlsbD0iIzFkNWI2NCIgc3Ryb2tlPSIjYzU5YjI3IiBzdHJva2Utd2lkdGg9IjQiLz48dGV4dCB4PSI1MCUiIHk9IjU0JSIgZm9udC1mYW1pbHk9InN5c3RlbS11aSxzYW5zLXNlcmlmIiBmb250LXNpemU9IjMxIiBmb250LXdlaWdodD0iODAwIiBmaWxsPSIjZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIj5BUEo8L3RleHQ+PC9zdmc+",
      web_image_url: "",
      initials: "APJ"
    },
    suri_intro: {
      en: "Good morning, friend! Have you ever looked at a big dream and wondered where to take your very first step?",
      te: "శుభోదయం నేస్తమా! ఎప్పుడైనా ఒక పెద్ద లక్ష్యాన్ని చూసి, అసలు మొదటి అడుగు ఎక్కడి నుండి వేయాలని ఆలోచించావా?"
    },
    subbu_story: {
      en: "Dr. Kalam began his journey selling newspapers as a young boy, yet his curiosity and daily discipline led him to build India's space rockets and inspire millions.",
      te: "కలాం గారు చిన్నతనంలో వార్తాపత్రికలు అమ్మే స్థాయి నుండి తన ఆసక్తి మరియు రోజువారీ క్రమశిక్షణతో భారతదేశపు రాకెట్లను నిర్మించే స్థాయికి ఎదిగి కోట్లాది మందికి స్ఫూర్తినిచ్చారు."
    },
    quote: {
      en: "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.",
      te: "కలలు కనండి, కలలు కనండి, కలలు కనండి. కలలు ఆలోచనలుగా మారుతాయి మరియు ఆలోచనలు పనులుగా మారుతాయి."
    },
    daily_takeaway: {
      en: "Don't wait for the perfect moment—take one focused, practical step toward your goal today.",
      te: "సరైన సమయం కోసం వేచి చూడకండి—ఈరోజే మీ లక్ష్యం వైపు ఒక చిన్న, స్థిరమైన అడుగు వేయండి."
    },
    night_reflection: {
      en: "Before you sleep tonight, ask yourself: What one action did I take today that my future self will thank me for?",
      te: "ఈ రాత్రి నిద్రపోయే ముందు మిమ్మల్ని మీరు అడుగుకోండి: భవిష్యత్తులో నేను గర్వపడేలా ఈరోజు నేను చేసిన ఒక్క మంచి పని ఏమిటి?"
    }
  }
];

// 1. Live Date & Time Clock
function updateClock() {
  const now = new Date();
  const dateEl = document.getElementById("live-date");
  const timeEl = document.getElementById("live-time");
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString(
      currentLang === "te" ? "te-IN" : "en-IN",
      { weekday: "long", month: "short", day: "numeric", year: "numeric" }
    );
  }
  if (timeEl) {
    timeEl.textContent = now.toLocaleTimeString("en-IN");
  }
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

// 3. Track Visited Days Streak Locally
function updateVisitStats() {
  try {
    const todayKey = new Date().toDateString();
    let visited = JSON.parse(localStorage.getItem("valiass_visited_days") || "[]");
    if (!visited.includes(todayKey)) {
      visited.push(todayKey);
      localStorage.setItem("valiass_visited_days", JSON.stringify(visited));
    }
    const streakEl = document.getElementById("stat-streak");
    if (streakEl) streakEl.textContent = visited.length;
  } catch (e) {
    // Ignore storage errors in private browsing
  }
}

// 4. Load All 4 Quarterly JSON Files (q1.json to q4.json)
async function initApp() {
  updateClock();
  updateVisitStats();

  if (new Date().getHours() >= 19) {
    isNight = true;
    document.body.classList.add("night-mode");
  }

  const quarterFiles = [
    "data/q1.json",
    "data/q2.json",
    "data/q3.json",
    "data/q4.json"
  ];
  let loadedDays = [];

  for (const file of quarterFiles) {
    try {
      const res = await fetch(file);
      if (res.ok) {
        const chunk = await res.json();
        loadedDays = loadedDays.concat(chunk);
      }
    } catch (e) {
      // Safely skip quarterly files not created yet
    }
  }

  daysData = loadedDays.length > 0 ? loadedDays : fallbackData;

  const todayIndex = getDayOfYear();
  currentDay = daysData.find(d => d.day === todayIndex) ? todayIndex : daysData[0].day;

  renderDay(currentDay);
  renderLists();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

// 5. Render Active Day on Home Screen
function renderDay(dayNum) {
  currentDay = dayNum;
  const item = daysData.find(d => d.day === dayNum) || daysData[0];
  const lang = currentLang;

  document.getElementById("day-number").textContent = "DAY " + item.day + " / 365";
  document.getElementById("stat-day").textContent = item.day;
  document.getElementById("welcome-heading").textContent =
    lang === "te" ? "స్వాగతం నేస్తమా!" : "Welcome, Friend!";
  document.getElementById("suri-intro").textContent = item.suri_intro[lang];
  document.getElementById("theme-chip").textContent = item.theme;
  document.getElementById("legend-name").textContent = item.personality[lang];
  document.getElementById("legend-role").textContent =
    lang === "te" ? item.personality.role_te : item.personality.role_en;
  document.getElementById("subbu-story").textContent = item.subbu_story[lang];
  document.getElementById("daily-quote").textContent = '"' + item.quote[lang] + '"';

  // Portrait: Load instant Base64 SVG offline, then upgrade to real photo if online
  const imgEl = document.getElementById("legend-img");
  const fbEl = document.getElementById("legend-fallback");
  fbEl.textContent = item.personality.initials || "V";
  fbEl.style.display = "none";
  imgEl.style.display = "block";
  imgEl.src = item.personality.image_url;

  if (item.personality.web_image_url && navigator.onLine) {
    const realImg = new Image();
    realImg.onload = () => {
      imgEl.src = item.personality.web_image_url;
    };
    realImg.src = item.personality.web_image_url;
  }

  // Morning Confidence vs. Night Peace Reflection
  if (isNight) {
    document.getElementById("focus-label").textContent =
      lang === "te" ? "నిద్రపోయే ముందు ప్రశాంత ఆలోచన:" : "Night Peace Reflection:";
    document.getElementById("focus-text").textContent = item.night_reflection[lang];
    document.getElementById("mode-btn").textContent = "☀️ Morning";
  } else {
    document.getElementById("focus-label").textContent =
      lang === "te" ? "నేటి ఆత్మవిశ్వాస అడుగు:" : "Morning Confidence Boost:";
    document.getElementById("focus-text").textContent = item.daily_takeaway[lang];
    document.getElementById("mode-btn").textContent = "🌙 Night";
  }

  document.querySelectorAll(".cal-cell").forEach(cell => {
    cell.classList.toggle("active-day", Number(cell.dataset.day) === currentDay);
  });
}

// 6. Render Calendar, Quotes & Stories Tabs
function renderLists() {
  const calGrid = document.getElementById("calendar-grid");
  const qList = document.getElementById("quotes-list");
  const sList = document.getElementById("stories-list");
  calGrid.innerHTML = "";
  qList.innerHTML = "";
  sList.innerHTML = "";

  daysData.forEach(item => {
    const cell = document.createElement("div");
    cell.className = "cal-cell" + (item.day === currentDay ? " active-day" : "");
    cell.dataset.day = item.day;
    cell.textContent = item.day;
    cell.onclick = () => {
      stopSpeech();
      renderDay(item.day);
      switchTab("home", document.querySelector(".nav-item"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    calGrid.appendChild(cell);

    const qCard = document.createElement("div");
    qCard.className = "stack-item";
    qCard.innerHTML =
      "<strong>Day " + item.day + " • " + item.personality[currentLang] + "</strong>" +
      '<p style="margin-top:6px;">"' + item.quote[currentLang] + '"</p>';
    qCard.onclick = () => {
      renderDay(item.day);
      switchTab("home", document.querySelector(".nav-item"));
    };
    qList.appendChild(qCard);

    const sCard = document.createElement("div");
    sCard.className = "stack-item";
    sCard.innerHTML =
      "<strong>Day " + item.day + " • " + item.personality[currentLang] + "</strong>" +
      '<p style="margin-top:6px;">' + item.subbu_story[currentLang] + "</p>";
    sCard.onclick = () => {
      renderDay(item.day);
      switchTab("home", document.querySelector(".nav-item"));
    };
    sList.appendChild(sCard);
  });
}

// 7. Toggle English / Telugu Language
function toggleLanguage() {
  stopSpeech();
  currentLang = currentLang === "en" ? "te" : "en";
  document.getElementById("lang-btn").textContent =
    currentLang === "en" ? "తెలుగు" : "English";
  document.getElementById("app-tagline").textContent =
    currentLang === "te"
      ? "ఉదయం ఆత్మవిశ్వాసంతో మొదలవ్వాలి. రాత్రి ప్రశాంతతతో ముగియాలి."
      : "Start your morning with confidence. End your night with peace.";
  document.getElementById("play-btn").textContent =
    currentLang === "te" ? "🔊 సూరి & సుబ్బు మాటలు వినండి" : "🔊 Listen to Suri & Subbu";

  updateClock();
  renderDay(currentDay);
  renderLists();
}

// 8. Toggle Morning / Night Mode
function toggleDayNight() {
  stopSpeech();
  isNight = !isNight;
  document.body.classList.toggle("night-mode", isNight);
  renderDay(currentDay);
}

// 9. Built-In Offline Two-Voice Speech (Suri & Subbu)
function speakEpisode() {
  stopSpeech();
  if (!("speechSynthesis" in window)) return;

  const item = daysData.find(d => d.day === currentDay) || daysData[0];
  const lang = currentLang;
  const voiceLang = lang === "te" ? "te-IN" : "en-IN";
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice =
    voices.find(v => v.lang.toLowerCase().includes(lang === "te" ? "te" : "en-in")) ||
Good catch—there are two syntax bugs in your pasted code where backticks (`) got stripped out during copy-pasting. Without those backticks, the JavaScript file will fail to run.

The Two Mistakes to Fix

1. In speakEpisode() (around line 217):
	• Broken: ${item.personality[lang]}. ${item.subbu_story[lang]}. ${item.quote[lang]}
	• Fixed (add backticks): `${item.personality[lang]}. ${item.subbu_story[lang]}. ${item.quote[lang]}`
2. In switchTab() (around line 239):
	• Broken: document.getElementById(tab-${tabName}).classList.add("active");
	• Fixed (add backticks): document.getElementById(`tab-${tabName}`).classList.add("active");
3. Optional Improvement in fallbackData:
	• Change "web_image_url": "https://wikimedia.org" to "web_image_url": "" so it doesn't try to load a webpage URL as an image when q1.json isn't loaded yet.

Clean, Corrected app.js (Zero Backticks Needed—100% Copy-Paste Safe)

To prevent backticks from ever getting stripped again, here is the exact corrected app.js using standard + string joining instead of backticks:
javascript
let currentLang = "en";
let isNight = false;
let currentDay = 1;
let daysData = [];

// Starter fallback entry if data files are still loading
const fallbackData = [
  {
    day: 1,
    theme: "Dreams & Action",
    personality: {
      en: "Dr. A.P.J. Abdul Kalam",
      te: "డా. ఎ.పి.జె. అబ్దుల్ కలాం",
      role_en: "Aerospace Scientist & 11th President of India",
      role_te: "అంతరిక్ష శాస్త్రవేత్త & భారత 11వ రాష్ట్రపతి",
      image_url: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIj48Y2lyY2xlIGN4PSI2MCIgY3k9IjYwIiByPSI1OCIgZmlsbD0iIzFkNWI2NCIgc3Ryb2tlPSIjYzU5YjI3IiBzdHJva2Utd2lkdGg9IjQiLz48dGV4dCB4PSI1MCUiIHk9IjU0JSIgZm9udC1mYW1pbHk9InN5c3RlbS11aSxzYW5zLXNlcmlmIiBmb250LXNpemU9IjMxIiBmb250LXdlaWdodD0iODAwIiBmaWxsPSIjZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIj5BUEo8L3RleHQ+PC9zdmc+",
      web_image_url: "",
      initials: "APJ"
    },
    suri_intro: {
      en: "Good morning, friend! Have you ever looked at a big dream and wondered where to take your very first step?",
      te: "శుభోదయం నేస్తమా! ఎప్పుడైనా ఒక పెద్ద లక్ష్యాన్ని చూసి, అసలు మొదటి అడుగు ఎక్కడి నుండి వేయాలని ఆలోచించావా?"
    },
    subbu_story: {
      en: "Dr. Kalam began his journey selling newspapers as a young boy, yet his curiosity and daily discipline led him to build India's space rockets and inspire millions.",
      te: "కలాం గారు చిన్నతనంలో వార్తాపత్రికలు అమ్మే స్థాయి నుండి తన ఆసక్తి మరియు రోజువారీ క్రమశిక్షణతో భారతదేశపు రాకెట్లను నిర్మించే స్థాయికి ఎదిగి కోట్లాది మందికి స్ఫూర్తినిచ్చారు."
    },
    quote: {
      en: "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.",
      te: "కలలు కనండి, కలలు కనండి, కలలు కనండి. కలలు ఆలోచనలుగా మారుతాయి మరియు ఆలోచనలు పనులుగా మారుతాయి."
    },
    daily_takeaway: {
      en: "Don't wait for the perfect moment—take one focused, practical step toward your goal today.",
      te: "సరైన సమయం కోసం వేచి చూడకండి—ఈరోజే మీ లక్ష్యం వైపు ఒక చిన్న, స్థిరమైన అడుగు వేయండి."
    },
    night_reflection: {
      en: "Before you sleep tonight, ask yourself: What one action did I take today that my future self will thank me for?",
      te: "ఈ రాత్రి నిద్రపోయే ముందు మిమ్మల్ని మీరు అడుగుకోండి: భవిష్యత్తులో నేను గర్వపడేలా ఈరోజు నేను చేసిన ఒక్క మంచి పని ఏమిటి?"
    }
  }
];

// 1. Live Date & Time Clock
function updateClock() {
  const now = new Date();
  const dateEl = document.getElementById("live-date");
  const timeEl = document.getElementById("live-time");
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString(
      currentLang === "te" ? "te-IN" : "en-IN",
      { weekday: "long", month: "short", day: "numeric", year: "numeric" }
    );
  }
  if (timeEl) {
    timeEl.textContent = now.toLocaleTimeString("en-IN");
  }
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

// 3. Track Visited Days Streak Locally
function updateVisitStats() {
  try {
    const todayKey = new Date().toDateString();
    let visited = JSON.parse(localStorage.getItem("valiass_visited_days") || "[]");
    if (!visited.includes(todayKey)) {
      visited.push(todayKey);
      localStorage.setItem("valiass_visited_days", JSON.stringify(visited));
    }
    const streakEl = document.getElementById("stat-streak");
    if (streakEl) streakEl.textContent = visited.length;
  } catch (e) {
    // Ignore storage errors in private browsing
  }
}

// 4. Load All 4 Quarterly JSON Files (q1.json to q4.json)
async function initApp() {
  updateClock();
  updateVisitStats();

  if (new Date().getHours() >= 19) {
    isNight = true;
    document.body.classList.add("night-mode");
  }

  const quarterFiles = [
    "data/q1.json",
    "data/q2.json",
    "data/q3.json",
    "data/q4.json"
  ];
  let loadedDays = [];

  for (const file of quarterFiles) {
    try {
      const res = await fetch(file);
      if (res.ok) {
        const chunk = await res.json();
        loadedDays = loadedDays.concat(chunk);
      }
    } catch (e) {
      // Safely skip quarterly files not created yet
    }
  }

  daysData = loadedDays.length > 0 ? loadedDays : fallbackData;

  const todayIndex = getDayOfYear();
  currentDay = daysData.find(d => d.day === todayIndex) ? todayIndex : daysData[0].day;

  renderDay(currentDay);
  renderLists();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

// 5. Render Active Day on Home Screen
function renderDay(dayNum) {
  currentDay = dayNum;
  const item = daysData.find(d => d.day === dayNum) || daysData[0];
  const lang = currentLang;

  document.getElementById("day-number").textContent = "DAY " + item.day + " / 365";
  document.getElementById("stat-day").textContent = item.day;
  document.getElementById("welcome-heading").textContent =
    lang === "te" ? "స్వాగతం నేస్తమా!" : "Welcome, Friend!";
  document.getElementById("suri-intro").textContent = item.suri_intro[lang];
  document.getElementById("theme-chip").textContent = item.theme;
  document.getElementById("legend-name").textContent = item.personality[lang];
  document.getElementById("legend-role").textContent =
    lang === "te" ? item.personality.role_te : item.personality.role_en;
  document.getElementById("subbu-story").textContent = item.subbu_story[lang];
  document.getElementById("daily-quote").textContent = '"' + item.quote[lang] + '"';

  // Portrait: Load instant Base64 SVG offline, then upgrade to real photo if online
  const imgEl = document.getElementById("legend-img");
  const fbEl = document.getElementById("legend-fallback");
  fbEl.textContent = item.personality.initials || "V";
  fbEl.style.display = "none";
  imgEl.style.display = "block";
  imgEl.src = item.personality.image_url;

  if (item.personality.web_image_url && navigator.onLine) {
    const realImg = new Image();
    realImg.onload = () => {
      imgEl.src = item.personality.web_image_url;
    };
    realImg.src = item.personality.web_image_url;
  }

  // Morning Confidence vs. Night Peace Reflection
  if (isNight) {
    document.getElementById("focus-label").textContent =
      lang === "te" ? "నిద్రపోయే ముందు ప్రశాంత ఆలోచన:" : "Night Peace Reflection:";
    document.getElementById("focus-text").textContent = item.night_reflection[lang];
    document.getElementById("mode-btn").textContent = "☀️ Morning";
  } else {
    document.getElementById("focus-label").textContent =
      lang === "te" ? "నేటి ఆత్మవిశ్వాస అడుగు:" : "Morning Confidence Boost:";
    document.getElementById("focus-text").textContent = item.daily_takeaway[lang];
    document.getElementById("mode-btn").textContent = "🌙 Night";
  }

  document.querySelectorAll(".cal-cell").forEach(cell => {
    cell.classList.toggle("active-day", Number(cell.dataset.day) === currentDay);
  });
}

// 6. Render Calendar, Quotes & Stories Tabs
function renderLists() {
  const calGrid = document.getElementById("calendar-grid");
  const qList = document.getElementById("quotes-list");
  const sList = document.getElementById("stories-list");
  calGrid.innerHTML = "";
  qList.innerHTML = "";
  sList.innerHTML = "";

  daysData.forEach(item => {
    const cell = document.createElement("div");
    cell.className = "cal-cell" + (item.day === currentDay ? " active-day" : "");
    cell.dataset.day = item.day;
    cell.textContent = item.day;
    cell.onclick = () => {
      stopSpeech();
      renderDay(item.day);
      switchTab("home", document.querySelector(".nav-item"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    calGrid.appendChild(cell);

    const qCard = document.createElement("div");
    qCard.className = "stack-item";
    qCard.innerHTML =
      "<strong>Day " + item.day + " • " + item.personality[currentLang] + "</strong>" +
      '<p style="margin-top:6px;">"' + item.quote[currentLang] + '"</p>';
    qCard.onclick = () => {
      renderDay(item.day);
      switchTab("home", document.querySelector(".nav-item"));
    };
    qList.appendChild(qCard);

    const sCard = document.createElement("div");
    sCard.className = "stack-item";
    sCard.innerHTML =
      "<strong>Day " + item.day + " • " + item.personality[currentLang] + "</strong>" +
      '<p style="margin-top:6px;">' + item.subbu_story[currentLang] + "</p>";
    sCard.onclick = () => {
      renderDay(item.day);
      switchTab("home", document.querySelector(".nav-item"));
    };
    sList.appendChild(sCard);
  });
}

// 7. Toggle English / Telugu Language
function toggleLanguage() {
  stopSpeech();
  currentLang = currentLang === "en" ? "te" : "en";
  document.getElementById("lang-btn").textContent =
    currentLang === "en" ? "తెలుగు" : "English";
  document.getElementById("app-tagline").textContent =
    currentLang === "te"
      ? "ఉదయం ఆత్మవిశ్వాసంతో మొదలవ్వాలి. రాత్రి ప్రశాంతతతో ముగియాలి."
      : "Start your morning with confidence. End your night with peace.";
  document.getElementById("play-btn").textContent =
    currentLang === "te" ? "🔊 సూరి & సుబ్బు మాటలు వినండి" : "🔊 Listen to Suri & Subbu";

  updateClock();
  renderDay(currentDay);
  renderLists();
}

// 8. Toggle Morning / Night Mode
function toggleDayNight() {
  stopSpeech();
  isNight = !isNight;
  document.body.classList.toggle("night-mode", isNight);
  renderDay(currentDay);
}

// 9. Built-In Offline Two-Voice Speech (Suri & Subbu)
function speakEpisode() {
  stopSpeech();
  if (!("speechSynthesis" in window)) return;

  const item = daysData.find(d => d.day === currentDay) || daysData[0];
  const lang = currentLang;
  const voiceLang = lang === "te" ? "te-IN" : "en-IN";
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice =
    voices.find(v => v.lang.toLowerCase().includes(lang === "te" ? "te" : "en-in")) ||
Use code with caution.
voices.find(v => v.lang.toLowerCase().startsWith(lang));
// Suri Greeting (Brighter, slightly higher pitch)
const suriIntro = new SpeechSynthesisUtterance(item.suri_intro[lang]);
suriIntro.lang = voiceLang;
suriIntro.pitch = 1.15;
suriIntro.rate = 0.98;
if (matchedVoice) suriIntro.voice = matchedVoice;
// Subbu Hero Story + Quote (Warm, steady pitch)
const subbuText = item.personality[lang] + ". " + item.subbu_story[lang] + ". " + item.quote[lang];
const subbuStory = new SpeechSynthesisUtterance(subbuText);
subbuStory.lang = voiceLang;
subbuStory.pitch = 0.9;
subbuStory.rate = 0.95;
if (matchedVoice) subbuStory.voice = matchedVoice;
// Suri Morning Action / Night Reflection
const closingText = isNight ? item.night_reflection[lang] : item.daily_takeaway[lang];
const suriClosing = new SpeechSynthesisUtterance(closingText);
suriClosing.lang = voiceLang;
suriClosing.pitch = 1.12;
suriClosing.rate = 0.96;
if (matchedVoice) suriClosing.voice = matchedVoice;
window.speechSynthesis.speak(suriIntro);
window.speechSynthesis.speak(subbuStory);
window.speechSynthesis.speak(suriClosing);
}
function stopSpeech() {
if ("speechSynthesis" in window) {
window.speechSynthesis.cancel();
}
}
// 10. Bottom 5-Tab Navigation & Godavari Create Space Modal
function switchTab(tabName, btnEl) {
document.querySelectorAll(".tab-view").forEach(el => el.classList.remove("active"));
document.getElementById("tab-" + tabName).classList.add("active");
document.querySelectorAll(".nav-item").forEach(btn => btn.classList.remove("active"));
if (btnEl) btnEl.classList.add("active");
}
function openGIModal() {
document.getElementById("gi-modal").classList.add("open");
}
function forceCloseGIModal() {
document.getElementById("gi-modal").classList.remove("open");
}
function closeGIModal(e) {
if (e.target.id === "gi-modal") forceCloseGIModal();
}
// Preload voices on mobile browsers
if ("speechSynthesis" in window) {
window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
initApp();
// ===== Welcome Splash Screen Control =====
(function initSplashScreen() {
  const splash = document.getElementById('splashScreen');
  const enterBtn = document.getElementById('enterAppBtn');
  if (!splash) return;

  const hideSplash = () => {
    splash.classList.add('splash-hidden');
    setTimeout(() => {
      splash.remove();
    }, 500);
  };

  if (enterBtn) {
    enterBtn.addEventListener('click', hideSplash);
  }

  // Automatically dismiss after 2.6 seconds if user doesn't tap early
  setTimeout(hideSplash, 2600);
})();
