/* ==========================================================================
   INTERACTIVE PROJECT DEMOS — IN-PLACE 3D FLIP CARDS (demos.js)
   Vanilla JavaScript — beginner-friendly, zero external libraries.
   Edit the constants right below to customise timer presets or soccer rules.
   ========================================================================== */

// Editable demo settings
const TIMER_PRESETS = [25, 45, 60]; // Minutes offered as preset chips in Wait A Second
const MATCH_SECONDS = 60;           // Soccer mini-game length in seconds
const WIN_SCORE = 5;                // First side to reach this score wins immediately
const AI_LEVELS = {
  easy:   { speed: 170, reactionMs: 280 },
  medium: { speed: 235, reactionMs: 140 },
  hard:   { speed: 300, reactionMs: 60 },
};

// Editable robot colours for the soccer mini-game
const ROBOT_COLORS = {
  player: {
    bodyTop: "#4EA8FF",
    bodyBottom: "#2997FF",
    outline: "rgba(245, 245, 247, 0.72)",
    eye: "#64D2FF",
    led: "#64D2FF",
  },
  computer: {
    bodyTop: "#A1A1A6",
    bodyBottom: "#86868B",
    outline: "rgba(245, 245, 247, 0.58)",
    eye: "#FFFFFF",
    led: "#F5F5F7",
  },
};

// Track which card is currently flipped and its cleanup function
let activeFlippedCard = null;
let activeCleanup = null;
let focusTimerId = null;
const originalPageTitle = document.title;

/* ==========================================================================
   1. HELPER: SHORTEST-ANGLE INTERPOLATION (for smooth robot turning)
   ========================================================================== */
function lerpAngle(current, target, amount) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * amount;
}

/* ==========================================================================
   2. FLIP CARD CONTROLS (No page scroll, no modal, only 1 flipped at a time)
   ========================================================================== */
function unflipCard(card) {
  if (!card) return;

  if (focusTimerId !== null) {
    window.clearTimeout(focusTimerId);
    focusTimerId = null;
  }

  // Stop any running timers, requestAnimationFrame loops, or listeners
  if (card === activeFlippedCard && typeof activeCleanup === "function") {
    activeCleanup();
    activeCleanup = null;
  }

  const front = card.querySelector(".project-card__front");
  const back = card.querySelector(".project-card__back");
  const openBtn = card.querySelector("[data-flip-open]");
  const mount = card.querySelector("[data-demo-mount]");

  const track = card.closest("[data-projects-track]");
  card.classList.remove("is-flipped");
  card.style.transform = ""; // Reset tilt transform cleanly
  if (track) track.classList.remove("has-flipped-card");

  if (front) {
    front.removeAttribute("inert");
    front.removeAttribute("aria-hidden");
  }
  if (back) {
    back.setAttribute("inert", "");
    back.setAttribute("aria-hidden", "true");
    back.scrollTop = 0;
  }
  if (openBtn) {
    openBtn.setAttribute("aria-expanded", "false");
    openBtn.focus({ preventScroll: true });
  }
  if (mount) {
    mount.innerHTML = "";
  }

  document.title = originalPageTitle;
  if (card === activeFlippedCard) activeFlippedCard = null;
}

function flipCard(card) {
  if (!card || card === activeFlippedCard) return;

  // Automatically flip any previously open card back first
  if (activeFlippedCard) {
    unflipCard(activeFlippedCard);
  }

  const demoId = card.dataset.demo;
  const front = card.querySelector(".project-card__front");
  const back = card.querySelector(".project-card__back");
  const openBtn = card.querySelector("[data-flip-open]");
  const mount = card.querySelector("[data-demo-mount]");
  if (!front || !back) return;

  // Initialise demo lazily on flip (static info cards like FinePrint need no init)
  if (demoId === "converter" && mount) {
    activeCleanup = initNumberConverter(mount);
  } else if (demoId === "timer" && mount) {
    activeCleanup = initFocusTimer(mount);
  } else if (demoId === "soccer" && mount) {
    activeCleanup = initSoccerGame(mount);
  } else if (demoId === "fineprint") {
    activeCleanup = null;
  } else {
    return;
  }

  const track = card.closest("[data-projects-track]");
  activeFlippedCard = card;
  card.style.transform = ""; // Pause hover tilt so it never fights the flip
  card.classList.add("is-flipped");
  if (track) track.classList.add("has-flipped-card");

  front.setAttribute("inert", "");
  front.setAttribute("aria-hidden", "true");
  back.removeAttribute("inert");
  back.removeAttribute("aria-hidden");
  if (openBtn) openBtn.setAttribute("aria-expanded", "true");

  // Move keyboard focus to the first control inside the demo (or Flip back) without scrolling
  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 420;
  focusTimerId = window.setTimeout(() => {
    const firstControl =
      (mount && mount.querySelector("input, button, canvas")) ||
      back.querySelector("[data-flip-close]");
    if (firstControl && typeof firstControl.focus === "function") {
      firstControl.focus({ preventScroll: true });
    }
  }, delay);
}

/* ==========================================================================
   3. DEMO 1: NUMBER CONVERTER (Mission 5 of The Digital Detective)
   Uses Number.toString(2) and Number.toString(16).toUpperCase().
   ========================================================================== */
function initNumberConverter(container) {
  container.innerHTML = `
    <p class="demo-lead">Decimal &rarr; Binary &amp; Hexadecimal (Mission 5).</p>

    <form class="converter-form" id="converter-form" novalidate>
      <label class="mono-muted" for="decimal-input">WHOLE NUMBER (0 – 9007199254740991)</label>
      <div class="converter-input-row">
        <input
          id="decimal-input"
          class="demo-input"
          type="text"
          inputmode="numeric"
          placeholder="e.g. 25"
          value="25"
          autocomplete="off"
        />
        <button class="btn btn-primary btn-sm" type="submit">Convert</button>
      </div>
      <p id="converter-error" class="demo-error" role="alert" aria-live="polite"></p>
    </form>

    <div class="converter-results" aria-live="polite">
      <div class="result-row glass">
        <div>
          <span class="mono-muted">BINARY (BASE 2)</span>
          <p id="binary-output" class="result-value">11001</p>
        </div>
        <button class="btn btn-glass glass btn-sm" type="button" data-copy="binary">Copy</button>
      </div>
      <div class="result-row glass">
        <div>
          <span class="mono-muted">HEX (BASE 16)</span>
          <p id="hex-output" class="result-value">19</p>
        </div>
        <button class="btn btn-glass glass btn-sm" type="button" data-copy="hex">Copy</button>
      </div>
    </div>

    <div class="demo-info-card">
      <p class="demo-note">
        <strong>How it works:</strong> Divide repeatedly by 2 (or 16) and read remainders from bottom to top.
      </p>
      <div id="division-steps" class="division-steps" aria-live="polite"></div>
    </div>

    <div class="try-it-block">
      <span class="mono-muted">PYTHON EQUIVALENT</span>
      <pre class="code-snippet"><code><span class="code-prompt">print</span>(bin(n)[2:])
<span class="code-prompt">print</span>(hex(n)[2:].upper())</code></pre>
    </div>
  `;

  const form = container.querySelector("#converter-form");
  const input = container.querySelector("#decimal-input");
  const errorEl = container.querySelector("#converter-error");
  const binaryEl = container.querySelector("#binary-output");
  const hexEl = container.querySelector("#hex-output");
  const stepsEl = container.querySelector("#division-steps");
  const copyButtons = container.querySelectorAll("[data-copy]");

  let stepTimers = [];

  function clearStepTimers() {
    stepTimers.forEach((id) => window.clearTimeout(id));
    stepTimers = [];
  }

  function renderSteps(num) {
    clearStepTimers();
    stepsEl.innerHTML = "";

    if (num > 9999) {
      stepsEl.innerHTML = `<p class="mono-muted">Step table shown for 0–9999.</p>`;
      return;
    }

    if (num === 0) {
      stepsEl.innerHTML = `<div class="step-row is-shown">0 &divide; 2 = 0 <span class="code-output">remainder 0</span></div>`;
      return;
    }

    const rows = [];
    let current = num;
    while (current > 0) {
      const quotient = Math.floor(current / 2);
      const remainder = current % 2;
      rows.push(`${current} ÷ 2 = ${quotient} <span class="code-output">rem ${remainder}</span>`);
      current = quotient;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rows.forEach((html, index) => {
      const row = document.createElement("div");
      row.className = "step-row";
      row.innerHTML = html;
      stepsEl.appendChild(row);

      if (reducedMotion) {
        row.classList.add("is-shown");
      } else {
        const timerId = window.setTimeout(() => row.classList.add("is-shown"), index * 60);
        stepTimers.push(timerId);
      }
    });
  }

  function convertValue() {
    const raw = input.value.trim();

    if (raw === "" || !/^\d+$/.test(raw)) {
      errorEl.textContent = "Enter a whole non-negative number (no letters, decimals, or minus signs).";
      binaryEl.textContent = "—";
      hexEl.textContent = "—";
      stepsEl.innerHTML = "";
      clearStepTimers();
      return;
    }

    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value < 0 || value > Number.MAX_SAFE_INTEGER) {
      errorEl.textContent = "Maximum allowed is 9007199254740991.";
      binaryEl.textContent = "—";
      hexEl.textContent = "—";
      stepsEl.innerHTML = "";
      clearStepTimers();
      return;
    }

    errorEl.textContent = "";
    binaryEl.textContent = value.toString(2);
    hexEl.textContent = value.toString(16).toUpperCase();
    renderSteps(value);
  }

  function handleSubmit(event) {
    event.preventDefault();
    convertValue();
  }

  function handleCopy(event) {
    const type = event.currentTarget.dataset.copy;
    const text = type === "binary" ? binaryEl.textContent : hexEl.textContent;
    if (!text || text === "—") return;

    const btn = event.currentTarget;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        btn.textContent = "Copied!";
        const t = window.setTimeout(() => { btn.textContent = "Copy"; }, 1100);
        stepTimers.push(t);
      }).catch(() => {});
    }
  }

  form.addEventListener("submit", handleSubmit);
  input.addEventListener("input", convertValue);
  copyButtons.forEach((btn) => btn.addEventListener("click", handleCopy));

  convertValue();

  return function cleanupConverter() {
    clearStepTimers();
    form.removeEventListener("submit", handleSubmit);
    input.removeEventListener("input", convertValue);
    copyButtons.forEach((btn) => btn.removeEventListener("click", handleCopy));
  };
}

/* ==========================================================================
   4. DEMO 2: FOCUS TIMER (Wait A Second)
   Uses Date.now() end-time math + SVG progress ring + Page Visibility API.
   ========================================================================== */
function initFocusTimer(container) {
  const categories = ["Social Feeds", "Video Reels", "Distracting Tabs"];
  const radius = 66;
  const circumference = 2 * Math.PI * radius;

  container.innerHTML = `
    <div class="timer-top-row">
      <span class="mono-muted">INTERACTIVE SESSION PREVIEW</span>
      <span id="timer-status" class="tag-glass" aria-live="polite">Standby</span>
    </div>

    <div class="timer-ring-wrap">
      <svg class="timer-svg" viewBox="0 0 160 160" aria-hidden="true">
        <circle class="timer-ring-bg" cx="80" cy="80" r="${radius}" />
        <circle
          id="timer-ring-progress"
          class="timer-ring-progress"
          cx="80"
          cy="80"
          r="${radius}"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="0"
        />
      </svg>
      <div class="timer-center">
        <p id="timer-display" class="timer-display" aria-live="off">25:00</p>
        <button id="demo-10s-btn" class="link-btn" type="button">Demo: 10 seconds</button>
      </div>
    </div>

    <div class="timer-controls" id="timer-controls">
      <div class="preset-row">
        ${TIMER_PRESETS.map(
          (m) =>
            `<button class="chip glass preset-btn ${m === 25 ? "is-selected" : ""}" type="button" data-minutes="${m}">${m}m</button>`
        ).join("")}
        <label class="custom-min-wrap" for="custom-minutes">
          <span class="sr-only">Custom minutes (1 to 180)</span>
          <input id="custom-minutes" class="demo-input custom-min-input" type="number" min="1" max="180" placeholder="Custom" />
        </label>
      </div>

      <div class="preset-row">
        ${categories
          .map(
            (name) =>
              `<button class="chip glass block-toggle is-selected" type="button" data-category="${name}" aria-pressed="true">${name}</button>`
          )
          .join("")}
      </div>
    </div>

    <div id="locked-list" class="locked-list" hidden>
      <span class="mono-muted">BLOCKED UNTIL THE TIMER ENDS</span>
      <ul id="locked-items" class="locked-items"></ul>
    </div>

    <div id="timer-summary" class="demo-info-card" hidden aria-live="polite"></div>

    <div class="timer-actions">
      <button id="timer-main-btn" class="btn btn-primary btn-sm" type="button">Start Focus Session</button>
    </div>

    <!-- EDIT: confirm how the real app works -->
    <p class="demo-honesty">
      Browser simulation. The real app blocks distracting apps and websites during your session.
    </p>
  `;

  const statusEl = container.querySelector("#timer-status");
  const displayEl = container.querySelector("#timer-display");
  const ringEl = container.querySelector("#timer-ring-progress");
  const controlsEl = container.querySelector("#timer-controls");
  const presetBtns = container.querySelectorAll(".preset-btn");
  const customInput = container.querySelector("#custom-minutes");
  const toggleBtns = container.querySelectorAll(".block-toggle");
  const lockedList = container.querySelector("#locked-list");
  const lockedItems = container.querySelector("#locked-items");
  const summaryEl = container.querySelector("#timer-summary");
  const mainBtn = container.querySelector("#timer-main-btn");
  const demo10Btn = container.querySelector("#demo-10s-btn");

  let selectedSeconds = 25 * 60;
  let totalDurationMs = selectedSeconds * 1000;
  let endTimeMs = 0;
  let intervalId = null;
  let isRunning = false;
  let tabSwitches = 0;

  function formatTime(totalSeconds) {
    const safe = Math.max(0, Math.ceil(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateRing(remainingMs) {
    const ratio = totalDurationMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalDurationMs)) : 0;
    ringEl.style.strokeDashoffset = String(circumference * (1 - ratio));
  }

  function setControlsDisabled(disabled) {
    presetBtns.forEach((b) => { b.disabled = disabled; });
    toggleBtns.forEach((b) => { b.disabled = disabled; });
    customInput.disabled = disabled;
    demo10Btn.disabled = disabled;
    controlsEl.classList.toggle("is-locked", disabled);
  }

  function stopInterval() {
    if (intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  }

  function renderLockedCategories() {
    const active = Array.from(toggleBtns)
      .filter((b) => b.classList.contains("is-selected"))
      .map((b) => b.dataset.category);

    lockedItems.innerHTML = active.length
      ? active.map((name) => `<li class="locked-pill">&#128274; ${name}</li>`).join("")
      : `<li class="mono-muted">No categories selected</li>`;
    lockedList.hidden = false;
  }

  function finishSession(completedNaturally) {
    stopInterval();
    isRunning = false;
    setControlsDisabled(false);
    lockedList.hidden = true;
    document.title = originalPageTitle;

    if (completedNaturally) {
      statusEl.textContent = "Session complete";
      displayEl.textContent = "00:00";
      updateRing(0);
      summaryEl.innerHTML = `<p class="demo-note"><strong>Session complete!</strong> Tab switches: <strong>${tabSwitches}</strong></p>`;
      summaryEl.hidden = false;
      mainBtn.textContent = "Start another";
    } else {
      statusEl.textContent = "Standby";
      displayEl.textContent = formatTime(selectedSeconds);
      updateRing(selectedSeconds * 1000);
      summaryEl.innerHTML = `<p class="demo-note">Ended early. Tab switches: <strong>${tabSwitches}</strong></p>`;
      summaryEl.hidden = false;
      mainBtn.textContent = "Start Focus Session";
    }
  }

  function tick() {
    const remainingMs = endTimeMs - Date.now();
    if (remainingMs <= 0) {
      finishSession(true);
      return;
    }
    const formatted = formatTime(remainingMs / 1000);
    displayEl.textContent = formatted;
    document.title = `${formatted} — Wait A Second`;
    updateRing(remainingMs);
  }

  function startSession(overrideSeconds) {
    if (typeof overrideSeconds === "number") selectedSeconds = overrideSeconds;
    tabSwitches = 0;
    totalDurationMs = selectedSeconds * 1000;
    endTimeMs = Date.now() + totalDurationMs;
    isRunning = true;

    summaryEl.hidden = true;
    statusEl.textContent = "Focusing";
    mainBtn.textContent = "End session";
    setControlsDisabled(true);
    renderLockedCategories();

    tick();
    stopInterval();
    intervalId = window.setInterval(tick, 250);
  }

  function handlePresetClick(event) {
    const mins = Number(event.currentTarget.dataset.minutes);
    presetBtns.forEach((b) => b.classList.remove("is-selected"));
    event.currentTarget.classList.add("is-selected");
    customInput.value = "";
    selectedSeconds = mins * 60;
    displayEl.textContent = formatTime(selectedSeconds);
    updateRing(selectedSeconds * 1000);
  }

  function handleCustomInput() {
    const val = Number(customInput.value);
    if (!Number.isFinite(val) || val < 1 || val > 180) return;
    presetBtns.forEach((b) => b.classList.remove("is-selected"));
    selectedSeconds = Math.round(val) * 60;
    displayEl.textContent = formatTime(selectedSeconds);
    updateRing(selectedSeconds * 1000);
  }

  function handleToggleClick(event) {
    const btn = event.currentTarget;
    const active = btn.classList.toggle("is-selected");
    btn.setAttribute("aria-pressed", String(active));
  }

  function handleMainBtn() {
    if (isRunning) finishSession(false);
    else startSession();
  }

  function handleDemo10s() {
    if (!isRunning) startSession(10);
  }

  function handleVisibilityChange() {
    if (isRunning && document.hidden) tabSwitches += 1;
  }

  presetBtns.forEach((b) => b.addEventListener("click", handlePresetClick));
  toggleBtns.forEach((b) => b.addEventListener("click", handleToggleClick));
  customInput.addEventListener("input", handleCustomInput);
  mainBtn.addEventListener("click", handleMainBtn);
  demo10Btn.addEventListener("click", handleDemo10s);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  return function cleanupTimer() {
    stopInterval();
    isRunning = false;
    document.title = originalPageTitle;
    presetBtns.forEach((b) => b.removeEventListener("click", handlePresetClick));
    toggleBtns.forEach((b) => b.removeEventListener("click", handleToggleClick));
    customInput.removeEventListener("input", handleCustomInput);
    mainBtn.removeEventListener("click", handleMainBtn);
    demo10Btn.removeEventListener("click", handleDemo10s);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}

/* ==========================================================================
   5. REUSABLE MINI ROBOT AVATAR (drawn with simple top-down canvas shapes)
   ========================================================================== */
function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawRobot(ctx, robot, colors, timeSec, reducedMotion) {
  ctx.save();
  ctx.translate(robot.x, robot.y);

  // Soft shadow ellipse directly under the robot
  ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
  ctx.beginPath();
  ctx.ellipse(0, 5, robot.r * 0.95, robot.r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(robot.facingAngle);

  // Tiny squash-and-stretch on ball hit (skipped for reduced motion)
  if (!reducedMotion && robot.squash > 0) {
    const sx = 1 + robot.squash * 0.14;
    const sy = 1 - robot.squash * 0.1;
    ctx.scale(sx, sy);
  }

  // Two wheel/tread blocks with scrolling tread lines
  const wheelW = 24;
  const wheelH = 7;
  const treadShift = (robot.treadOffset % 6 + 6) % 6;
  [-19, 12].forEach((wy) => {
    drawRoundedRect(ctx, -wheelW / 2, wy, wheelW, wheelH, 3);
    ctx.fillStyle = "#0F1115";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    for (let tx = -wheelW / 2 + treadShift; tx < wheelW / 2 - 1; tx += 6) {
      ctx.beginPath();
      ctx.moveTo(tx, wy + 1);
      ctx.lineTo(tx, wy + wheelH - 1);
      ctx.stroke();
    }
  });

  // Rounded-square Liquid Glass body with vertical gradient
  const bodyGrad = ctx.createLinearGradient(0, -16, 0, 16);
  bodyGrad.addColorStop(0, colors.bodyTop);
  bodyGrad.addColorStop(1, colors.bodyBottom);
  drawRoundedRect(ctx, -16, -15, 32, 30, 10);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = colors.outline;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Small glossy highlight inside top edge
  drawRoundedRect(ctx, -11, -12, 20, 6, 3);
  ctx.fillStyle = "rgba(255, 255, 255, 0.26)";
  ctx.fill();

  // Front bumper / kicker plate
  drawRoundedRect(ctx, 14, -11, 5, 22, 2.5);
  ctx.fillStyle = "#F5F5F7";
  ctx.fill();

  // Dark rounded visor on front half of the body
  drawRoundedRect(ctx, -1, -10, 13, 20, 5);
  ctx.fillStyle = "#0B0D12";
  ctx.fill();

  // Glowing eyes with blinking + happy/sad expressions
  const isBlinking = robot.expression === "normal" && Math.sin(timeSec * 1.4 + robot.blinkPhase) > 0.96;
  ctx.fillStyle = colors.eye;
  ctx.strokeStyle = colors.eye;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";

  [-4.5, 4.5].forEach((ey) => {
    if (isBlinking || robot.expression === "sad") {
      ctx.beginPath();
      ctx.moveTo(5.5, ey - 2.2);
      ctx.lineTo(5.5, ey + 2.2);
      ctx.stroke();
    } else if (robot.expression === "happy") {
      ctx.beginPath();
      ctx.arc(4.5, ey, 2.4, -Math.PI * 0.65, Math.PI * 0.65);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(5.5, ey, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Tiny antenna on the back with blinking LED
  const ledBright = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * 5 + robot.blinkPhase));
  ctx.fillStyle = colors.led;
  ctx.globalAlpha = ledBright;
  ctx.beginPath();
  ctx.arc(-13, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();
}

/* ==========================================================================
   6. DEMO 3: SOCCER MINI-GAME (Baymax vs Computer — 2:1 pitch, 3-2-1 start)
   ========================================================================== */
function initSoccerGame(container) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  container.innerHTML = `
    <div class="soccer-top-bar">
      <div class="scoreboard" aria-live="polite">
        <span class="score-team score-you">YOU <strong id="score-you">0</strong></span>
        <span id="match-clock" class="match-clock">01:00</span>
        <span class="score-team">COMPUTER <strong id="score-ai">0</strong></span>
      </div>

      <div class="difficulty-row" role="group" aria-label="Computer difficulty">
        <button class="chip glass diff-btn" type="button" data-diff="easy">Easy</button>
        <button class="chip glass diff-btn is-selected" type="button" data-diff="medium">Medium</button>
        <button class="chip glass diff-btn" type="button" data-diff="hard">Hard</button>
      </div>
    </div>

    <div class="soccer-stage">
      <canvas id="soccer-canvas" class="soccer-canvas" tabindex="0" aria-label="Robosoccer mini-game pitch"></canvas>
      <div id="soccer-banner" class="soccer-banner" aria-live="polite">3</div>

      <div id="joystick-base" class="joystick-base" aria-hidden="true">
        <div id="joystick-knob" class="joystick-knob"></div>
      </div>
    </div>

    <div class="soccer-footer">
      <p class="demo-note">
        <strong>How to play:</strong> Arrow keys / WASD (or joystick on touch). First to ${WIN_SCORE} or ${MATCH_SECONDS}s wins.
      </p>
      <button id="play-again-btn" class="btn btn-primary btn-sm" type="button">Play again</button>
    </div>

    <p class="demo-honesty">
      A mini-game inspired by our robot, not our real robot code.
    </p>
  `;

  const canvas = container.querySelector("#soccer-canvas");
  const ctx = canvas.getContext("2d");
  const scoreYouEl = container.querySelector("#score-you");
  const scoreAiEl = container.querySelector("#score-ai");
  const clockEl = container.querySelector("#match-clock");
  const bannerEl = container.querySelector("#soccer-banner");
  const diffBtns = container.querySelectorAll(".diff-btn");
  const playAgainBtn = container.querySelector("#play-again-btn");
  const joyBase = container.querySelector("#joystick-base");
  const joyKnob = container.querySelector("#joystick-knob");

  // Logical 2:1 pitch dimensions
  const W = 800;
  const H = 400;
  const GOAL_HEIGHT = 124;
  const GOAL_TOP = (H - GOAL_HEIGHT) / 2;
  const GOAL_BOTTOM = GOAL_TOP + GOAL_HEIGHT;

  let youScore = 0;
  let aiScore = 0;
  let timeLeft = MATCH_SECONDS;
  let difficulty = "medium";
  let gameOver = false;
  let countdownTime = 2.6; // Plays 3-2-1 automatically after flip finishes
  let pausedForGoal = 0;
  let expressionTimer = 0;
  let aiTimer = 0;
  let aiTargetX = W * 0.78;
  let aiTargetY = H / 2;

  const player = { x: 170, y: H / 2, vx: 0, vy: 0, r: 22, facingAngle: 0, treadOffset: 0, squash: 0, expression: "normal", blinkPhase: 0.4 };
  const ai = { x: W - 170, y: H / 2, vx: 0, vy: 0, r: 22, facingAngle: Math.PI, treadOffset: 0, squash: 0, expression: "normal", blinkPhase: 2.1 };
  const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 11 };

  const keys = new Set();
  const joyInput = { x: 0, y: 0 };
  let rafId = null;
  let lastFrameTime = performance.now();
  let isOffScreen = false;
  let visibilityObserver = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resetPositions() {
    player.x = 170;
    player.y = H / 2;
    player.vx = 0;
    player.vy = 0;
    player.facingAngle = 0;
    ai.x = W - 170;
    ai.y = H / 2;
    ai.vx = 0;
    ai.vy = 0;
    ai.facingAngle = Math.PI;
    ball.x = W / 2;
    ball.y = H / 2;
    ball.vx = 0;
    ball.vy = 0;
  }

  function showBanner(text) {
    bannerEl.textContent = text;
    bannerEl.hidden = false;
  }

  function hideBanner() {
    bannerEl.hidden = true;
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function restartMatch() {
    youScore = 0;
    aiScore = 0;
    timeLeft = MATCH_SECONDS;
    gameOver = false;
    pausedForGoal = 0;
    countdownTime = 2.6;
    player.expression = "normal";
    ai.expression = "normal";
    scoreYouEl.textContent = "0";
    scoreAiEl.textContent = "0";
    clockEl.textContent = formatClock(timeLeft);
    showBanner("3");
    resetPositions();
    canvas.focus({ preventScroll: true });
  }

  function endMatch() {
    gameOver = true;
    if (youScore > aiScore) {
      player.expression = "happy";
      ai.expression = "sad";
      showBanner("You win!");
    } else if (aiScore > youScore) {
      player.expression = "sad";
      ai.expression = "happy";
      showBanner("Computer wins");
    } else {
      showBanner("Draw");
    }
  }

  function handleGoal(whoScored) {
    if (whoScored === "you") {
      youScore += 1;
      scoreYouEl.textContent = String(youScore);
      player.expression = "happy";
      ai.expression = "sad";
    } else {
      aiScore += 1;
      scoreAiEl.textContent = String(aiScore);
      player.expression = "sad";
      ai.expression = "happy";
    }
    expressionTimer = 1.6;

    if (youScore >= WIN_SCORE || aiScore >= WIN_SCORE) {
      endMatch();
      return;
    }

    showBanner("GOAL!");
    pausedForGoal = 1.1;
    resetPositions();
  }

  function resolveRobotBallCollision(robot) {
    const dx = ball.x - robot.x;
    const dy = ball.y - robot.y;
    const dist = Math.hypot(dx, dy);
    const minDist = ball.r + robot.r;

    if (dist > 0 && dist < minDist) {
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = minDist - dist;
      ball.x += nx * overlap;
      ball.y += ny * overlap;

      const kickPower = Math.hypot(robot.vx, robot.vy) * 0.85 + 215;
      ball.vx = nx * kickPower + robot.vx * 0.35;
      ball.vy = ny * kickPower + robot.vy * 0.35;
      robot.squash = 1;
    }
  }

  function updateRobotVisualState(robot, dt) {
    const speed = Math.hypot(robot.vx, robot.vy);
    const desiredAngle =
      speed > 24
        ? Math.atan2(robot.vy, robot.vx)
        : Math.atan2(ball.y - robot.y, ball.x - robot.x);
    robot.facingAngle = lerpAngle(robot.facingAngle, desiredAngle, 0.14);
    robot.treadOffset += speed * dt * 0.2;
    robot.squash = Math.max(0, robot.squash - dt * 5.5);
  }

  function updatePhysics(dt) {
    if (gameOver) return;

    // 3-2-1 start countdown right after card flip
    if (countdownTime > 0) {
      countdownTime -= dt;
      if (countdownTime > 1.7) showBanner("3");
      else if (countdownTime > 0.85) showBanner("2");
      else if (countdownTime > 0) showBanner("1");
      else hideBanner();
      return;
    }

    if (expressionTimer > 0) {
      expressionTimer -= dt;
      if (expressionTimer <= 0) {
        player.expression = "normal";
        ai.expression = "normal";
      }
    }

    if (pausedForGoal > 0) {
      pausedForGoal -= dt;
      if (pausedForGoal <= 0) hideBanner();
      return;
    }

    timeLeft -= dt;
    clockEl.textContent = formatClock(timeLeft);
    if (timeLeft <= 0) {
      endMatch();
      return;
    }

    let ix = joyInput.x;
    let iy = joyInput.y;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) ix -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) ix += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW")) iy -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) iy += 1;

    const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }

    player.vx += ix * 1450 * dt;
    player.vy += iy * 1450 * dt;

    const level = AI_LEVELS[difficulty];
    aiTimer -= dt * 1000;
    if (aiTimer <= 0) {
      aiTimer = level.reactionMs;
      if (ball.x > W * 0.45) {
        aiTargetX = ball.x + 12;
        aiTargetY = ball.y;
      } else {
        aiTargetX = W * 0.8;
        aiTargetY = Math.max(GOAL_TOP + 18, Math.min(GOAL_BOTTOM - 18, ball.y));
      }
    }

    const adx = aiTargetX - ai.x;
    const ady = aiTargetY - ai.y;
    const adist = Math.hypot(adx, ady);
    if (adist > 6) {
      ai.vx += (adx / adist) * level.speed * 5 * dt;
      ai.vy += (ady / adist) * level.speed * 5 * dt;
    }

    player.vx *= 0.9;
    player.vy *= 0.9;
    ai.vx *= 0.9;
    ai.vy *= 0.9;
    ball.vx *= 0.985;
    ball.vy *= 0.985;

    player.x += player.vx * dt;
    player.y += player.vy * dt;
    ai.x += ai.vx * dt;
    ai.y += ai.vy * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    [player, ai].forEach((r) => {
      if (r.x < r.r) { r.x = r.r; r.vx *= -0.4; }
      if (r.x > W - r.r) { r.x = W - r.r; r.vx *= -0.4; }
      if (r.y < r.r) { r.y = r.r; r.vy *= -0.4; }
      if (r.y > H - r.r) { r.y = H - r.r; r.vy *= -0.4; }
    });

    if (ball.y < ball.r) { ball.y = ball.r; ball.vy *= -0.82; }
    if (ball.y > H - ball.r) { ball.y = H - ball.r; ball.vy *= -0.82; }

    const inGoalY = ball.y > GOAL_TOP && ball.y < GOAL_BOTTOM;
    if (ball.x < ball.r) {
      if (inGoalY) { handleGoal("ai"); return; }
      ball.x = ball.r;
      ball.vx *= -0.82;
    }
    if (ball.x > W - ball.r) {
      if (inGoalY) { handleGoal("you"); return; }
      ball.x = W - ball.r;
      ball.vx *= -0.82;
    }

    resolveRobotBallCollision(player);
    resolveRobotBallCollision(ai);
    updateRobotVisualState(player, dt);
    updateRobotVisualState(ai, dt);
  }

  function drawPitch(timeSec) {
    ctx.fillStyle = "#1D1D1F";
    ctx.fillRect(0, 0, W, H);

    // Subtle accent tint behind both goal mouths
    ctx.fillStyle = "rgba(41, 151, 255, 0.14)";
    ctx.fillRect(0, GOAL_TOP, 22, GOAL_HEIGHT);
    ctx.fillRect(W - 22, GOAL_TOP, 22, GOAL_HEIGHT);

    // Brighter pitch lines (~38% white)
    ctx.strokeStyle = "rgba(245, 245, 247, 0.38)";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 56, 0, Math.PI * 2);
    ctx.stroke();

    // Thicker goal posts
    ctx.strokeStyle = "#64D2FF";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(3, GOAL_TOP);
    ctx.lineTo(3, GOAL_BOTTOM);
    ctx.moveTo(W - 3, GOAL_TOP);
    ctx.lineTo(W - 3, GOAL_BOTTOM);
    ctx.stroke();

    // Draw both original mini robots
    drawRobot(ctx, player, ROBOT_COLORS.player, timeSec, reducedMotion);
    drawRobot(ctx, ai, ROBOT_COLORS.computer, timeSec, reducedMotion);

    // White glowing ball
    ctx.save();
    ctx.shadowColor = "#64D2FF";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = "#F5F5F7";
    ctx.fill();
    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;

    if (!document.hidden && !isOffScreen) {
      updatePhysics(dt);
      drawPitch(now / 1000);
    }

    rafId = window.requestAnimationFrame(loop);
  }

  function handleKeyDown(event) {
    const moveKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"];
    // Only capture Arrow/WASD keys while the soccer game is visible and running
    if (!isOffScreen && !gameOver && moveKeys.includes(event.code)) {
      event.preventDefault();
    }
    keys.add(event.code);
  }

  function handleKeyUp(event) {
    keys.delete(event.code);
  }

  function handleDiffClick(event) {
    difficulty = event.currentTarget.dataset.diff;
    diffBtns.forEach((b) => b.classList.remove("is-selected"));
    event.currentTarget.classList.add("is-selected");
    canvas.focus({ preventScroll: true });
  }

  let joyActive = false;
  function updateJoystick(clientX, clientY) {
    const rect = joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyInput.x = dx / maxR;
    joyInput.y = dy / maxR;
  }

  function handleJoyStart(e) {
    joyActive = true;
    const pt = e.touches ? e.touches[0] : e;
    updateJoystick(pt.clientX, pt.clientY);
  }

  function handleJoyMove(e) {
    if (!joyActive) return;
    e.preventDefault();
    const pt = e.touches ? e.touches[0] : e;
    updateJoystick(pt.clientX, pt.clientY);
  }

  function handleJoyEnd() {
    joyActive = false;
    joyKnob.style.transform = "translate(0, 0)";
    joyInput.x = 0;
    joyInput.y = 0;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  diffBtns.forEach((b) => b.addEventListener("click", handleDiffClick));
  playAgainBtn.addEventListener("click", restartMatch);
  joyBase.addEventListener("touchstart", handleJoyStart, { passive: true });
  joyBase.addEventListener("touchmove", handleJoyMove, { passive: false });
  joyBase.addEventListener("touchend", handleJoyEnd);
  joyBase.addEventListener("touchcancel", handleJoyEnd);

  // Automatically pause the soccer game when its card scrolls out of view
  if ("IntersectionObserver" in window) {
    const cardEl = container.closest(".project-card") || container;
    visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (isOffScreen) {
              isOffScreen = false;
              lastFrameTime = performance.now();
              if (!gameOver && countdownTime <= 0 && pausedForGoal <= 0) {
                hideBanner();
              }
            }
          } else {
            isOffScreen = true;
            keys.clear();
            if (!gameOver) {
              showBanner("Paused: scroll back to continue");
            }
          }
        });
      },
      { threshold: 0.1 }
    );
    visibilityObserver.observe(cardEl);
  }

  rafId = window.requestAnimationFrame(loop);

  return function cleanupSoccer() {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    if (visibilityObserver) {
      visibilityObserver.disconnect();
      visibilityObserver = null;
    }
    window.removeEventListener("resize", resizeCanvas);
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);
    diffBtns.forEach((b) => b.removeEventListener("click", handleDiffClick));
    playAgainBtn.removeEventListener("click", restartMatch);
    joyBase.removeEventListener("touchstart", handleJoyStart);
    joyBase.removeEventListener("touchmove", handleJoyMove);
    joyBase.removeEventListener("touchend", handleJoyEnd);
    joyBase.removeEventListener("touchcancel", handleJoyEnd);
  };
}

/* ==========================================================================
   7. WIRE UP ALL 3 FLIP CARDS
   ========================================================================== */
function initProjectCards() {
  const cards = document.querySelectorAll(".project-card[data-demo]");

  cards.forEach((card) => {
    const front = card.querySelector(".project-card__front");
    const openBtn = card.querySelector("[data-flip-open]");
    const closeBtn = card.querySelector("[data-flip-close]");

    if (openBtn) {
      openBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        flipCard(card);
      });
    }

    if (front) {
      front.addEventListener("click", (event) => {
        if (event.target.closest("a, summary, details, button")) return;
        event.preventDefault();
        flipCard(card);
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        unflipCard(card);
      });
    }
  });

  // Pressing Escape flips the active card back
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeFlippedCard) {
      event.preventDefault();
      unflipCard(activeFlippedCard);
    }
  });
}

document.addEventListener("DOMContentLoaded", initProjectCards);
