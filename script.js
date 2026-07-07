// ===============================
// MISSION OS - SAFE FIXED SCRIPT
// ===============================

// Change your PIN here
const SYSTEM_PIN = "8055";

// Storage keys
const STORAGE_KEY = "mission_os_data_v1";
const STRENGTH_KEY = "mission_strength_data_v1";

// Small helper
function getEl(id) {
  return document.getElementById(id);
}

// Main elements
const lockScreen = getEl("lockScreen");
const mainApp = getEl("mainApp");
const pinInput = getEl("pinInput");
const unlockBtn = getEl("unlockBtn");
const pinMessage = getEl("pinMessage");
const lockBtn = getEl("lockBtn");

const liveDate = getEl("liveDate");
const greetingText = getEl("greetingText");
const nextTaskText = getEl("nextTaskText");

const missionInput = getEl("missionInput");
const dreamInput = getEl("dreamInput");
const notesInput = getEl("notesInput");

const scoreNumber = getEl("scoreNumber");
const largeScore = getEl("largeScore");
const progressFill = getEl("progressFill");
const resetBtn = getEl("resetBtn");

// Routine items
const routineItems = [
  "Wake up around 7:00 AM",
  "Fresh up and start the day",
  "Follow food plan correctly",
  "Do today’s main mission",
  "Avoid wasting too much time",
  "Sleep around 10:30–11:00 PM"
];

// Food timing
const foodItems = [
  { time: "7:30 AM", title: "Breakfast" },
  { time: "10:30 AM", title: "Meal 2" },
  { time: "1:00 PM", title: "Lunch" },
  { time: "4:00 PM", title: "Pre-workout meal" },
  { time: "5:00–6:00 PM", title: "Workout" },
  { time: "7:00 PM", title: "Post-workout meal" },
  { time: "10:00 PM", title: "Meal 6" },
  { time: "10:30–11:00 PM", title: "Sleep" }
];

// Study goals
const studyItems = [
  "Excel practice",
  "English speaking practice",
  "English writing practice",
  "Computer skills practice",
  "Exam / skill study"
];

// Workout items
const isSunday = new Date().getDay() === 0;

const workoutItems = isSunday
  ? [
      "Sunday rest day",
      "Light stretching",
      "Prepare next workout plan"
    ]
  : [
      "Warm-up",
      "Push-up practice",
      "Strength workout",
      "Grip / forearm practice",
      "Stretching after workout"
    ];

// Career goals
const careerItems = [
  "Improve business communication",
  "Improve interview confidence",
  "Learn job-related computer skills",
  "Career planning step",
  "Exam progress"
];

// Date key
function getTodayKey() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return year + "-" + month + "-" + day;
}

// Main saved data
let appData = {
  mission: "",
  dreams: "",
  notes: "",
  checks: {},
  lastDate: getTodayKey()
};

let appStarted = false;

// Load data
function loadData() {
  const todayKey = getTodayKey();
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (savedData) {
    try {
      const parsedData = JSON.parse(savedData);

      appData = {
        mission: parsedData.mission || "",
        dreams: parsedData.dreams || "",
        notes: parsedData.notes || "",
        checks: parsedData.checks || {},
        lastDate: parsedData.lastDate || todayKey
      };
    } catch (error) {
      appData = {
        mission: "",
        dreams: "",
        notes: "",
        checks: {},
        lastDate: todayKey
      };
    }
  }

  // Daily reset
  if (appData.lastDate !== todayKey) {
    appData.checks = {};
    appData.mission = "";
    appData.lastDate = todayKey;
    saveData();
  }
}

// Save data
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

// Unlock system
function unlockSystem() {
  if (!pinInput || !lockScreen || !mainApp) {
    alert("Main lock elements are missing. Check index.html.");
    return;
  }

  const enteredPin = pinInput.value.trim();

  if (enteredPin === SYSTEM_PIN) {
    lockScreen.classList.add("hidden");
    mainApp.classList.remove("hidden");

    pinMessage.textContent = "";
    pinInput.value = "";

    startApp();
  } else {
    pinMessage.textContent = "Wrong PIN. Try again.";
    pinInput.value = "";
    pinInput.focus();
  }
}

// Lock system
function lockSystem() {
  if (!lockScreen || !mainApp) {
    return;
  }

  mainApp.classList.add("hidden");
  lockScreen.classList.remove("hidden");

  if (pinMessage) {
    pinMessage.textContent = "";
  }

  if (pinInput) {
    pinInput.value = "";

    setTimeout(function () {
      pinInput.focus();
    }, 100);
  }
}

// Start app
function startApp() {
  loadData();

  if (missionInput) {
    missionInput.value = appData.mission;
  }

  if (dreamInput) {
    dreamInput.value = appData.dreams;
  }

  if (notesInput) {
    notesInput.value = appData.notes;
  }

  renderChecklist("routineList", "routine", routineItems);
  renderFoodList();
  renderChecklist("studyList", "study", studyItems);
  renderChecklist("workoutList", "workout", workoutItems);
  renderChecklist("careerList", "career", careerItems);

  updateDateTime();
  updateNextTask();
  updateScore();
  updateQuickStatusCards();
  startStrengthTracker();
  createNotesToolbar();
  createTimersPanel();

  if (!appStarted) {
    setInterval(updateDateTime, 1000);
    setInterval(updateNextTask, 60000);
    setInterval(updateQuickStatusCards, 1000);
    appStarted = true;
  }
}

// Checklist render
function renderChecklist(containerId, category, items) {
  const container = getEl(containerId);

  if (!container) {
    return;
  }

  container.innerHTML = "";

  items.forEach(function (item, index) {
    const itemKey = category + "_" + index;

    const wrapper = document.createElement("label");
    wrapper.className = "check-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = appData.checks[itemKey] === true;

    const text = document.createElement("span");
    text.textContent = item;

    if (checkbox.checked) {
      wrapper.classList.add("done");
    }

    checkbox.addEventListener("change", function () {
      appData.checks[itemKey] = checkbox.checked;
      wrapper.classList.toggle("done", checkbox.checked);
      saveData();
      updateScore();
      updateQuickStatusCards();
    });

    wrapper.appendChild(checkbox);
    wrapper.appendChild(text);
    container.appendChild(wrapper);
  });
}

// Food list render
function renderFoodList() {
  const foodList = getEl("foodList");

  if (!foodList) {
    return;
  }

  foodList.innerHTML = "";

  foodItems.forEach(function (food) {
    const item = document.createElement("div");
    item.className = "timeline-item";

    item.innerHTML =
      '<div class="timeline-time">' + food.time + '</div>' +
      '<div class="timeline-title">' + food.title + '</div>';

    foodList.appendChild(item);
  });
}

// Date and greeting
function updateDateTime() {
  const now = new Date();

  if (liveDate) {
    liveDate.textContent = now.toLocaleString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  const hour = now.getHours();

  if (greetingText) {
    if (hour < 12) {
      greetingText.textContent = "Good morning";
    } else if (hour < 17) {
      greetingText.textContent = "Good afternoon";
    } else {
      greetingText.textContent = "Good evening";
    }
  }
}

// Time helper
function timeToMinutes(hour, minute) {
  return hour * 60 + minute;
}

// Next task
function updateNextTask() {
  if (!nextTaskText) {
    return;
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const schedule = [
    { minutes: timeToMinutes(7, 30), text: "Breakfast" },
    { minutes: timeToMinutes(10, 30), text: "Meal 2" },
    { minutes: timeToMinutes(13, 0), text: "Lunch" },
    { minutes: timeToMinutes(16, 0), text: "Pre-workout meal" },
    { minutes: timeToMinutes(17, 0), text: "Workout" },
    { minutes: timeToMinutes(19, 0), text: "Post-workout meal" },
    { minutes: timeToMinutes(22, 0), text: "Meal 6" },
    { minutes: timeToMinutes(22, 30), text: "Sleep preparation" }
  ];

  const next = schedule.find(function (item) {
    return item.minutes > currentMinutes;
  });

  if (next) {
    nextTaskText.textContent = "Next mission: " + next.text;
  } else {
    nextTaskText.textContent = "Day complete. Prepare for sleep and tomorrow.";
  }
}

// Discipline score
function updateScore() {
  const allScoreItems = [];

  routineItems.forEach(function (_, index) {
    allScoreItems.push("routine_" + index);
  });

  studyItems.forEach(function (_, index) {
    allScoreItems.push("study_" + index);
  });

  workoutItems.forEach(function (_, index) {
    allScoreItems.push("workout_" + index);
  });

  careerItems.forEach(function (_, index) {
    allScoreItems.push("career_" + index);
  });

  let completed = 0;

  allScoreItems.forEach(function (key) {
    if (appData.checks[key] === true) {
      completed++;
    }
  });

  const total = allScoreItems.length;
  const score = total === 0 ? 0 : Math.round((completed / total) * 100);

  if (scoreNumber) {
    scoreNumber.textContent = score + "%";
  }

  if (largeScore) {
    largeScore.textContent = score + "%";
  }

  if (progressFill) {
    progressFill.style.width = score + "%";
  }
}

// Save text areas
if (missionInput) {
  missionInput.addEventListener("input", function () {
    appData.mission = missionInput.value;
    saveData();
  });
}

if (dreamInput) {
  dreamInput.addEventListener("input", function () {
    appData.dreams = dreamInput.value;
    saveData();
  });
}

if (notesInput) {
  notesInput.addEventListener("input", function () {
    appData.notes = notesInput.value;
    saveData();
    updateNotesStatus();
  });
}

// Reset today
if (resetBtn) {
  resetBtn.addEventListener("click", function () {
    const confirmReset = confirm("Reset today's checklist and mission? Notes and dream board will stay safe.");

    if (confirmReset) {
      appData.checks = {};
      appData.mission = "";
      appData.lastDate = getTodayKey();
      saveData();
      startApp();
    }
  });
}

// Lock button events
if (unlockBtn) {
  unlockBtn.addEventListener("click", unlockSystem);
}

if (pinInput) {
  pinInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      unlockSystem();
    }
  });

  pinInput.focus();
}

if (lockBtn) {
  lockBtn.addEventListener("click", lockSystem);
}

// Sidebar active glow
const sidebarLinks = document.querySelectorAll(".sidebar-menu a");

function removeActiveSidebarLinks() {
  sidebarLinks.forEach(function (link) {
    link.classList.remove("active");
  });
}

sidebarLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    removeActiveSidebarLinks();
    link.classList.add("active");
  });
});

if (sidebarLinks.length > 0) {
  sidebarLinks[0].classList.add("active");
}

// Quick status cards
function countCompletedItems(category, totalItems) {
  let completed = 0;

  for (let i = 0; i < totalItems; i++) {
    const key = category + "_" + i;

    if (appData.checks[key] === true) {
      completed++;
    }
  }

  return completed;
}

function updateQuickStatusCards() {
  const foodStatus = getEl("foodStatus");
  const studyStatus = getEl("studyStatus");
  const workoutStatus = getEl("workoutStatus");
  const careerStatus = getEl("careerStatus");
  const todayStatus = getEl("todayStatus");

  if (!foodStatus || !studyStatus || !workoutStatus || !careerStatus || !todayStatus) {
    return;
  }

  const studyCompleted = countCompletedItems("study", studyItems.length);
  const workoutCompleted = countCompletedItems("workout", workoutItems.length);
  const careerCompleted = countCompletedItems("career", careerItems.length);

  studyStatus.textContent = studyCompleted + "/" + studyItems.length;
  workoutStatus.textContent = workoutCompleted + "/" + workoutItems.length;
  careerStatus.textContent = careerCompleted + "/" + careerItems.length;

  todayStatus.textContent = largeScore ? largeScore.textContent : "0%";

  const hour = new Date().getHours();

  if (hour < 7) {
    foodStatus.textContent = "Start Soon";
  } else if (hour < 22) {
    foodStatus.textContent = "Active";
  } else {
    foodStatus.textContent = "Complete";
  }
}

// Push-up tracker
let strengthData = {
  pushups: 0
};

function loadStrengthData() {
  const savedStrength = localStorage.getItem(STRENGTH_KEY);

  if (savedStrength) {
    try {
      const parsedStrength = JSON.parse(savedStrength);

      strengthData = {
        pushups: parsedStrength.pushups || 0
      };
    } catch (error) {
      strengthData = {
        pushups: 0
      };
    }
  }
}

function saveStrengthData() {
  localStorage.setItem(STRENGTH_KEY, JSON.stringify(strengthData));
}

function updateStrengthUI() {
  const pushupInput = getEl("pushupInput");
  const pushupValue = getEl("pushupValue");
  const pushupFill = getEl("pushupFill");

  if (!pushupInput || !pushupValue || !pushupFill) {
    return;
  }

  let pushups = Number(pushupInput.value);

  if (pushups < 0) {
    pushups = 0;
  }

  if (pushups > 30) {
    pushups = 30;
  }

  pushupInput.value = pushups;
  strengthData.pushups = pushups;

  pushupValue.textContent = pushups + "/30";
  pushupFill.style.width = Math.round((pushups / 30) * 100) + "%";

  saveStrengthData();
}

function startStrengthTracker() {
  const pushupInput = getEl("pushupInput");

  if (!pushupInput) {
    return;
  }

  loadStrengthData();

  pushupInput.value = strengthData.pushups || 0;

  updateStrengthUI();

  if (!pushupInput.dataset.ready) {
    pushupInput.addEventListener("input", updateStrengthUI);
    pushupInput.dataset.ready = "true";
  }
}

// Search bar
const searchableSections = [
  { id: "homeSection", label: "Home", words: ["home", "dashboard", "main"] },
  { id: "missionSection", label: "Today’s Mission", words: ["today", "mission", "aim", "goal"] },
  { id: "routineSection", label: "Daily Routine", words: ["routine", "daily", "wake", "sleep"] },
  { id: "foodSection", label: "Food Timing", words: ["food", "meal", "breakfast", "lunch", "timing"] },
  { id: "studySection", label: "Study Tracker", words: ["study", "excel", "english", "computer", "exam"] },
  { id: "workoutSection", label: "Workout Tracker", words: ["workout", "exercise", "training"] },
  { id: "strengthSection", label: "Strength Mission", words: ["strength", "pushup", "push-up", "fitness"] },
  { id: "careerSection", label: "Career Tracker", words: ["career", "job", "interview", "communication"] },
  { id: "dreamSection", label: "Dream Board", words: ["dream", "future", "target"] },
  { id: "notesSection", label: "Private Notes", words: ["notes", "private", "writing"] },
  { id: "scoreSection", label: "Discipline Score", words: ["score", "discipline", "progress"] }
];

function clearSearchHighlight() {
  document.querySelectorAll(".search-highlight").forEach(function (item) {
    item.classList.remove("search-highlight");
  });
}

function runSectionSearch() {
  const sectionSearch = getEl("sectionSearch");
  const searchMessage = getEl("searchMessage");

  if (!sectionSearch) {
    return;
  }

  const query = sectionSearch.value.trim().toLowerCase();

  clearSearchHighlight();

  if (query === "") {
    if (searchMessage) {
      searchMessage.textContent = "Type something to search.";
    }
    return;
  }

  const found = searchableSections.find(function (section) {
    return section.words.some(function (word) {
      return word.includes(query) || query.includes(word);
    });
  });

  if (!found) {
    if (searchMessage) {
      searchMessage.textContent = "No section found for: " + query;
    }
    return;
  }

  const target = getEl(found.id);

  if (target) {
    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    target.classList.add("search-highlight");

    if (searchMessage) {
      searchMessage.textContent = "Opened: " + found.label;
    }

    setTimeout(function () {
      target.classList.remove("search-highlight");
    }, 1800);
  }
}

const searchBtn = getEl("searchBtn");
const sectionSearch = getEl("sectionSearch");

if (searchBtn) {
  searchBtn.addEventListener("click", runSectionSearch);
}

if (sectionSearch) {
  sectionSearch.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      runSectionSearch();
    }
  });
}

// Go up button
const goTopBtn = getEl("goTopBtn");

if (goTopBtn) {
  window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
      goTopBtn.classList.add("show");
    } else {
      goTopBtn.classList.remove("show");
    }
  });

  goTopBtn.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

// Notes toolbar
function createNotesToolbar() {
  const notesSection = getEl("notesSection");
  const notesInputBox = getEl("notesInput");

  if (!notesSection || !notesInputBox || getEl("notesToolbar")) {
    return;
  }

  const toolbar = document.createElement("div");
  toolbar.id = "notesToolbar";
  toolbar.className = "notes-toolbar";

  toolbar.innerHTML =
    '<div id="notesStatus" class="notes-status">Notes ready</div>' +
    '<div class="notes-toolbar-actions">' +
      '<button id="notesFocusBtn">Focus Notes</button>' +
      '<button id="clearNotesBtn" class="clear-notes-btn">Clear Notes</button>' +
    '</div>';

  notesInputBox.parentNode.insertBefore(toolbar, notesInputBox);

  const notesFocusBtn = getEl("notesFocusBtn");
  const clearNotesBtn = getEl("clearNotesBtn");

  if (notesFocusBtn) {
    notesFocusBtn.addEventListener("click", function () {
      document.body.classList.toggle("notes-focus-mode");

      if (document.body.classList.contains("notes-focus-mode")) {
        notesFocusBtn.textContent = "Normal Notes";
        notesSection.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      } else {
        notesFocusBtn.textContent = "Focus Notes";
      }
    });
  }

  if (clearNotesBtn) {
    clearNotesBtn.addEventListener("click", function () {
      const confirmClear = confirm("Clear private notes?");

      if (confirmClear) {
        notesInputBox.value = "";
        appData.notes = "";
        saveData();
        updateNotesStatus();
      }
    });
  }

  updateNotesStatus();
}

function updateNotesStatus() {
  const notesStatus = getEl("notesStatus");
  const notesInputBox = getEl("notesInput");

  if (!notesStatus || !notesInputBox) {
    return;
  }

  const text = notesInputBox.value;
  const chars = text.length;
  const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;

  notesStatus.textContent = words + " words • " + chars + " characters • Saved locally";
}

// Timers
function createTimersPanel() {
  if (getEl("focusTimerPanel")) {
    return;
  }

  const strengthSection = getEl("strengthSection");

  if (!strengthSection) {
    return;
  }

  const panel = document.createElement("section");
  panel.id = "focusTimerPanel";
  panel.className = "focus-timer-panel";

  panel.innerHTML =
    '<div class="timer-card">' +
      '<h2>Study Timer</h2>' +
      '<p>25-minute focus session.</p>' +
      '<div id="studyTimerDisplay" class="timer-display">25:00</div>' +
      '<div class="timer-actions">' +
        '<button id="studyStartBtn">Start</button>' +
        '<button id="studyPauseBtn">Pause</button>' +
        '<button id="studyResetBtn" class="reset-timer">Reset</button>' +
      '</div>' +
    '</div>' +

    '<div class="timer-card">' +
      '<h2>Workout Timer</h2>' +
      '<p>45-minute training block.</p>' +
      '<div id="workoutTimerDisplay" class="timer-display">45:00</div>' +
      '<div class="timer-actions">' +
        '<button id="workoutStartBtn">Start</button>' +
        '<button id="workoutPauseBtn">Pause</button>' +
        '<button id="workoutResetBtn" class="reset-timer">Reset</button>' +
      '</div>' +
    '</div>';

  strengthSection.parentNode.insertBefore(panel, strengthSection);

  setupTimer("studyTimerDisplay", "studyStartBtn", "studyPauseBtn", "studyResetBtn", 25);
  setupTimer("workoutTimerDisplay", "workoutStartBtn", "workoutPauseBtn", "workoutResetBtn", 45);
}

function setupTimer(displayId, startId, pauseId, resetId, minutes) {
  const display = getEl(displayId);
  const startBtn = getEl(startId);
  const pauseBtn = getEl(pauseId);
  const resetBtnLocal = getEl(resetId);

  if (!display || !startBtn || !pauseBtn || !resetBtnLocal) {
    return;
  }

  let totalSeconds = minutes * 60;
  let remaining = totalSeconds;
  let timer = null;

  function updateDisplay() {
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;

    display.textContent =
      String(mins).padStart(2, "0") + ":" +
      String(secs).padStart(2, "0");
  }

  startBtn.addEventListener("click", function () {
    if (timer) {
      return;
    }

    timer = setInterval(function () {
      remaining--;

      if (remaining <= 0) {
        remaining = 0;
        clearInterval(timer);
        timer = null;
        alert("Timer complete.");
      }

      updateDisplay();
    }, 1000);
  });

  pauseBtn.addEventListener("click", function () {
    clearInterval(timer);
    timer = null;
  });

  resetBtnLocal.addEventListener("click", function () {
    clearInterval(timer);
    timer = null;
    remaining = totalSeconds;
    updateDisplay();
  });

  updateDisplay();
}

// Keyboard shortcuts
document.addEventListener("keydown", function (event) {
  const activeTag = document.activeElement.tagName.toLowerCase();
  const userIsTyping = activeTag === "input" || activeTag === "textarea";

  if (event.key === "/" && !userIsTyping) {
    if (sectionSearch && mainApp && !mainApp.classList.contains("hidden")) {
      event.preventDefault();
      sectionSearch.focus();
    }
  }

  if (event.key === "Escape" && !userIsTyping) {
    if (mainApp && !mainApp.classList.contains("hidden")) {
      lockSystem();
    }
  }
});