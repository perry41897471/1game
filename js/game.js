/**
 * 遊戲核心模組
 * 管理遊戲狀態機（start / playing / paused / result）、題目進度、
 * 作答鎖定、計分運算、滑鼠左鍵點擊與空白鍵暫停邏輯。
 */
(function () {
  "use strict";

  var DATA = window.QUIZ_DATA;
  if (!DATA || !Array.isArray(DATA.questions) || DATA.questions.length === 0) {
    return;
  }

  var GAME_STATE = {
    START: "start",
    PLAYING: "playing",
    PAUSED: "paused",
    RESULT: "result"
  };

  // 每題專屬溫馨衛教小插圖（純 SVG，無外部相依）
  var ILLUSTRATIONS = {
    bath:
      '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M52 14C58 14 63 19 63 25V33" stroke="#8C6258" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M40 24C40 18.477 44.477 14 50 14H52" stroke="#8C6258" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M32 24H48L51 31H29L32 24Z" fill="#F29CB0" stroke="#8C6258" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M33 36L30 43M40 36V44M47 36L50 43" stroke="#6BB6E8" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="24" cy="54" r="9" fill="#FFFFFF" stroke="#E5A2B4" stroke-width="2"/>' +
      '<circle cx="38" cy="58" r="11" fill="#FFFFFF" stroke="#E5A2B4" stroke-width="2"/>' +
      '<circle cx="53" cy="54" r="9" fill="#FFFFFF" stroke="#E5A2B4" stroke-width="2"/>' +
      '<circle cx="40" cy="49" r="5" fill="#FFF2F5"/>' +
      "</svg>",
    diet:
      '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M16 40H64C64 53.255 53.255 64 40 64C26.745 64 16 53.255 16 40Z" fill="#FFFDF9" stroke="#8C6258" stroke-width="2.8"/>' +
      '<path d="M22 40C22 33 29 28 40 28C51 28 58 33 58 40" fill="#FBD28D" stroke="#8C6258" stroke-width="2.5"/>' +
      '<circle cx="32" cy="37" r="4.5" fill="#77B96C" stroke="#538D49" stroke-width="1.8"/>' +
      '<circle cx="46" cy="36" r="4.5" fill="#EB716C" stroke="#B64945" stroke-width="1.8"/>' +
      '<ellipse cx="40" cy="39" rx="5.5" ry="3.5" fill="#FFF3D6" stroke="#C59142" stroke-width="1.5"/>' +
      '<path d="M26 64H54" stroke="#8C6258" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M32 21C32 18 34 16 34 14M40 20C40 17 42 15 42 13M48 21C48 18 50 16 50 14" stroke="#E99282" stroke-width="2.4" stroke-linecap="round"/>' +
      "</svg>",
    activity:
      '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="41" cy="20" r="8" fill="#FFE0CC" stroke="#8C6258" stroke-width="2.5"/>' +
      '<path d="M33 20C33 15.5 36.5 12 41 12C45.5 12 49 15.5 49 20" fill="#8C6258"/>' +
      '<path d="M36 30C36 28.343 37.343 27 39 27H43C44.657 27 46 28.343 46 30V46H36V30Z" fill="#F48AA4" stroke="#8C6258" stroke-width="2.4"/>' +
      '<path d="M36 32L24 39M46 32L57 26" stroke="#8C6258" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M38 46L30 63M44 46L52 63" stroke="#8C6258" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M18 54C20 51 22 51 24 54M56 54C58 51 60 51 62 54" stroke="#78B86D" stroke-width="2.4" stroke-linecap="round"/>' +
      "</svg>",
    teeth:
      '<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M27 25C27 19.5 31.5 16 36 16C38 16 39.5 17 40 18.2C40.5 17 42 16 44 16C48.5 16 53 19.5 53 25C53 33 49.5 45 46.5 49C45 51 43 49 42 44C41.5 41.5 40.8 40 40 40C39.2 40 38.5 41.5 38 44C37 49 35 51 33.5 49C30.5 45 27 33 27 25Z" fill="#FFFFFF" stroke="#8C6258" stroke-width="2.5"/>' +
      '<path d="M16 59H56C58.2 59 60 60.8 60 63C60 65.2 58.2 67 56 67H16V59Z" fill="#77BFE8" stroke="#8C6258" stroke-width="2.2"/>' +
      '<rect x="44" y="51" width="14" height="8" rx="2" fill="#FFF7FA" stroke="#8C6258" stroke-width="2"/>' +
      '<path d="M48 51V59M52 51V59" stroke="#D9A7B5" stroke-width="1.6"/>' +
      '<path d="M58 20L60 24L64 26L60 28L58 32L56 28L52 26L56 24L58 20Z" fill="#F7C24B"/>' +
      "</svg>"
  };

  // DOM 節點快取
  var el = {
    screenStart: document.getElementById("screen-start"),
    screenQuiz: document.getElementById("screen-quiz"),
    screenResult: document.getElementById("screen-result"),
    btnStart: document.getElementById("btn-start"),
    btnTrue: document.getElementById("btn-true"),
    btnFalse: document.getElementById("btn-false"),
    btnNext: document.getElementById("btn-next"),
    btnNextLabel: document.getElementById("btn-next-label"),
    btnRestart: document.getElementById("btn-restart"),
    btnShareFb: document.getElementById("btn-share-fb"),
    btnResume: document.getElementById("btn-resume"),
    statusProgress: document.getElementById("status-progress"),
    statusScore: document.getElementById("status-score"),
    progressBar: document.getElementById("progress-bar"),
    questionBadge: document.getElementById("question-badge"),
    questionIllustration: document.getElementById("question-illustration"),
    questionText: document.getElementById("question-text"),
    feedbackBox: document.getElementById("feedback-box"),
    feedbackBadge: document.getElementById("feedback-badge"),
    feedbackAnswer: document.getElementById("feedback-answer"),
    feedbackExplanation: document.getElementById("feedback-explanation"),
    answerControls: document.getElementById("answer-controls"),
    nextControls: document.getElementById("next-controls"),
    finalScore: document.getElementById("final-score"),
    finalCorrectCount: document.getElementById("final-correct-count"),
    resultComment: document.getElementById("result-comment"),
    shareFeedback: document.getElementById("share-feedback"),
    pauseHint: document.getElementById("pause-hint"),
    pauseOverlay: document.getElementById("pause-overlay")
  };

  // 遊戲狀態變數
  var state = {
    phase: GAME_STATE.START,
    currentIndex: 0,
    score: 0,
    correctCount: 0,
    isAnswered: false
  };

  function showOnlyScreen(target) {
    el.screenStart.hidden = target !== el.screenStart;
    el.screenQuiz.hidden = target !== el.screenQuiz;
    el.screenResult.hidden = target !== el.screenResult;
  }

  function updatePauseHintVisibility() {
    var inQuiz = state.phase === GAME_STATE.PLAYING || state.phase === GAME_STATE.PAUSED;
    el.pauseHint.hidden = !inQuiz;
  }

  function renderQuestion() {
    var questions = DATA.questions;
    var total = questions.length;
    var q = questions[state.currentIndex];
    var number = state.currentIndex + 1;

    state.isAnswered = false;

    // 更新題數與分數面板
    el.statusProgress.textContent = number + " / " + total;
    el.statusScore.textContent = state.score + " 分";
    el.progressBar.style.width = Math.round((number / total) * 100) + "%";

    // 更新題目與插圖
    el.questionBadge.textContent = "Q" + number;
    el.questionIllustration.innerHTML = ILLUSTRATIONS[q.theme] || "";
    el.questionText.textContent = q.question;

    // 重設選項與解析卡片
    el.feedbackBox.hidden = true;
    el.feedbackBox.classList.remove("is-correct", "is-wrong");

    el.btnTrue.disabled = false;
    el.btnFalse.disabled = false;
    el.btnTrue.classList.remove("is-selected");
    el.btnFalse.classList.remove("is-selected");

    el.answerControls.hidden = false;
    el.nextControls.hidden = true;
    el.btnNextLabel.textContent = "下一題";
  }

  function startGame() {
    state.phase = GAME_STATE.PLAYING;
    state.currentIndex = 0;
    state.score = 0;
    state.correctCount = 0;
    state.isAnswered = false;

    el.pauseOverlay.hidden = true;
    el.shareFeedback.hidden = true;
    showOnlyScreen(el.screenQuiz);
    updatePauseHintVisibility();
    renderQuestion();
  }

  function handleAnswer(userChoice) {
    if (state.phase !== GAME_STATE.PLAYING || state.isAnswered) {
      return;
    }

    state.isAnswered = true;
    var q = DATA.questions[state.currentIndex];
    var isCorrect = userChoice === q.answer;

    // 鎖定並切換操作區為「下一題」按鈕
    el.btnTrue.disabled = true;
    el.btnFalse.disabled = true;
    if (userChoice === true) {
      el.btnTrue.classList.add("is-selected");
    } else {
      el.btnFalse.classList.add("is-selected");
    }

    // 計分與回饋文字
    if (isCorrect) {
      state.score += DATA.pointsPerQuestion;
      state.correctCount += 1;
      el.feedbackBox.classList.remove("is-wrong");
      el.feedbackBox.classList.add("is-correct");
      el.feedbackBadge.textContent = "答對了！+" + DATA.pointsPerQuestion + " 分";
    } else {
      el.feedbackBox.classList.remove("is-correct");
      el.feedbackBox.classList.add("is-wrong");
      el.feedbackBadge.textContent = "答錯了！（+0 分）";
    }

    el.statusScore.textContent = state.score + " 分";
    el.feedbackAnswer.textContent =
      "正確答案：" + (q.answer ? "○ 正確" : "✕ 錯誤");
    el.feedbackExplanation.textContent = q.explanation;
    el.feedbackBox.hidden = false;

    // 作答後切換為「下一題」按鈕
    el.answerControls.hidden = true;
    el.nextControls.hidden = false;
  }

  function getResultComment(score) {
    if (score === 100) {
      return "太厲害了！滿分破關，您已經是產後照護觀念滿點的迷思破解達人！";
    }
    if (score >= 75) {
      return "表現很棒喔！大多數坐月子迷思都難不倒您，再複習一題就滿分了！";
    }
    if (score >= 50) {
      return "不錯的開始！透過剛剛的解析，相信您和家人都更了解正確的產後照護方式。";
    }
    return "別氣餒！很多傳統迷思大家常聽說，現在學會正確做法正是時候，歡迎再挑戰一次！";
  }

  function showResult() {
    state.phase = GAME_STATE.RESULT;
    el.pauseOverlay.hidden = true;
    updatePauseHintVisibility();

    el.finalScore.textContent = String(state.score);
    el.finalCorrectCount.textContent =
      "答對 " + state.correctCount + " / " + DATA.questions.length + " 題";
    el.resultComment.textContent = getResultComment(state.score);
    el.shareFeedback.hidden = true;

    showOnlyScreen(el.screenResult);
  }

  function nextStep() {
    if (state.phase !== GAME_STATE.PLAYING || !state.isAnswered) {
      return;
    }

    if (state.currentIndex + 1 < DATA.questions.length) {
      state.currentIndex += 1;
      renderQuestion();
    } else {
      showResult();
    }
  }

  function pauseGame() {
    if (state.phase !== GAME_STATE.PLAYING) {
      return;
    }
    state.phase = GAME_STATE.PAUSED;
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    el.pauseOverlay.hidden = false;
    updatePauseHintVisibility();
  }

  function resumeGame() {
    if (state.phase !== GAME_STATE.PAUSED) {
      return;
    }
    state.phase = GAME_STATE.PLAYING;
    el.pauseOverlay.hidden = true;
    updatePauseHintVisibility();
  }

  function togglePause() {
    if (state.phase === GAME_STATE.PLAYING) {
      pauseGame();
    } else if (state.phase === GAME_STATE.PAUSED) {
      resumeGame();
    }
  }

  function shareToFacebook() {
    var shareMessage =
      "我在《" +
      DATA.title +
      "》獲得了 " +
      state.score +
      " 分（答對 " +
      state.correctCount +
      "/" +
      DATA.questions.length +
      " 題）！快來一起挑戰產後照護是非題，破除坐月子迷思！";

    var isHttp =
      window.location.protocol === "http:" ||
      window.location.protocol === "https:";

    if (isHttp) {
      var targetUrl = encodeURIComponent(window.location.href);
      var quote = encodeURIComponent(shareMessage);
      var fbUrl =
        "https://www.facebook.com/sharer/sharer.php?u=" +
        targetUrl +
        "&quote=" +
        quote;
      window.open(fbUrl, "_blank", "noopener,noreferrer,width=640,height=520");
      el.shareFeedback.textContent = "已開啟 Facebook 分享視窗！";
      el.shareFeedback.hidden = false;
      return;
    }

    // 單機 file:// 測試時提供清楚說明與文案複製
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(shareMessage).catch(function () {});
    }
    el.shareFeedback.textContent =
      "目前為本機單機模式（file://），將專案部署至靜態網站（HTTPS）後即可直接開啟 Facebook 貼文分享！";
    el.shareFeedback.hidden = false;
  }

  // 滑鼠左鍵點擊事件（同時相容手機觸控點擊）
  function onPrimaryClick(button, handler) {
    button.addEventListener("click", handler);
  }

  onPrimaryClick(el.btnStart, startGame);
  onPrimaryClick(el.btnTrue, function () {
    handleAnswer(true);
  });
  onPrimaryClick(el.btnFalse, function () {
    handleAnswer(false);
  });
  onPrimaryClick(el.btnNext, nextStep);
  onPrimaryClick(el.btnRestart, startGame);
  onPrimaryClick(el.btnResume, resumeGame);
  onPrimaryClick(el.btnShareFb, shareToFacebook);

  // 鍵盤事件：空白鍵控制暫停與繼續，並阻止頁面捲動與鍵盤誤觸按鈕
  document.addEventListener("keydown", function (event) {
    var isSpace = event.code === "Space" || event.key === " " || event.keyCode === 32;
    if (isSpace) {
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      if (state.phase === GAME_STATE.PLAYING || state.phase === GAME_STATE.PAUSED) {
        togglePause();
      }
      return;
    }

    // 遊戲全程限定以滑鼠點擊作答，避免 Enter 鍵誤觸聚焦中的按鈕
    if (event.key === "Enter" && event.target && event.target.tagName === "BUTTON") {
      event.preventDefault();
    }
  });

  // 初始化為起始畫面
  updatePauseHintVisibility();
  showOnlyScreen(el.screenStart);
})();
