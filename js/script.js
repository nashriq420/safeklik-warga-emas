/* =========================================================
   SafeKlik Warga Emas — Shared JavaScript
   Plain vanilla JS. No frameworks, no external libraries.
   This is a NON-FUNCTIONAL PROTOTYPE. All checks, reports
   and alerts below are simulated for demonstration only.
   ========================================================= */

/* ---------------------------------------------------------
   LANGUAGE HANDLING
   --------------------------------------------------------- */

function setLanguage(lang) {
  if (lang === "zh") {
    alert("Mandarin version coming soon.\nVersi Mandarin akan datang.");
    return;
  }
  if (lang === "ta") {
    alert("Tamil version coming soon.\nVersi Tamil akan datang.");
    return;
  }

  localStorage.setItem("safeklik_lang", lang);
  applyLanguage(lang);
}

function applyLanguage(lang) {
  var body = document.body;
  body.classList.remove("lang-en-only", "lang-bm-only");

  if (lang === "en") {
    body.classList.add("lang-en-only");
  } else if (lang === "bm") {
    body.classList.add("lang-bm-only");
  }
  // default (no class) shows both languages together

  var buttons = document.querySelectorAll(".lang-btn");
  buttons.forEach(function (btn) {
    btn.classList.remove("active");
    if (btn.getAttribute("data-lang") === lang) {
      btn.classList.add("active");
    }
  });
}

/* ---------------------------------------------------------
   ACCESSIBILITY CONTROLS
   --------------------------------------------------------- */

function increaseTextSize() {
  document.documentElement.classList.add("text-large");
  localStorage.setItem("safeklik_textsize", "large");
}

function normalTextSize() {
  document.documentElement.classList.remove("text-large");
  localStorage.setItem("safeklik_textsize", "normal");
}

function toggleHighContrast() {
  document.body.classList.toggle("contrast-high");
  var isOn = document.body.classList.contains("contrast-high");
  localStorage.setItem("safeklik_contrast", isOn ? "on" : "off");
}

function readAloud() {
  var summaryEl = document.body;
  var lang = localStorage.getItem("safeklik_lang") || "both";
  var text = "";

  if (lang === "bm") {
    text = summaryEl.getAttribute("data-summary-bm") || summaryEl.getAttribute("data-summary-en");
  } else {
    text = summaryEl.getAttribute("data-summary-en") || summaryEl.getAttribute("data-summary-bm");
  }

  if (!text) {
    text = "Welcome to SafeKlik Warga Emas.";
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    var utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } else {
    alert(text);
  }
}

function applyStoredPreferences() {
  var textSize = localStorage.getItem("safeklik_textsize");
  if (textSize === "large") {
    document.documentElement.classList.add("text-large");
  }

  var contrast = localStorage.getItem("safeklik_contrast");
  if (contrast === "on") {
    document.body.classList.add("contrast-high");
  }

  var lang = localStorage.getItem("safeklik_lang") || "both";
  applyLanguage(lang);
}

/* ---------------------------------------------------------
   EMERGENCY / NSRC BUTTON
   --------------------------------------------------------- */

function callNSRC() {
  alert(
    "This is a prototype. In the real system, this button would call NSRC 997.\n" +
    "If money has been transferred, please call NSRC 997 immediately.\n\n" +
    "Ini adalah prototaip. Dalam sistem sebenar, butang ini akan menghubungi NSRC 997.\n" +
    "Jika wang telah dipindahkan, sila hubungi NSRC 997 dengan segera."
  );
}

/* ---------------------------------------------------------
   LESSON MODAL (learn.html)
   --------------------------------------------------------- */

function openLessonModal(id) {
  var overlay = document.getElementById("lesson-modal-overlay");
  var contentTargets = document.querySelectorAll(".lesson-modal-content");
  contentTargets.forEach(function (el) {
    el.style.display = "none";
  });
  var target = document.getElementById(id);
  if (target) {
    target.style.display = "block";
  }
  if (overlay) {
    overlay.classList.add("open");
  }
}

function closeLessonModal() {
  var overlay = document.getElementById("lesson-modal-overlay");
  if (overlay) {
    overlay.classList.remove("open");
  }
}

/* ---------------------------------------------------------
   CHECK SUSPICIOUS ITEM (check.html)
   --------------------------------------------------------- */

function simulateCheck(event) {
  event.preventDefault();

  var typeEl = document.getElementById("check-type");
  var textEl = document.getElementById("check-input");
  var type = typeEl ? typeEl.value : "";
  var text = textEl ? textEl.value.trim().toLowerCase() : "";

  var resultType = "safe";

  if (text.length === 0) {
    alert("Please type or paste something to check.\nSila taip atau tampal sesuatu untuk disemak.");
    return;
  }

  // Very simple demo logic to decide which result screen to show.
  if (text.indexOf("won") !== -1 || text.indexOf("prize") !== -1 ||
      text.indexOf("bank") !== -1 || text.indexOf("urgent") !== -1 ||
      text.indexOf("segera") !== -1 || text.indexOf("hadiah") !== -1) {
    resultType = "scam";
  } else if (text.indexOf("report") !== -1 || text.indexOf("lapor") !== -1 ||
             text.length % 3 === 0) {
    resultType = "reported";
  } else {
    resultType = "safe";
  }

  sessionStorage.setItem("safeklik_check_type", type);
  sessionStorage.setItem("safeklik_check_text", textEl ? textEl.value : "");
  sessionStorage.setItem("safeklik_result", resultType);

  window.location.href = "result.html";
}

/* ---------------------------------------------------------
   RESULT PAGE (result.html)
   --------------------------------------------------------- */

function loadCheckResult() {
  var result = sessionStorage.getItem("safeklik_result");
  var checkedType = sessionStorage.getItem("safeklik_check_type");
  var checkedText = sessionStorage.getItem("safeklik_check_text");

  var summaryEl = document.getElementById("checked-item-summary");
  if (summaryEl && checkedText) {
    summaryEl.textContent = "You checked: " + checkedText;
  }

  if (result) {
    showResultCard(result);
  } else {
    document.getElementById("result-demo-note").style.display = "block";
  }
}

function showResultCard(type) {
  var all = document.querySelectorAll(".result-card");
  all.forEach(function (el) {
    el.style.display = "none";
  });
  var chosen = document.getElementById("result-" + type);
  if (chosen) {
    chosen.style.display = "block";
  }
  var note = document.getElementById("result-demo-note");
  if (note) {
    note.style.display = "none";
  }
}

/* ---------------------------------------------------------
   QUIZ (quiz.html)
   --------------------------------------------------------- */

var quizState = {
  current: 0,
  score: 0,
  total: 3,
  correctAnswers: ["no", "yes", "no"]
};

function answerQuiz(answer) {
  var isCorrect = answer === quizState.correctAnswers[quizState.current];
  if (isCorrect) {
    quizState.score++;
  }

  quizState.current++;

  if (quizState.current < quizState.total) {
    showQuizQuestion(quizState.current);
  } else {
    showQuizResult();
  }
}

function showQuizQuestion(index) {
  var questions = document.querySelectorAll(".quiz-question");
  questions.forEach(function (q, i) {
    q.classList.toggle("active", i === index);
  });
  var progress = document.getElementById("quiz-progress-text");
  if (progress) {
    progress.textContent = "Question " + (index + 1) + " of " + quizState.total +
      " / Soalan " + (index + 1) + " daripada " + quizState.total;
  }
}

function showQuizResult() {
  var questions = document.querySelectorAll(".quiz-question");
  questions.forEach(function (q) {
    q.classList.remove("active");
  });
  var resultSection = document.getElementById("quiz-result-section");
  var scoreText = document.getElementById("quiz-score-text");
  if (scoreText) {
    scoreText.textContent = quizState.score + " / " + quizState.total;
  }
  if (resultSection) {
    resultSection.style.display = "block";
  }
}

function restartQuiz() {
  quizState.current = 0;
  quizState.score = 0;
  var resultSection = document.getElementById("quiz-result-section");
  if (resultSection) {
    resultSection.style.display = "none";
  }
  showQuizQuestion(0);
}

/* ---------------------------------------------------------
   REPORT PAGE (report.html)
   --------------------------------------------------------- */

function prepareReport(event) {
  event.preventDefault();

  var moneyTransferred = document.querySelector('input[name="money-transferred"]:checked');
  var confirmBox = document.getElementById("report-confirm-box");
  var emergencyReminder = document.getElementById("report-emergency-extra");

  if (confirmBox) {
    confirmBox.classList.add("open");
    confirmBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  if (moneyTransferred && moneyTransferred.value === "yes" && emergencyReminder) {
    emergencyReminder.style.display = "block";
  }
}

/* ---------------------------------------------------------
   CAREGIVER PAGE (caregiver.html)
   --------------------------------------------------------- */

function sendFamilyAlert() {
  var box = document.getElementById("family-alert-confirm");
  if (box) {
    box.classList.add("open");
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function changeFamilyContact() {
  var name = prompt("Enter family member's name / Masukkan nama ahli keluarga:");
  if (name === null || name.trim() === "") {
    return;
  }
  var phone = prompt("Enter phone number / Masukkan nombor telefon:");
  if (phone === null) {
    phone = "";
  }

  var nameEl = document.getElementById("family-name");
  var phoneEl = document.getElementById("family-phone");
  if (nameEl) nameEl.textContent = name;
  if (phoneEl) phoneEl.textContent = phone;

  alert("Family contact updated.\nKenalan keluarga telah dikemaskini.");
}

/* ---------------------------------------------------------
   INIT
   --------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", function () {
  applyStoredPreferences();

  var checkForm = document.getElementById("check-form");
  if (checkForm) {
    checkForm.addEventListener("submit", simulateCheck);
  }

  if (document.body.getAttribute("data-page") === "result") {
    loadCheckResult();
  }

  if (document.body.getAttribute("data-page") === "quiz") {
    showQuizQuestion(0);
  }

  var reportForm = document.getElementById("report-form");
  if (reportForm) {
    reportForm.addEventListener("submit", prepareReport);
  }
});
