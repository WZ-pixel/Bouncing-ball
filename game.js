const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const livesEl = document.getElementById("lives");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySub = document.getElementById("overlay-sub");
const overlayBtn = document.getElementById("overlay-btn");

const W = canvas.width;
const H = canvas.height;

const PADDLE_W = 110;
const PADDLE_H = 14;
const PADDLE_Y = H - 36;
const BALL_R = 12;
const BRICK_ROWS = 4;
const BRICK_COLS = 8;
const BRICK_PAD = 8;
const BRICK_SIDE = 48;
const BRICK_TOP = 64;
const BRICK_H = 34;

const BRICK_COLORS = ["#f472b6", "#a78bfa", "#38bdf8", "#4ade80", "#fbbf24", "#fb923c"];

const state = {
  paddleX: W / 2 - PADDLE_W / 2,
  ballX: W / 2,
  ballY: H / 2,
  ballVX: 0,
  ballVY: 0,
  ballLaunched: false,
  bricks: [],
  score: 0,
  level: 1,
  lives: 3,
  running: false,
  paused: false,
  overlayMode: "start",
};

const keys = { left: false, right: false };

function brickAreaWidth() {
  return W - BRICK_SIDE * 2;
}

function brickWidth() {
  return (brickAreaWidth() - BRICK_PAD * (BRICK_COLS + 1)) / BRICK_COLS;
}

function buildBricks() {
  const bw = brickWidth();
  state.bricks = [];
  for (let row = 0; row < BRICK_ROWS; row++) {
    for (let col = 0; col < BRICK_COLS; col++) {
      state.bricks.push({
        x: BRICK_SIDE + BRICK_PAD + col * (bw + BRICK_PAD),
        y: BRICK_TOP + row * (BRICK_H + BRICK_PAD),
        w: bw,
        h: BRICK_H,
        alive: true,
        color: BRICK_COLORS[row % BRICK_COLORS.length],
        points: (BRICK_ROWS - row) * 10,
      });
    }
  }
}

function resetBall(attach = true) {
  state.ballX = state.paddleX + PADDLE_W / 2;
  state.ballY = PADDLE_Y - BALL_R - 2;
  state.ballVX = 0;
  state.ballVY = 0;
  state.ballLaunched = !attach;
  if (!attach) launchBall();
}

function launchBall() {
  const speed = 5 + state.level * 0.35;
  const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 0.6;
  state.ballVX = Math.cos(angle) * speed;
  state.ballVY = Math.sin(angle) * speed;
  state.ballLaunched = true;
}

function overlayCopy(mode) {
  if (mode === "start") {
    return {
      title: i18n.t("startTitle"),
      sub: i18n.t("startSub"),
      btn: i18n.t("play"),
    };
  }
  if (mode === "win") {
    return {
      title: i18n.t("winTitle"),
      sub: i18n.t("finalScore", { score: state.score }),
      btn: i18n.t("playAgain"),
    };
  }
  if (mode === "lose") {
    return {
      title: i18n.t("loseTitle"),
      sub: i18n.t("finalScore", { score: state.score }),
      btn: i18n.t("playAgain"),
    };
  }
  return { title: "", sub: "", btn: i18n.t("play") };
}

function showOverlay(mode) {
  state.overlayMode = mode;
  const copy = overlayCopy(mode);
  overlayTitle.textContent = copy.title;
  overlaySub.textContent = copy.sub;
  overlayBtn.textContent = copy.btn;
  overlay.classList.remove("hidden");
}

function refreshOverlayIfVisible() {
  if (overlay.classList.contains("hidden")) return;
  showOverlay(state.overlayMode);
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function updateHud() {
  scoreEl.textContent = state.score;
  levelEl.textContent = state.level;
  livesEl.textContent = state.lives;
}

function startGame() {
  state.score = 0;
  state.level = 1;
  state.lives = 3;
  state.paddleX = W / 2 - PADDLE_W / 2;
  buildBricks();
  resetBall(true);
  state.running = true;
  state.paused = false;
  hideOverlay();
  updateHud();
}

function nextLevel() {
  state.level += 1;
  buildBricks();
  resetBall(true);
  updateHud();
}

function gameOver(won) {
  state.running = false;
  showOverlay(won ? "win" : "lose");
}

function circleRectOverlap(cx, cy, r, rx, ry, rw, rh) {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

function update() {
  if (!state.running || state.paused) return;

  const paddleSpeed = 9;
  if (keys.left) state.paddleX -= paddleSpeed;
  if (keys.right) state.paddleX += paddleSpeed;
  state.paddleX = Math.max(0, Math.min(W - PADDLE_W, state.paddleX));

  if (!state.ballLaunched) {
    state.ballX = state.paddleX + PADDLE_W / 2;
    state.ballY = PADDLE_Y - BALL_R - 2;
    return;
  }

  state.ballX += state.ballVX;
  state.ballY += state.ballVY;

  if (state.ballX - BALL_R <= 0) {
    state.ballX = BALL_R;
    state.ballVX *= -1;
  } else if (state.ballX + BALL_R >= W) {
    state.ballX = W - BALL_R;
    state.ballVX *= -1;
  }
  if (state.ballY - BALL_R <= 0) {
    state.ballY = BALL_R;
    state.ballVY *= -1;
  }

  if (
    state.ballVY > 0 &&
    state.ballY + BALL_R >= PADDLE_Y &&
    state.ballY - BALL_R <= PADDLE_Y + PADDLE_H &&
    state.ballX >= state.paddleX &&
    state.ballX <= state.paddleX + PADDLE_W
  ) {
    const hitPos = (state.ballX - state.paddleX) / PADDLE_W - 0.5;
    const speed = Math.hypot(state.ballVX, state.ballVY) * 1.02;
    const angle = (-Math.PI / 3) * hitPos - Math.PI / 2;
    state.ballVX = Math.cos(angle) * speed;
    state.ballVY = Math.sin(angle) * speed;
    state.ballY = PADDLE_Y - BALL_R - 1;
  }

  if (state.ballY - BALL_R > H) {
    state.lives -= 1;
    updateHud();
    if (state.lives <= 0) {
      gameOver(false);
      return;
    }
    resetBall(true);
    return;
  }

  for (const brick of state.bricks) {
    if (!brick.alive) continue;
    if (!circleRectOverlap(state.ballX, state.ballY, BALL_R, brick.x, brick.y, brick.w, brick.h)) {
      continue;
    }
    brick.alive = false;
    state.score += brick.points;
    updateHud();

    const overlapLeft = state.ballX + BALL_R - brick.x;
    const overlapRight = brick.x + brick.w - (state.ballX - BALL_R);
    const overlapTop = state.ballY + BALL_R - brick.y;
    const overlapBottom = brick.y + brick.h - (state.ballY - BALL_R);
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapLeft || minOverlap === overlapRight) {
      state.ballVX *= -1;
    } else {
      state.ballVY *= -1;
    }
    break;
  }

  const alive = state.bricks.some((b) => b.alive);
  if (!alive) {
    if (state.level >= 5) {
      gameOver(true);
    } else {
      nextLevel();
    }
  }
}

function drawRoundedRect(x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function draw() {
  ctx.fillStyle = "#0a0c12";
  ctx.fillRect(0, 0, W, H);

  for (const brick of state.bricks) {
    if (!brick.alive) continue;
    drawRoundedRect(brick.x, brick.y, brick.w, brick.h, 4, brick.color);
  }

  drawRoundedRect(state.paddleX, PADDLE_Y, PADDLE_W, PADDLE_H, 7, "#60a5fa");

  const grad = ctx.createRadialGradient(
    state.ballX - 2,
    state.ballY - 2,
    0,
    state.ballX,
    state.ballY,
    BALL_R
  );
  grad.addColorStop(0, "#fde68a");
  grad.addColorStop(1, "#fbbf24");
  ctx.beginPath();
  ctx.arc(state.ballX, state.ballY, BALL_R, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  if (state.paused && state.running) {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#e8eaef";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(i18n.t("paused"), W / 2, H / 2);
  }

  if (!state.ballLaunched && state.running && !state.paused) {
    ctx.fillStyle = "rgba(232, 234, 239, 0.7)";
    ctx.font = "14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(i18n.t("launchHint"), W / 2, H / 2 + 40);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

function togglePause() {
  if (!state.running) return;
  state.paused = !state.paused;
}

function tryLaunch() {
  if (!state.running || state.paused) return;
  if (!state.ballLaunched) launchBall();
}

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = W / rect.width;
  state.paddleX = (e.clientX - rect.left) * scaleX - PADDLE_W / 2;
  state.paddleX = Math.max(0, Math.min(W - PADDLE_W, state.paddleX));
});

canvas.addEventListener("click", () => {
  if (overlay.classList.contains("hidden")) {
    tryLaunch();
  }
});

overlayBtn.addEventListener("click", () => {
  if (state.overlayMode === "start" || state.overlayMode === "win" || state.overlayMode === "lose") {
    startGame();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft") keys.left = true;
  if (e.code === "ArrowRight") keys.right = true;
  if (e.code === "Space") {
    e.preventDefault();
    if (!state.running && !overlay.classList.contains("hidden")) {
      startGame();
      return;
    }
    if (state.running) {
      if (!state.ballLaunched) tryLaunch();
      else togglePause();
    }
  }
});

document.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft") keys.left = false;
  if (e.code === "ArrowRight") keys.right = false;
});

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => i18n.setLang(btn.dataset.lang));
});

document.addEventListener("langchange", refreshOverlayIfVisible);

buildBricks();
updateHud();
showOverlay("start");
loop();
