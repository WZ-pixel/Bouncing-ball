const STORAGE_KEY = "ball-game-lang";

const messages = {
  zh: {
    pageTitle: "弹球游戏",
    title: "弹球游戏",
    tagline: "弹球击碎砖块，别让球落地。",
    score: "得分",
    level: "关卡",
    lives: "生命",
    canvasAria: "弹球游戏区域",
    hint:
      '移动：<kbd>←</kbd> <kbd>→</kbd> 或鼠标 · 暂停：<kbd>空格</kbd> · 发球：点击或 <kbd>空格</kbd>',
    play: "开始",
    playAgain: "再玩一次",
    startTitle: "弹球游戏",
    startSub: "共 5 关，击碎全部砖块即可过关。",
    winTitle: "恭喜通关！",
    loseTitle: "游戏结束",
    finalScore: "最终得分：{score}",
    paused: "已暂停",
    launchHint: "按空格或点击发球",
    langSwitch: "语言",
    langZh: "中文",
    langEn: "EN",
  },
  en: {
    pageTitle: "ball bouncing game",
    title: "ball bouncing game",
    tagline: "Bounce the ball. Clear the bricks. Don't miss.",
    score: "Score",
    level: "Level",
    lives: "Lives",
    canvasAria: "ball bouncing game board",
    hint:
      "Move: <kbd>←</kbd> <kbd>→</kbd> or mouse · Pause: <kbd>Space</kbd> · Launch: click or <kbd>Space</kbd>",
    play: "Play",
    playAgain: "Play again",
    startTitle: "ball bouncing game",
    startSub: "Clear all bricks across 5 levels.",
    winTitle: "You win!",
    loseTitle: "Game over",
    finalScore: "Final score: {score}",
    paused: "Paused",
    launchHint: "Press Space or click to launch",
    langSwitch: "Language",
    langZh: "中文",
    langEn: "EN",
  },
};

let currentLang = "zh";

function t(key, vars = {}) {
  let text = messages[currentLang][key] ?? messages.en[key] ?? key;
  for (const [name, value] of Object.entries(vars)) {
    text = text.replace(`{${name}}`, String(value));
  }
  return text;
}

function getLang() {
  return currentLang;
}

function setLang(lang) {
  if (!messages[lang]) return;
  currentLang = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  applyPageText();
  document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
}

function applyPageText() {
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    el.innerHTML = t(key);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    el.setAttribute("aria-label", t(key));
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function initLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  const browserZh = navigator.language?.toLowerCase().startsWith("zh");
  const initial = saved && messages[saved] ? saved : browserZh ? "zh" : "en";
  currentLang = initial;
  document.documentElement.lang = initial === "zh" ? "zh-CN" : "en";
  applyPageText();
}

window.i18n = { t, getLang, setLang, applyPageText, initLang };

initLang();
