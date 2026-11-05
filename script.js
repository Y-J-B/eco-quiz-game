/**
 * 垃圾分类小能手 —— 首页导航 + 15 题游戏逻辑
 * 计分规则：答对 +10 分，答错 0 分，满分 150 分。
 */
(function () {
  "use strict";

  // ==================== 基础配置 ====================
  const TOTAL_QUESTIONS = 15;
  const SCORE_PER_CORRECT = 10;
  const MAX_SCORE = TOTAL_QUESTIONS * SCORE_PER_CORRECT;

  const CATEGORY_NAMES = {
    recyclable: "可回收物",
    hazardous: "有害垃圾",
    kitchen: "厨余垃圾",
    other: "其他垃圾"
  };

  // 15 道不重复题目，四种分类均有覆盖
  const QUESTIONS = [
    {
      name: "塑料瓶",
      icon: "🧴",
      category: "recyclable",
      tip: "干净的塑料瓶属于可回收物，投放前请倒空并压扁。"
    },
    {
      name: "旧报纸",
      icon: "📰",
      category: "recyclable",
      tip: "报纸、杂志都是可回收的纸类，请保持干燥。"
    },
    {
      name: "易拉罐",
      icon: "🥫",
      category: "recyclable",
      tip: "金属罐可以回收再利用，倒空内容物即可。"
    },
    {
      name: "快递纸箱",
      icon: "📦",
      category: "recyclable",
      tip: "纸箱请拆开压平，胶带尽量撕掉。"
    },
    {
      name: "废电池",
      icon: "🔋",
      category: "hazardous",
      tip: "废电池含有重金属，属于有害垃圾，要单独投放。"
    },
    {
      name: "过期药品",
      icon: "💊",
      category: "hazardous",
      tip: "过期药品及其包装属于有害垃圾，不要随意丢弃。"
    },
    {
      name: "水银温度计",
      icon: "🌡️",
      category: "hazardous",
      tip: "水银温度计含汞，属于有害垃圾，破碎后更要小心处理。"
    },
    {
      name: "废荧光灯管",
      icon: "💡",
      category: "hazardous",
      tip: "荧光灯管含汞，属于有害垃圾，注意不要打碎。"
    },
    {
      name: "香蕉皮",
      icon: "🍌",
      category: "kitchen",
      tip: "果皮容易腐烂，属于厨余垃圾。"
    },
    {
      name: "剩饭剩菜",
      icon: "🍚",
      category: "kitchen",
      tip: "剩饭剩菜属于厨余垃圾，投放前请沥干水分。"
    },
    {
      name: "西瓜皮",
      icon: "🍉",
      category: "kitchen",
      tip: "西瓜皮属于厨余垃圾，请尽量沥干水分。"
    },
    {
      name: "茶叶渣",
      icon: "🍵",
      category: "kitchen",
      tip: "茶叶渣属于厨余垃圾，可以和茶叶袋分开投放。"
    },
    {
      name: "卫生纸",
      icon: "🧻",
      category: "other",
      tip: "用过的卫生纸不易回收，属于其他垃圾。"
    },
    {
      name: "陶瓷碗碎片",
      icon: "🥣",
      category: "other",
      tip: "陶瓷不在可回收范围，属于其他垃圾，请包好防割伤。"
    },
    {
      name: "大骨头",
      icon: "🦴",
      category: "other",
      tip: "大骨头质地坚硬，属于其他垃圾；小鱼骨才是厨余。"
    }
  ];

  // 题库自检：必须刚好 15 题，且名称不重复
  const uniqueNames = new Set(QUESTIONS.map(function (q) {
    return q.name;
  }));
  if (QUESTIONS.length !== TOTAL_QUESTIONS || uniqueNames.size !== TOTAL_QUESTIONS) {
    console.error("题库配置异常：必须包含 15 道不重复题目。");
  }

  // ==================== DOM 元素 ====================
  const homeScreen = document.querySelector("#home-screen");
  const gameScreen = document.querySelector("#game-screen");
  const resultScreen = document.querySelector("#result-screen");
  const knowledgeScreen = document.querySelector("#knowledge-screen");
  const screens = [homeScreen, gameScreen, resultScreen, knowledgeScreen];

  const startBtn = document.querySelector("#start-btn");
  const restartBtn = document.querySelector("#restart-btn");
  const resultHomeBtn = document.querySelector("#result-home-btn");
  const kbStartBtn = document.querySelector("#kb-start-btn");
  const kbHomeBtn = document.querySelector("#kb-home-btn");

  const scoreEl = document.querySelector("#score");
  const progressText = document.querySelector("#progress-text");
  const progressBar = document.querySelector("#progress-bar");
  const progressFill = document.querySelector("#progress-fill");

  const itemIcon = document.querySelector("#item-icon");
  const itemName = document.querySelector("#item-name");
  const binButtons = Array.prototype.slice.call(
    document.querySelectorAll("#game-bins .game-bin")
  );

  const feedback = document.querySelector("#feedback");
  const feedbackIcon = document.querySelector("#feedback-icon");
  const feedbackEyebrow = document.querySelector("#feedback-eyebrow");
  const feedbackTitle = document.querySelector("#feedback-title");
  const feedbackDesc = document.querySelector("#feedback-desc");
  const feedbackTip = document.querySelector("#feedback-tip");
  const feedbackAuto = document.querySelector("#feedback-auto");
  const nextBtn = document.querySelector("#next-btn");

  const resultCard = document.querySelector("#result-card");
  const resultMedal = document.querySelector("#result-medal");
  const resultTitle = document.querySelector("#result-title");
  const resultDesc = document.querySelector("#result-desc");
  const finalScoreEl = document.querySelector("#final-score");
  const maxScoreEl = document.querySelector("#max-score");
  const totalCountEl = document.querySelector("#total-count");
  const correctCountEl = document.querySelector("#correct-count");
  const wrongCountEl = document.querySelector("#wrong-count");
  const accuracyEl = document.querySelector("#accuracy");
  const knowledgeBtn = document.querySelector("#knowledge-btn");

  const navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".main-nav__link")
  );
  const brandLink = document.querySelector(".brand");

  // ==================== 游戏状态 ====================
  const state = {
    deck: [],
    index: 0,
    score: 0,
    correctCount: 0,
    answeredCount: 0,
    locked: false,
    answerTimer: null,
    autoTimer: null
  };

  // ==================== 通用工具 ====================
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = array[i];
      array[i] = array[j];
      array[j] = temp;
    }
    return array;
  }

  function clearTimers() {
    if (state.answerTimer) {
      clearTimeout(state.answerTimer);
      state.answerTimer = null;
    }
    if (state.autoTimer) {
      clearTimeout(state.autoTimer);
      state.autoTimer = null;
    }
  }

  function showScreen(target, scrollToTop) {
    screens.forEach(function (screen) {
      screen.classList.toggle("is-active", screen === target);
    });
    if (scrollToTop !== false) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function hideFeedback() {
    feedback.hidden = true;
    feedback.setAttribute("aria-hidden", "true");
    feedback.classList.remove("is-correct", "is-wrong");
    feedbackAuto.hidden = true;
  }

  function updateHomeCounters() {
    document.querySelectorAll("[data-total-questions]").forEach(function (el) {
      el.textContent = TOTAL_QUESTIONS;
    });
    document.querySelectorAll("[data-max-score]").forEach(function (el) {
      el.textContent = MAX_SCORE;
    });
    if (maxScoreEl) {
      maxScoreEl.textContent = MAX_SCORE;
    }
  }

  // ==================== 顶部导航 ====================
  function setActiveNav(activeLink) {
    navLinks.forEach(function (link) {
      const isActive = link === activeLink;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function goToHomeSection(hash) {
    clearTimers();
    hideFeedback();
    showScreen(homeScreen, false);

    if (hash === "#home" || !hash) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const target = document.querySelector(hash);
    if (target) {
      window.requestAnimationFrame(function () {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function goToKnowledge() {
    clearTimers();
    hideFeedback();
    showScreen(knowledgeScreen, true);
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      const href = link.getAttribute("href");
      if (href === "#knowledge-screen") {
        event.preventDefault();
        setActiveNav(link);
        goToKnowledge();
        return;
      }
      setActiveNav(link);
      if (!homeScreen.classList.contains("is-active")) {
        event.preventDefault();
        goToHomeSection(href);
      }
    });
  });

  if (brandLink) {
    brandLink.addEventListener("click", function (event) {
      setActiveNav(navLinks[0]);
      if (!homeScreen.classList.contains("is-active")) {
        event.preventDefault();
        goToHomeSection("#home");
      }
    });
  }

  // 打开页面时同步 URL 锚点对应的导航高亮
  const initialHashLink = navLinks.find(function (link) {
    return link.getAttribute("href") === window.location.hash;
  });
  setActiveNav(initialHashLink || navLinks[0]);

  // ==================== 游戏流程 ====================
  function startGame() {
    clearTimers();
    hideFeedback();

    state.deck = shuffle(QUESTIONS.slice());
    state.index = 0;
    state.score = 0;
    state.correctCount = 0;
    state.answeredCount = 0;
    state.locked = false;

    scoreEl.textContent = "0";
    scoreEl.classList.remove("is-bump");

    binButtons.forEach(function (button) {
      button.disabled = false;
      button.classList.remove("is-correct", "is-wrong", "is-dim");
    });

    showScreen(gameScreen, true);
    renderQuestion();
  }

  function renderQuestion() {
    const question = state.deck[state.index];
    if (!question) {
      finishGame();
      return;
    }

    state.locked = false;

    itemIcon.textContent = question.icon;
    itemIcon.classList.remove("is-pop");
    void itemIcon.offsetWidth;
    itemIcon.classList.add("is-pop");

    itemName.textContent = question.name;

    binButtons.forEach(function (button) {
      button.disabled = false;
      button.classList.remove("is-correct", "is-wrong", "is-dim");
    });

    updateProgress();
  }

  function updateProgress() {
    progressText.textContent =
      "第" + (state.index + 1) + "题 / 共" + TOTAL_QUESTIONS + "题";

    const percent = (state.answeredCount / TOTAL_QUESTIONS) * 100;
    progressFill.style.width = percent + "%";
    progressBar.setAttribute("aria-valuenow", String(state.answeredCount));
  }

  function bumpScore() {
    scoreEl.classList.remove("is-bump");
    void scoreEl.offsetWidth;
    scoreEl.classList.add("is-bump");
  }

  function handleAnswer(category, selectedButton) {
    if (state.locked) {
      return;
    }
    state.locked = true;

    const question = state.deck[state.index];
    const isCorrect = category === question.category;
    const isLast = state.index === TOTAL_QUESTIONS - 1;

    state.answeredCount += 1;

    if (isCorrect) {
      state.score += SCORE_PER_CORRECT;
      state.correctCount += 1;
      scoreEl.textContent = String(state.score);
      bumpScore();
    }

    binButtons.forEach(function (button) {
      button.disabled = true;

      if (button.dataset.category === question.category) {
        button.classList.add("is-correct");
      } else if (button === selectedButton) {
        button.classList.add("is-wrong");
      } else {
        button.classList.add("is-dim");
      }
    });

    updateProgress();

    // 稍作停留，让玩家看到正确/错误垃圾桶的高亮
    state.answerTimer = setTimeout(function () {
      state.answerTimer = null;
      showFeedback(question, isCorrect, isLast);
    }, 350);
  }

  function showFeedback(question, isCorrect, isLast) {
    feedback.classList.toggle("is-correct", isCorrect);
    feedback.classList.toggle("is-wrong", !isCorrect);

    feedbackIcon.textContent = isCorrect ? "✅" : "❌";
    feedbackEyebrow.textContent = isCorrect
      ? "RESULT · 回答正确"
      : "RESULT · 回答错误";
    feedbackTitle.textContent = isCorrect
      ? "分类正确，+10 分"
      : "分类错误，0 分";
    feedbackDesc.innerHTML =
      "「" + question.name + "」属于<b>「" +
      CATEGORY_NAMES[question.category] + "」</b>。";
    feedbackTip.textContent = question.tip;

    feedbackAuto.hidden = true;
    nextBtn.textContent = isLast ? "查看最终成绩" : "继续下一题";

    feedback.hidden = false;
    feedback.setAttribute("aria-hidden", "false");
    nextBtn.focus({ preventScroll: true });

    // 第 15 题作答后自动进入结算页，同时保留手动查看按钮
    if (isLast) {
      feedbackAuto.hidden = false;
      state.autoTimer = setTimeout(function () {
        state.autoTimer = null;
        goNext();
      }, 2400);
    }
  }

  function goNext() {
    if (feedback.hidden) {
      return;
    }

    clearTimers();
    hideFeedback();

    if (state.index >= TOTAL_QUESTIONS - 1) {
      finishGame();
      return;
    }

    state.index += 1;
    renderQuestion();
  }

  // ==================== 结算 ====================
  function getEvaluation(score) {
    if (score >= 140) {
      return {
        level: "excellent",
        medal: "🏆",
        title: "环保分类达人",
        desc: "太厉害了！15 道题几乎全部答对，你就是名副其实的环保分类达人。"
      };
    }
    if (score >= 100) {
      return {
        level: "great",
        medal: "🌟",
        title: "环保小能手",
        desc: "表现很棒！四色垃圾桶已经难不倒你，再细心一点就能冲击满分。"
      };
    }
    if (score >= 60) {
      return {
        level: "good",
        medal: "🌱",
        title: "环保学习者",
        desc: "基础不错！继续认识容易混淆的垃圾，下一次一定会更出色。"
      };
    }
    return {
      level: "encourage",
      medal: "💪",
      title: "继续加油",
      desc: "别灰心！记住可回收物、有害垃圾、厨余垃圾和其他垃圾，再来挑战一次吧。"
    };
  }

  function finishGame() {
    clearTimers();
    hideFeedback();

    const wrongCount = TOTAL_QUESTIONS - state.correctCount;
    const accuracy = Number(
      ((state.correctCount / TOTAL_QUESTIONS) * 100).toFixed(1)
    );
    const evaluation = getEvaluation(state.score);

    resultCard.classList.remove(
      "is-excellent",
      "is-great",
      "is-good",
      "is-encourage"
    );
    resultCard.classList.add("is-" + evaluation.level);

    resultMedal.textContent = evaluation.medal;
    resultTitle.textContent = evaluation.title;
    resultDesc.textContent = evaluation.desc;

    finalScoreEl.textContent = String(state.score);
    maxScoreEl.textContent = String(MAX_SCORE);
    totalCountEl.textContent = String(TOTAL_QUESTIONS);
    correctCountEl.textContent = String(state.correctCount);
    wrongCountEl.textContent = String(wrongCount);
    accuracyEl.textContent = accuracy + "%";

    showScreen(resultScreen, true);
  }

  function returnToHome() {
    setActiveNav(navLinks[0]);
    goToHomeSection("#home");
  }

  // ==================== 事件绑定 ====================
  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  resultHomeBtn.addEventListener("click", returnToHome);

  if (knowledgeBtn) {
    knowledgeBtn.addEventListener("click", goToKnowledge);
  }

  if (kbStartBtn) {
    kbStartBtn.addEventListener("click", startGame);
  }

  if (kbHomeBtn) {
    kbHomeBtn.addEventListener("click", returnToHome);
  }

  binButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      handleAnswer(button.dataset.category, button);
    });
  });

  nextBtn.addEventListener("click", goNext);

  // 初始化：同步首页显示的题量与满分
  updateHomeCounters();
})();
