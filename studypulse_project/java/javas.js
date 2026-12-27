
var isDark = false;
var currentPage = "home";
var nextCourseId = 3;
var nextTaskId = 4;
var nextFlipId = 4;
var taskFilter = "all";

var studentProfile = {
  name: "",
  major: "",
  uniId: "",
  year: "2nd Year",
  email: "",
  phone: ""
};

var courses = [
  { id: 1, name: "I2201 Web Development", credits: 3, hasLab: true, lab: 88, partial: 76, finalScore: 84 },
  { id: 2, name: "I2202 Algorithms", credits: 4, hasLab: false, lab: 0, partial: 72, finalScore: 80 }
];

var tasks = [
  {
    id: 1,
    name: "Review JavaScript Variables & Operators",
    links: ["https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"],
    pdfs: ["Claude_JavaScript_Course_Notes_Redesigned.pdf"],
    done: true
  },
  {
    id: 2,
    name: "Practice Form Validation (Section 34)",
    links: [],
    pdfs: ["Form_Validation_Checklist.pdf"],
    done: false
  },
  {
    id: 3,
    name: "Prepare Lab Exercise Submission",
    links: ["https://developer.mozilla.org/en-US/docs/Web/CSS"],
    pdfs: ["I2201_Lab_Sheet.pdf"],
    done: false
  }
];

var flipCards = [
  {
    id: 1,
    topic: "I2201 JS",
    question: "Which function converts a text string into a whole integer?",
    answer: "parseInt()"
  },
  {
    id: 2,
    topic: "I2201 JS",
    question: "In Section 34 validation, what does indexOf('@') return if '@' is missing?",
    answer: "-1"
  },
  {
    id: 3,
    topic: "I2201 CSS/JS",
    question: "What CSS property stops padding and border from widening an inline-block card?",
    answer: "box-sizing: border-box;"
  }
];

var flipIndex = 0;
var isFlipped = false;
var flipAnswered = {};
var latestQuizAccuracy = null;

/* Timer State */
var timerIntervalId = null;
var timerMode = "pomodoro";
var timerPhase = "focus";
var timerSeconds = 25 * 60;
var timerRunning = false;
var focusSessions = 0;

/* =====================================================================
 *  SHARED (ALL PAGES) — Save & Load Data (localStorage)
 * ===================================================================== */
function saveState() {
  try {
    var payload = {
      isDark: isDark,
      studentProfile: studentProfile,
      courses: courses,
      tasks: tasks,
      flipCards: flipCards,
      focusSessions: focusSessions,
      latestQuizAccuracy: latestQuizAccuracy,
      nextCourseId: nextCourseId,
      nextTaskId: nextTaskId,
      nextFlipId: nextFlipId
    };
    localStorage.setItem("studypulse_state_v1", JSON.stringify(payload));
  } catch (err) {
    /* Ignore storage errors in restricted previews */
  }
}

function loadState() {
  try {
    var raw = localStorage.getItem("studypulse_state_v1");
    if (raw) {
      var data = JSON.parse(raw);
      if (typeof data.isDark === "boolean") { isDark = data.isDark; }
      if (data.studentProfile) { studentProfile = data.studentProfile; }
      if (data.courses) { courses = data.courses; }
      if (data.tasks) { tasks = data.tasks; }
      if (data.flipCards) { flipCards = data.flipCards; }
      if (typeof data.focusSessions === "number") { focusSessions = data.focusSessions; }
      if (typeof data.latestQuizAccuracy === "number") { latestQuizAccuracy = data.latestQuizAccuracy; }
      if (data.nextCourseId) { nextCourseId = data.nextCourseId; }
      if (data.nextTaskId) { nextTaskId = data.nextTaskId; }
      if (data.nextFlipId) { nextFlipId = data.nextFlipId; }
    }
  } catch (err) {
    /* Ignore storage errors */
  }
}

/* =====================================================================
 *  SHARED (ALL PAGES) — Utility Helpers (escapeHtml, messages, digits)
 * ===================================================================== */
function escapeHtml(text) {
  var s = String(text);
  s = s.replace(/&/g, "&amp;");
  s = s.replace(/</g, "&lt;");
  s = s.replace(/>/g, "&gt;");
  s = s.replace(/"/g, "&quot;");
  s = s.replace(/'/g, "&#39;");
  return s;
}

function showMsg(id, text, type) {
  var el = document.getElementById(id);
  if (!el) { return; }
  el.innerHTML = escapeHtml(text);
  el.className = "msg-box msg-" + type;
}

function hideMsg(id) {
  var el = document.getElementById(id);
  if (!el) { return; }
  el.className = "msg-box";
  el.innerHTML = "";
}

function isAllDigits(str) {
  if (str === "") { return false; }
  var i;
  var ch;
  for (i = 0; i < str.length; i++) {
    ch = str.charAt(i);
    if (ch < "0" || ch > "9") {
      return false;
    }
  }
  return true;
}

/* =====================================================================
 *  SHARED (ALL PAGES) — Per-Page onload Initializers
 * ===================================================================== */
function initCommon() {
  loadState();
  applyTheme();
}

function initHomePage() {
  initCommon();
  showDategreeting();
  updateHomeStats();
}

function initGradesPage() {
  initCommon();
  renderGrades();
}

function initTasksPage() {
  initCommon();
  renderTasks();
}

function initTimerPage() {
  initCommon();
  renderTimerDisplay();
}

function initFlipPage() {
  initCommon();
  renderFlipQuiz();
}

function initProfilePage() {
  initCommon();
  renderProfileSummary();
}

/* =====================================================================
 *  PAGE 1: HOME (index.html) — Greeting, Date & Dark Mode Theme
 * ===================================================================== */
function showDategreeting() {
  var now = new Date();
  var hour = now.getHours();
  var min = now.getMinutes();
  var day = now.getDate();
  var month = now.getMonth() + 1;
  var year = now.getFullYear();

  var minFormat;
  if (min < 10) {
    minFormat = "0" + min;
  } else {
    minFormat = "" + min;
  }

  var dayFormat;
  if (day < 10) {
    dayFormat = "0" + day;
  } else {
    dayFormat = "" + day;
  }

  var monthFormat;
  if (month < 10) {
    monthFormat = "0" + month;
  } else {
    monthFormat = "" + month;
  }

  var who = "STUDENTS";
  if (studentProfile.name !== "") {
    who = studentProfile.name.toUpperCase();
  }

  var greeting;
  if (hour < 12) {
    greeting = "GOOD MORNING, " + who + "!";
  } else if (hour < 18) {
    greeting = "GOOD AFTERNOON, " + who + "!";
  } else {
    greeting = "GOOD EVENING, " + who + "!";
  }

  document.getElementById("greetingtext").innerHTML = escapeHtml(greeting);
  document.getElementById("dateText").innerHTML = "Today is: " + dayFormat + "/" + monthFormat + "/" + year + " &bull; " + hour + ":" + minFormat;
}

function applyTheme() {
  var body = document.getElementById("pageBody");
  var btn1 = document.getElementById("themeBtn");
  var btn2 = document.getElementById("headerThemeBtn");
  if (isDark) {
    body.className = "dark-mode";
    if (btn1) { btn1.value = "Light mode"; }
    if (btn2) { btn2.value = "Light mode"; }
  } else {
    body.className = "";
    if (btn1) { btn1.value = "Dark mode"; }
    if (btn2) { btn2.value = "Dark mode"; }
  }
}

function toggleTheme() {
  if (isDark) {
    isDark = false;
  } else {
    isDark = true;
  }
  applyTheme();
  saveState();
}

/* =====================================================================
 *  SHARED (OPTIONAL) — Single-Page Tab Switcher Helper
 * ===================================================================== */
function showPage(pageName) {
  var pages = ["home", "grades", "tasks", "timer", "flip", "profile"];
  var i;
  var p;
  for (i = 0; i < pages.length; i++) {
    p = pages[i];
    var section = document.getElementById("page-" + p);
    var navBtn = document.getElementById("nav-" + p);
    if (p === pageName) {
      section.className = "page-section active-page";
      navBtn.className = "nav-link active";
    } else {
      section.className = "page-section";
      navBtn.className = "nav-link";
    }
  }
  currentPage = pageName;
  if (pageName === "home") {
    showDategreeting();
    updateHomeStats();
  }
}

/* =====================================================================
 *  PAGE 1: HOME (index.html) — 4 Live Stat Cards Sync
 * ===================================================================== */
function updateHomeStats() {
  if (!document.getElementById("home-avg")) { return; }
  var avgInfo = calculateWeightedAverage();
  document.getElementById("home-avg").innerHTML = avgInfo.avg.toFixed(1);

  var doneCount = 0;
  var i;
  for (i = 0; i < tasks.length; i++) {
    if (tasks[i].done) {
      doneCount = doneCount + 1;
    }
  }
  var remCount = tasks.length - doneCount;

  document.getElementById("home-done-tasks").innerHTML = doneCount;
  document.getElementById("home-rem-tasks").innerHTML = remCount;
  document.getElementById("home-sessions").innerHTML = focusSessions;
}

/* =====================================================================
 *  PAGE 1: HOME (index.html) — Contact Us Form Validation
 * ===================================================================== */
function submitContactForm() {
  var name = document.contactForm.contactName.value.trim();
  var email = document.contactForm.contactEmail.value.trim();
  var msg = document.contactForm.contactMessage.value.trim();

  if (name === "") {
    showMsg("contactMsg", "Please enter your name.", "error");
    document.contactForm.contactName.focus();
    return false;
  }
  if (email === "" || email.indexOf("@") === -1 || email.indexOf(".") === -1) {
    showMsg("contactMsg", "Please enter a valid email address.", "error");
    document.contactForm.contactEmail.focus();
    return false;
  }
  if (msg === "") {
    showMsg("contactMsg", "Please write a short message before sending.", "error");
    document.contactForm.contactMessage.focus();
    return false;
  }

  showMsg("contactMsg", "Thanks, " + name + "! Your message has been received.", "success");
  document.contactForm.reset();
  return false;
}

/* =====================================================================
 *  PAGE 2: AVERAGE GRADE (grades.html) — Course Avg & Lab Weighting
 * ===================================================================== */
function toggleLabField() {
  var cb = document.getElementById("hasLabCheckbox");
  var labGroup = document.getElementById("labScoreGroup");
  if (cb.checked) {
    labGroup.style.display = "block";
  } else {
    labGroup.style.display = "none";
    document.getElementById("labScore").value = "";
  }
}

function computeCourseAverage(c) {
  /* Default: 30% Partial + 70% Final. With Lab: 25% Lab + 25% Partial + 50% Final */
  if (c.hasLab) {
    return (c.lab * 0.25) + (c.partial * 0.25) + (c.finalScore * 0.50);
  }
  return (c.partial * 0.30) + (c.finalScore * 0.70);
}

function calculateWeightedAverage() {
  var totalCredits = 0;
  var weightedSum = 0;
  var i;
  var c;
  for (i = 0; i < courses.length; i++) {
    c = courses[i];
    weightedSum = weightedSum + (computeCourseAverage(c) * c.credits);
    totalCredits = totalCredits + c.credits;
  }
  var avg = 0;
  if (totalCredits > 0) {
    avg = weightedSum / totalCredits;
  }
  return { avg: avg, totalCredits: totalCredits };
}

function addCourse() {
  var name = document.gradeForm.courseName.value.trim();
  var credits = parseFloat(document.gradeForm.courseCredits.value);
  var partial = parseFloat(document.gradeForm.partialScore.value);
  var finalScore = parseFloat(document.gradeForm.finalScore.value);
  var hasLab = document.gradeForm.hasLabCheckbox.checked;
  var lab = 0;

  if (name === "") {
    showMsg("gradeMsg", "Please enter a course name.", "error");
    document.gradeForm.courseName.focus();
    return false;
  }
  if (isNaN(credits) || credits <= 0) {
    showMsg("gradeMsg", "Please enter valid credits (greater than 0).", "error");
    document.gradeForm.courseCredits.focus();
    return false;
  }
  if (isNaN(partial) || partial < 0 || partial > 100) {
    showMsg("gradeMsg", "Partial score must be between 0 and 100.", "error");
    document.gradeForm.partialScore.focus();
    return false;
  }
  if (isNaN(finalScore) || finalScore < 0 || finalScore > 100) {
    showMsg("gradeMsg", "Final score must be between 0 and 100.", "error");
    document.gradeForm.finalScore.focus();
    return false;
  }
  if (hasLab) {
    lab = parseFloat(document.gradeForm.labScore.value);
    if (isNaN(lab) || lab < 0 || lab > 100) {
      showMsg("gradeMsg", "Lab score must be between 0 and 100.", "error");
      document.gradeForm.labScore.focus();
      return false;
    }
  }

  courses.push({
    id: nextCourseId,
    name: name,
    credits: credits,
    hasLab: hasLab,
    lab: lab,
    partial: partial,
    finalScore: finalScore
  });
  nextCourseId = nextCourseId + 1;

  document.gradeForm.courseName.value = "";
  document.gradeForm.partialScore.value = "";
  document.gradeForm.finalScore.value = "";
  document.gradeForm.labScore.value = "";
  document.gradeForm.hasLabCheckbox.checked = false;
  toggleLabField();

  showMsg("gradeMsg", "Added \"" + name + "\" successfully.", "success");
  saveState();
  renderGrades();
  updateHomeStats();
  return false;
}

function deleteCourse(id) {
  var newList = [];
  var i;
  for (i = 0; i < courses.length; i++) {
    if (courses[i].id !== id) {
      newList.push(courses[i]);
    }
  }
  courses = newList;
  saveState();
  renderGrades();
  updateHomeStats();
}

function clearAllCourses() {
  courses = [];
  saveState();
  renderGrades();
  updateHomeStats();
  showMsg("gradeMsg", "All courses cleared.", "info");
}

function renderGrades() {
  var tbody = document.getElementById("gradesTableBody");
  var info = calculateWeightedAverage();

  document.getElementById("grades-weighted-avg").innerHTML = info.avg.toFixed(2);
  document.getElementById("grades-total-credits").innerHTML = info.totalCredits;
  document.getElementById("grades-course-count").innerHTML = courses.length;

  if (courses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#64748b;">No courses added yet. Use the form above to add one.</td></tr>';
    return;
  }

  var html = "";
  var i;
  var c;
  var avg;
  var weightBadge;
  var scoreText;
  var statusBadge;

  for (i = 0; i < courses.length; i++) {
    c = courses[i];
    avg = computeCourseAverage(c);

    if (c.hasLab) {
      weightBadge = '<span class="badge badge-lab">25/25/50 (Lab)</span>';
      scoreText = "L: " + c.lab + " &bull; P: " + c.partial + " &bull; F: " + c.finalScore;
    } else {
      weightBadge = '<span class="badge badge-std">30/70</span>';
      scoreText = "P: " + c.partial + " &bull; F: " + c.finalScore;
    }

    if (avg >= 50) {
      statusBadge = '<span class="badge badge-pass">Pass</span>';
    } else {
      statusBadge = '<span class="badge badge-fail">Fail</span>';
    }

    html = html + "<tr>";
    html = html + "<td><strong>" + escapeHtml(c.name) + "</strong></td>";
    html = html + "<td>" + c.credits + "</td>";
    html = html + "<td>" + weightBadge + "</td>";
    html = html + "<td>" + scoreText + "</td>";
    html = html + "<td><strong>" + avg.toFixed(1) + "</strong></td>";
    html = html + "<td>" + statusBadge + "</td>";
    html = html + '<td><input type="button" value="Delete" class="btn btn-red btn-sm" onclick="deleteCourse(' + c.id + ')" /></td>';
    html = html + "</tr>";
  }

  tbody.innerHTML = html;
}

/* =====================================================================
 *  PAGE 3: TASKS & CHECKLIST (tasks.html) — Checklist, Links, PDFs & Bar
 * ===================================================================== */
function parseCommaList(text) {
  var out = [];
  if (text.trim() === "") {
    return out;
  }
  var parts = text.split(",");
  var i;
  var item;
  for (i = 0; i < parts.length; i++) {
    item = parts[i].trim();
    if (item !== "") {
      out.push(item);
    }
  }
  return out;
}

function addTask() {
  var name = document.taskForm.taskName.value.trim();
  var linksRaw = document.taskForm.taskLinks.value;
  var pdfsRaw = document.taskForm.taskPdfs.value;

  if (name === "") {
    showMsg("taskMsg", "Please enter a task or subject name.", "error");
    document.taskForm.taskName.focus();
    return false;
  }

  tasks.push({
    id: nextTaskId,
    name: name,
    links: parseCommaList(linksRaw),
    pdfs: parseCommaList(pdfsRaw),
    done: false
  });
  nextTaskId = nextTaskId + 1;

  document.taskForm.reset();
  showMsg("taskMsg", "Task added to your checklist!", "success");
  saveState();
  renderTasks();
  updateHomeStats();
  return false;
}

function toggleTask(id) {
  var i;
  for (i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      if (tasks[i].done) {
        tasks[i].done = false;
      } else {
        tasks[i].done = true;
      }
    }
  }
  saveState();
  renderTasks();
  updateHomeStats();
}

function deleteTask(id) {
  var newList = [];
  var i;
  for (i = 0; i < tasks.length; i++) {
    if (tasks[i].id !== id) {
      newList.push(tasks[i]);
    }
  }
  tasks = newList;
  saveState();
  renderTasks();
  updateHomeStats();
}

function setTaskFilter(filterName) {
  taskFilter = filterName;
  var buttons = ["all", "remaining", "completed"];
  var i;
  var btn;
  for (i = 0; i < buttons.length; i++) {
    btn = document.getElementById("filter-" + buttons[i]);
    if (buttons[i] === filterName) {
      btn.className = "btn btn-primary btn-sm";
    } else {
      btn.className = "btn btn-gray btn-sm";
    }
  }
  renderTasks();
}

function isSafeUrl(url) {
  var lower = url.toLowerCase();
  if (lower.indexOf("https://") === 0 || lower.indexOf("http://") === 0) {
    return true;
  }
  return false;
}

function renderTasks() {
  var doneCount = 0;
  var i;
  for (i = 0; i < tasks.length; i++) {
    if (tasks[i].done) {
      doneCount = doneCount + 1;
    }
  }

  var total = tasks.length;
  var pct = 0;
  if (total > 0) {
    pct = Math.round((doneCount / total) * 100);
  }

  document.getElementById("tasksProgressLabel").innerHTML = doneCount + " of " + total + " tasks completed";
  document.getElementById("tasksProgressPercent").innerHTML = pct + "%";
  var bar = document.getElementById("tasksProgressBar");
  bar.style.width = pct + "%";
  bar.innerHTML = pct + "%";

  if (total > 0 && doneCount === total) {
    showMsg("tasksCompleteBanner", "Awesome! All tasks are 100% completed!", "success");
  } else {
    hideMsg("tasksCompleteBanner");
  }

  var container = document.getElementById("tasksListContainer");
  var html = "";
  var shown = 0;
  var t;
  var j;
  var itemClass;
  var checkedAttr;
  var resHtml;
  var url;
  var pdf;

  for (i = 0; i < tasks.length; i++) {
    t = tasks[i];
    if (taskFilter === "remaining" && t.done) { continue; }
    if (taskFilter === "completed" && !t.done) { continue; }
    shown = shown + 1;

    if (t.done) {
      itemClass = "task-item done";
      checkedAttr = "checked";
    } else {
      itemClass = "task-item";
      checkedAttr = "";
    }

    resHtml = "";
    for (j = 0; j < t.links.length; j++) {
      url = t.links[j];
      if (isSafeUrl(url)) {
        resHtml = resHtml + '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" class="resource-pill">Link: ' + escapeHtml(url) + "</a>";
      } else {
        resHtml = resHtml + '<span class="resource-pill">Link: ' + escapeHtml(url) + "</span>";
      }
    }
    for (j = 0; j < t.pdfs.length; j++) {
      pdf = t.pdfs[j];
      if (isSafeUrl(pdf)) {
        resHtml = resHtml + '<a href="' + escapeHtml(pdf) + '" target="_blank" rel="noopener noreferrer" class="resource-pill pdf-pill">PDF: ' + escapeHtml(pdf) + "</a>";
      } else {
        resHtml = resHtml + '<span class="resource-pill pdf-pill">PDF: ' + escapeHtml(pdf) + "</span>";
      }
    }

    html = html + '<div class="' + itemClass + '">';
    html = html + '<div class="task-actions"><input type="button" value="Delete" class="btn btn-red btn-sm" onclick="deleteTask(' + t.id + ')" /></div>';
    html = html + '<input type="checkbox" class="task-check" ' + checkedAttr + ' onchange="toggleTask(' + t.id + ')" />';
    html = html + '<span class="task-title">' + escapeHtml(t.name) + "</span>";
    html = html + '<div class="clearfix"></div>';
    if (resHtml !== "") {
      html = html + '<div class="task-resources">' + resHtml + "</div>";
    }
    html = html + "</div>";
  }

  if (shown === 0) {
    container.innerHTML = '<p style="text-align:center; color:#64748b;">No tasks match this filter yet.</p>';
  } else {
    container.innerHTML = html;
  }
}

/* =====================================================================
 *  PAGE 4: TIMER (timer.html) — Pomodoro, Stopwatch & 52/17 Rule
 * ===================================================================== */
function formatTimerSeconds(totalSec) {
  var hrs = Math.floor(totalSec / 3600);
  var mins = Math.floor((totalSec % 3600) / 60);
  var secs = totalSec % 60;

  var mStr = "" + mins;
  if (mins < 10) { mStr = "0" + mins; }

  var sStr = "" + secs;
  if (secs < 10) { sStr = "0" + secs; }

  if (timerMode === "stopwatch" || hrs > 0) {
    var hStr = "" + hrs;
    if (hrs < 10) { hStr = "0" + hrs; }
    return hStr + ":" + mStr + ":" + sStr;
  }
  return mStr + ":" + sStr;
}

function getModeDefaultSeconds(mode, phase) {
  if (mode === "pomodoro") {
    if (phase === "focus") { return 25 * 60; }
    return 5 * 60;
  } else if (mode === "5217") {
    if (phase === "focus") { return 52 * 60; }
    return 17 * 60;
  }
  return 0;
}

function selectTimerMode(mode) {
  pauseTimer();
  timerMode = mode;
  timerPhase = "focus";
  timerSeconds = getModeDefaultSeconds(mode, "focus");

  var modes = ["pomodoro", "stopwatch", "5217"];
  var i;
  var btn;
  for (i = 0; i < modes.length; i++) {
    btn = document.getElementById("tmode-" + modes[i]);
    if (modes[i] === mode) {
      btn.className = "timer-mode-btn active-mode";
    } else {
      btn.className = "timer-mode-btn";
    }
  }

  var subToggle = document.getElementById("timerSubToggle");
  if (mode === "stopwatch") {
    subToggle.style.display = "none";
    document.getElementById("timerActiveName").innerHTML = "Stopwatch";
  } else if (mode === "5217") {
    subToggle.style.display = "block";
    document.getElementById("timerActiveName").innerHTML = "52 / 17";
  } else {
    subToggle.style.display = "block";
    document.getElementById("timerActiveName").innerHTML = "Pomodoro";
  }

  updatePhaseButtons();
  hideMsg("timerMsg");
  renderTimerDisplay();
}

function setTimerPhase(phase) {
  pauseTimer();
  timerPhase = phase;
  timerSeconds = getModeDefaultSeconds(timerMode, phase);
  updatePhaseButtons();
  hideMsg("timerMsg");
  renderTimerDisplay();
}

function updatePhaseButtons() {
  var fBtn = document.getElementById("timerFocusBtn");
  var bBtn = document.getElementById("timerBreakBtn");
  if (timerPhase === "focus") {
    fBtn.className = "btn btn-indigo btn-sm";
    bBtn.className = "btn btn-gray btn-sm";
  } else {
    fBtn.className = "btn btn-gray btn-sm";
    bBtn.className = "btn btn-indigo btn-sm";
  }
}

function renderTimerDisplay() {
  var label = "";
  if (timerMode === "stopwatch") {
    label = "Endless Stopwatch — Study Until You Stop";
  } else if (timerMode === "5217") {
    if (timerPhase === "focus") {
      label = "52 / 17 Rule — Deep Focus (52 min)";
    } else {
      label = "52 / 17 Rule — Rest Break (17 min)";
    }
  } else {
    if (timerPhase === "focus") {
      label = "Pomodoro — Focus Time (25 min)";
    } else {
      label = "Pomodoro — Short Break (5 min)";
    }
  }

  document.getElementById("timerModeLabel").innerHTML = label;
  document.getElementById("timerClock").innerHTML = formatTimerSeconds(timerSeconds);
  document.getElementById("timerSessionsCount").innerHTML = focusSessions;

  if (timerRunning) {
    document.getElementById("timerStatusText").innerHTML = "Running";
  } else {
    document.getElementById("timerStatusText").innerHTML = "Ready";
  }
}

function startTimer() {
  if (timerRunning) { return; }
  if (timerIntervalId !== null) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  timerRunning = true;
  hideMsg("timerMsg");
  renderTimerDisplay();

  timerIntervalId = setInterval(function () {
    if (timerMode === "stopwatch") {
      timerSeconds = timerSeconds + 1;
      renderTimerDisplay();
    } else {
      if (timerSeconds > 0) {
        timerSeconds = timerSeconds - 1;
        renderTimerDisplay();
      } else {
        pauseTimer();
        if (timerPhase === "focus") {
          focusSessions = focusSessions + 1;
          saveState();
          updateHomeStats();
          showMsg("timerMsg", "Focus session complete! Session logged.", "success");
        } else {
          showMsg("timerMsg", "Break finished! Ready for your next focus session.", "info");
        }
        renderTimerDisplay();
      }
    }
  }, 1000);
}

function pauseTimer() {
  if (timerIntervalId !== null) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
  timerRunning = false;
  renderTimerDisplay();
}

function resetTimer() {
  pauseTimer();
  timerSeconds = getModeDefaultSeconds(timerMode, timerPhase);
  hideMsg("timerMsg");
  renderTimerDisplay();
}

function logFocusSession() {
  focusSessions = focusSessions + 1;
  saveState();
  renderTimerDisplay();
  updateHomeStats();
  showMsg("timerMsg", "Focus session logged! Total: " + focusSessions, "success");
}

/* =====================================================================
 *  PAGE 5: FLIP QUIZ (flip.html) — Flip Paper, Score & Accuracy %
 * ===================================================================== */
function addFlipCard() {
  var topic = document.flipForm.flipTopic.value.trim();
  var question = document.flipForm.flipQuestion.value.trim();
  var answer = document.flipForm.flipAnswer.value.trim();

  if (question === "") {
    showMsg("flipMsg", "Please enter a question.", "error");
    document.flipForm.flipQuestion.focus();
    return false;
  }
  if (answer === "") {
    showMsg("flipMsg", "Please enter the answer.", "error");
    document.flipForm.flipAnswer.focus();
    return false;
  }
  if (topic === "") {
    topic = "General";
  }

  flipCards.push({
    id: nextFlipId,
    topic: topic,
    question: question,
    answer: answer
  });
  nextFlipId = nextFlipId + 1;

  document.flipForm.flipQuestion.value = "";
  document.flipForm.flipAnswer.value = "";
  showMsg("flipMsg", "Question added to your deck!", "success");

  if (flipCards.length === 1) {
    flipIndex = 0;
  }
  saveState();
  renderFlipQuiz();
  updateHomeStats();
  return false;
}

function deleteFlipCard(id) {
  var newList = [];
  var i;
  for (i = 0; i < flipCards.length; i++) {
    if (flipCards[i].id !== id) {
      newList.push(flipCards[i]);
    }
  }
  flipCards = newList;
  delete flipAnswered[id];
  if (flipIndex >= flipCards.length) {
    flipIndex = flipCards.length - 1;
  }
  if (flipIndex < 0) {
    flipIndex = 0;
  }
  isFlipped = false;
  saveState();
  renderFlipQuiz();
  updateHomeStats();
}

function toggleFlipPaper() {
  if (flipCards.length === 0) { return; }
  if (isFlipped) {
    isFlipped = false;
  } else {
    isFlipped = true;
  }
  renderFlipQuiz();
}

function markFlipResult(isCorrect) {
  if (flipCards.length === 0) { return; }
  var card = flipCards[flipIndex];
  flipAnswered[card.id] = isCorrect;

  var counts = getQuizCounts();
  if (counts.answered > 0) {
    latestQuizAccuracy = Math.round((counts.correct / counts.answered) * 100);
    saveState();
    updateHomeStats();
  }

  /* Move automatically to the next unanswered card if available */
  if (flipIndex < flipCards.length - 1) {
    flipIndex = flipIndex + 1;
    isFlipped = false;
  }
  renderFlipQuiz();
}

function prevFlipCard() {
  if (flipCards.length === 0) { return; }
  if (flipIndex > 0) {
    flipIndex = flipIndex - 1;
  } else {
    flipIndex = flipCards.length - 1;
  }
  isFlipped = false;
  renderFlipQuiz();
}

function nextFlipCard() {
  if (flipCards.length === 0) { return; }
  if (flipIndex < flipCards.length - 1) {
    flipIndex = flipIndex + 1;
  } else {
    flipIndex = 0;
  }
  isFlipped = false;
  renderFlipQuiz();
}

function restartFlipQuiz() {
  flipIndex = 0;
  isFlipped = false;
  flipAnswered = {};
  renderFlipQuiz();
}

function getQuizCounts() {
  var correct = 0;
  var wrong = 0;
  var i;
  var val;
  for (i = 0; i < flipCards.length; i++) {
    val = flipAnswered[flipCards[i].id];
    if (val === true) {
      correct = correct + 1;
    } else if (val === false) {
      wrong = wrong + 1;
    }
  }
  return {
    correct: correct,
    wrong: wrong,
    answered: correct + wrong
  };
}

function renderFlipQuiz() {
  var counts = getQuizCounts();
  var total = flipCards.length;
  var acc = 0;
  if (counts.answered > 0) {
    acc = Math.round((counts.correct / counts.answered) * 100);
  }

  if (total === 0) {
    document.getElementById("quizCardPos").innerHTML = "0 / 0";
  } else {
    document.getElementById("quizCardPos").innerHTML = (flipIndex + 1) + " / " + total;
  }
  document.getElementById("quizCorrectCount").innerHTML = counts.correct;
  document.getElementById("quizWrongCount").innerHTML = counts.wrong;
  document.getElementById("quizAccuracy").innerHTML = acc + "%";

  var qBar = document.getElementById("quizProgressBar");
  qBar.style.width = acc + "%";
  qBar.innerHTML = acc + "%";

  var paper = document.getElementById("flipPaperCard");
  var sideTag = document.getElementById("flipSideTag");
  var topicEl = document.getElementById("flipCardTopic");
  var contentEl = document.getElementById("flipCardContent");
  var hintEl = document.getElementById("flipCardHint");
  var rightBtn = document.getElementById("markRightBtn");
  var wrongBtn = document.getElementById("markWrongBtn");
  var flipBtn = document.getElementById("flipToggleBtn");

  if (total === 0) {
    paper.className = "flip-paper";
    sideTag.innerHTML = "Empty Deck";
    topicEl.innerHTML = "";
    contentEl.innerHTML = "Add a question on the left to start your self-test.";
    hintEl.innerHTML = "";
    rightBtn.style.display = "none";
    wrongBtn.style.display = "none";
    flipBtn.disabled = true;
  } else {
    var card = flipCards[flipIndex];
    flipBtn.disabled = false;
    topicEl.innerHTML = escapeHtml(card.topic);

    if (isFlipped) {
      paper.className = "flip-paper flipped";
      sideTag.innerHTML = "Answer";
      contentEl.innerHTML = escapeHtml(card.answer);
      hintEl.innerHTML = "Did you get it right? Grade yourself below.";
      rightBtn.style.display = "inline-block";
      wrongBtn.style.display = "inline-block";
      flipBtn.value = "Show Question";
    } else {
      paper.className = "flip-paper";
      sideTag.innerHTML = "Question";
      contentEl.innerHTML = escapeHtml(card.question);
      hintEl.innerHTML = 'Click this paper or press "Flip Paper" to see the answer.';
      rightBtn.style.display = "none";
      wrongBtn.style.display = "none";
      flipBtn.value = "Flip Paper";
    }
  }

  /* Show Final Summary when every card is graded */
  var summaryBox = document.getElementById("quizResultSummary");
  if (total > 0 && counts.answered === total) {
    var feedback = "";
    if (acc >= 80) {
      feedback = "Excellent work! You know this topic very well.";
    } else if (acc >= 50) {
      feedback = "Good progress! Review the missed questions and try again.";
    } else {
      feedback = "Keep practicing! Flip through the cards once more and retry.";
    }
    summaryBox.style.display = "block";
    summaryBox.innerHTML =
      '<h4 style="margin:0 0 6px 0; font-size:18px;">Quiz Complete!</h4>' +
      '<p style="margin:4px 0; font-size:16px;"><strong>Score: ' + counts.correct + " / " + total + " (" + acc + "%)</strong></p>" +
      '<p style="margin:4px 0 10px 0;">' + feedback + "</p>" +
      '<input type="button" value="Restart Quiz" class="btn btn-green btn-sm" onclick="restartFlipQuiz()" />';
  } else {
    summaryBox.style.display = "none";
    summaryBox.innerHTML = "";
  }

  /* Render Question Bank table */
  var tbody = document.getElementById("flipTableBody");
  if (total === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#64748b;">No questions saved yet.</td></tr>';
    return;
  }
  var html = "";
  var i;
  for (i = 0; i < total; i++) {
    html = html + "<tr>";
    html = html + "<td>" + (i + 1) + "</td>";
    html = html + '<td><span class="badge badge-std">' + escapeHtml(flipCards[i].topic) + "</span></td>";
    html = html + "<td>" + escapeHtml(flipCards[i].question) + "</td>";
    html = html + "<td>" + escapeHtml(flipCards[i].answer) + "</td>";
    html = html + '<td><input type="button" value="Delete" class="btn btn-red btn-sm" onclick="deleteFlipCard(' + flipCards[i].id + ')" /></td>';
    html = html + "</tr>";
  }
  tbody.innerHTML = html;
}

/* =====================================================================
 *  PAGE 6: PROFILE (profile.html) — Section 34 Validation & Saved Card
 * ===================================================================== */
function checkProfileForm() {
  var name = document.profileForm.profName.value.trim();
  var major = document.profileForm.profMajor.value.trim();
  var uniId = document.profileForm.profId.value.trim();
  var year = document.profileForm.profYear.value;
  var email = document.profileForm.profEmail.value.trim();
  var phone = document.profileForm.profPhone.value.trim();

  if (name === "") {
    showMsg("profileMsg", "Please enter your full name.", "error");
    document.profileForm.profName.focus();
    return false;
  }
  if (major === "") {
    showMsg("profileMsg", "Please enter your major.", "error");
    document.profileForm.profMajor.focus();
    return false;
  }
  if (!isAllDigits(uniId)) {
    showMsg("profileMsg", "University ID must contain digits only.", "error");
    document.profileForm.profId.focus();
    return false;
  }
  if (email === "" || email.indexOf("@") === -1 || email.indexOf(".") === -1) {
    showMsg("profileMsg", "Please enter a valid email address.", "error");
    document.profileForm.profEmail.focus();
    return false;
  }
  if (phone !== "" && !isAllDigits(phone)) {
    showMsg("profileMsg", "Phone number must contain digits only.", "error");
    document.profileForm.profPhone.focus();
    return false;
  }

  studentProfile = {
    name: name,
    major: major,
    uniId: uniId,
    year: year,
    email: email,
    phone: phone
  };

  showMsg("profileMsg", "Profile saved successfully!", "success");
  saveState();
  renderProfileSummary();
  showDategreeting();
  updateHomeStats();
  return false;
}

function renderProfileSummary() {
  if (studentProfile.name !== "") {
    document.getElementById("savedProfName").innerHTML = escapeHtml(studentProfile.name);
    document.getElementById("savedProfMajor").innerHTML = escapeHtml(studentProfile.major);
    document.getElementById("savedProfId").innerHTML = escapeHtml(studentProfile.uniId);
    document.getElementById("savedProfYear").innerHTML = escapeHtml(studentProfile.year);
    document.getElementById("savedProfEmail").innerHTML = escapeHtml(studentProfile.email);
    if (studentProfile.phone !== "") {
      document.getElementById("savedProfPhone").innerHTML = escapeHtml(studentProfile.phone);
    } else {
      document.getElementById("savedProfPhone").innerHTML = "—";
    }

    document.getElementById("profName").value = studentProfile.name;
    document.getElementById("profMajor").value = studentProfile.major;
    document.getElementById("profId").value = studentProfile.uniId;
    document.getElementById("profYear").value = studentProfile.year;
    document.getElementById("profEmail").value = studentProfile.email;
    document.getElementById("profPhone").value = studentProfile.phone;
  }
}
