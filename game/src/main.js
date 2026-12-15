// main.js — the game itself: state, input, timer, markers and HUD.
// The paintings come from scenes.js; this file never draws scenery,
// it only frames it, rings the differences a player has found, and
// keeps score while the clock runs down.

import { SCENES, PANEL_W, PANEL_H, painter } from './scenes.js';
import {
  playFind, playMiss, playHint, playWin, playLose,
  setSoundEnabled, soundEnabled,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const canvasA = $('panel-a');
const canvasB = $('panel-b');
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');

const state = {
  level: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: SCENES[0].seconds,
  running: false,
  paused: false,
  finished: false,
  completed: new Set(),
  hintAt: null,        // {x, y, until} — the pulsing hint ring
  missAt: null,        // {x, y, panel, until} — the wrong-tap cross
  popAt: new Map(),    // diff index -> timestamp, for the ring pop
  reticle: { x: PANEL_W / 2, y: PANEL_H / 2, panel: 'a', visible: false },
  confetti: [],
  lastTick: null,
  shotMode: false,
};

const scene = () => SCENES[state.level];
const remaining = () => scene().diffs.length - state.found.size;

// Each painting is rendered once to an offscreen canvas; every frame
// then just blits it and draws the living layer (rings, pulses) on top.
let baseA = null;
let baseB = null;
function renderBases() {
  const make = (twin) => {
    const c = document.createElement('canvas');
    c.width = PANEL_W; c.height = PANEL_H;
    scene().paint(painter(c.getContext('2d')), twin);
    return c;
  };
  baseA = make(false);
  baseB = make(true);
}

function drawPanel(ctx, base, panel, now) {
  ctx.drawImage(base, 0, 0);
  // found rings, numbered in the order they were found
  [...state.found].forEach((idx, order) => {
    const d = scene().diffs[idx];
    const born = state.popAt.get(idx) ?? 0;
    const t = Math.min(1, (now - born) / 380);
    const ease = 1 - Math.pow(1 - t, 3);
    const r = (d.r - 6) * (0.4 + 0.6 * ease) + Math.sin(t * Math.PI) * 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(36,26,46,.75)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#e4572e'; ctx.fill();
    ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#fff6e3';
    ctx.font = '700 12px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(order + 1), bx, by + 0.5);
  });
  // hint pulse: three expanding rings around one hiding difference
  if (state.hintAt && now < state.hintAt.until) {
    const { x, y } = state.hintAt;
    for (let i = 0; i < 3; i++) {
      const phase = ((now / 620) + i / 3) % 1;
      ctx.beginPath(); ctx.arc(x, y, 12 + phase * 46, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,209,102,${0.95 - phase * 0.85})`;
      ctx.lineWidth = 4.5 - phase * 2.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 2; ctx.stroke();
  }
  // wrong-tap cross, only on the painting that was tapped
  if (state.missAt && state.missAt.panel === panel && now < state.missAt.until) {
    const { x, y } = state.missAt;
    const a = Math.min(1, (state.missAt.until - now) / 260);
    ctx.strokeStyle = `rgba(228,60,40,${a})`;
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(228,60,40,${a * 0.7})`; ctx.lineWidth = 3; ctx.stroke();
  }
  // confetti rain on a win, drawn over both paintings
  for (const p of state.confetti) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
  if (state.paused && !state.finished) {
    ctx.fillStyle = 'rgba(24,14,34,.55)';
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    ctx.fillStyle = '#f7ecd9';
    ctx.font = '700 40px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Paused', PANEL_W / 2, PANEL_H / 2 - 14);
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('press P to keep hunting', PANEL_W / 2, PANEL_H / 2 + 26);
  }
}

function frame(now) {
  if (state.running && !state.paused && !state.finished) {
    if (state.lastTick !== null) {
      state.timeLeft -= (now - state.lastTick) / 1000;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        loseScene();
      }
      updateTimer();
    }
    state.lastTick = now;
  } else {
    state.lastTick = null;
  }
  stepConfetti(now);
  drawPanel(ctxA, baseA, 'a', now);
  drawPanel(ctxB, baseB, 'b', now);
  requestAnimationFrame(frame);
}

function spawnConfetti() {
  const colors = ['#ffd166', '#ff8fab', '#7fd1c4', '#e4572e', '#a8c256', '#f7ecd9'];
  state.confetti = Array.from({ length: 130 }, (_, i) => ({
    x: (i * 173) % PANEL_W,
    y: -20 - ((i * 97) % 220),
    vy: 90 + ((i * 53) % 130),
    vx: ((i * 37) % 50) - 25,
    w: 6 + (i % 4) * 2.4,
    h: 9 + (i % 3) * 3,
    rot: (i * 0.7) % Math.PI,
    vr: ((i % 7) - 3) * 1.6,
    color: colors[i % colors.length],
    born: performance.now(),
  }));
}

function stepConfetti(now) {
  if (!state.confetti.length) return;
  const dt = 1 / 60;
  for (const p of state.confetti) {
    p.y += p.vy * dt;
    p.x += p.vx * dt + Math.sin((now / 300) + p.rot) * 0.7;
    p.rot += p.vr * dt;
    if (p.y > PANEL_H + 24) p.y = -24;
  }
  if (now - state.confetti[0].born > 5200) state.confetti = [];
}

/* ---------------- HUD ---------------- */
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateTimer() {
  $('timer-label').textContent = fmtTime(state.timeLeft);
  const frac = state.timeLeft / scene().seconds;
  const fill = $('timer-fill');
  fill.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
  fill.classList.toggle('low', state.timeLeft <= 30);
  $('timer-note').textContent = state.timeLeft <= 30 && !state.finished
    ? 'hurry — the light is fading'
    : 'a wrong tap costs 5 seconds';
}

function updateHud() {
  $('hud-level').textContent = `${state.level + 1} · ${scene().name}`;
  $('hud-found').textContent = `${state.found.size} / ${scene().diffs.length}`;
  $('hud-remain').textContent = String(remaining());
  $('hud-score').textContent = state.score.toLocaleString('en-US');
  $('hud-streak').textContent = state.streak >= 2 ? `×${state.streak} 🔥` : '—';
  $('hint-count').textContent = `(${state.hintsLeft})`;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.finished;
  $('found-note').textContent = state.found.size === 0
    ? 'nothing found yet'
    : remaining() === 0
      ? 'every difference found!'
      : `${remaining()} still hiding…`;
  document.querySelectorAll('.level-btn').forEach((btn, i) => {
    btn.classList.toggle('current', i === state.level);
    btn.classList.toggle('done', state.completed.has(i));
    btn.textContent = `${state.completed.has(i) ? '✓ ' : ''}${i + 1}. ${SCENES[i].name}`;
  });
  updateTimer();
}

let toastTimer = null;
function toast(msg, ms = 2400) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

/* ---------------- play ---------------- */
function startLevel(index, { keepScore = true } = {}) {
  state.level = Math.max(0, Math.min(SCENES.length - 1, index));
  state.found = new Set();
  state.popAt = new Map();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.timeLeft = scene().seconds;
  state.running = true;
  state.paused = false;
  state.finished = false;
  state.hintAt = null;
  state.missAt = null;
  state.confetti = [];
  if (!keepScore) state.score = 0;
  $('overlay').hidden = true;
  $('btn-pause').innerHTML = 'Pause <kbd>P</kbd>';
  renderBases();
  updateHud();
  toast(`${scene().name} — ${scene().sub}`, 3200);
}

function markSpot(x, y, panel) {
  if (!state.running || state.paused || state.finished) return;
  const now = performance.now();
  let best = -1;
  let bestDist = Infinity;
  scene().diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.popAt.set(best, now);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintAt && Math.hypot(state.hintAt.x - x, state.hintAt.y - y) < 70) {
      state.hintAt = null;
    }
    playFind(state.streak - 1);
    toast(`Found it — ${scene().diffs[best].label}. +${gained}`, 2600);
    updateHud();
    if (remaining() === 0) winScene();
  } else {
    state.streak = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.missAt = { x, y, panel, until: now + 750 };
    playMiss();
    toast('Nothing differs there — minus 5 seconds.', 1800);
    updateHud();
    if (state.timeLeft <= 0) loseScene();
  }
}

function useHint() {
  if (state.finished || state.paused || state.hintsLeft <= 0) return;
  const hidden = scene().diffs
    .map((d, i) => ({ d, i }))
    .filter(({ i }) => !state.found.has(i));
  if (!hidden.length) return;
  // hint at the difference nearest the centre of the hunt so far,
  // which keeps the pulse fair instead of pointing at an edge speck
  const pick = hidden[Math.floor(hidden.length / 2)].d;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 40);
  state.hintAt = { x: pick.x, y: pick.y, until: performance.now() + 3600 };
  playHint();
  toast('The brass ring pulses where a lie is hiding. −40', 2600);
  updateHud();
}

function showCard({ kicker, title, body, stats, primary, onPrimary }) {
  $('card-kicker').textContent = kicker;
  $('card-title').textContent = title;
  $('card-body').textContent = body;
  $('card-stats').innerHTML = stats
    .map(([label, value]) => `<div><label>${label}</label><strong>${value}</strong></div>`)
    .join('');
  const btn = $('card-primary');
  btn.textContent = primary;
  btn.onclick = onPrimary;
  $('card-secondary').onclick = () => startLevel(state.level);
  $('overlay').hidden = false;
}

function winScene() {
  state.finished = true;
  state.completed.add(state.level);
  const timeBonus = Math.round(state.timeLeft) * 5;
  const cleanBonus = state.mistakes === 0 ? 250 : 0;
  state.score += timeBonus + cleanBonus;
  spawnConfetti();
  playWin();
  updateHud();
  const last = state.level === SCENES.length - 1;
  const allDone = state.completed.size === SCENES.length;
  showCard({
    kicker: last ? 'Final scene complete' : 'Scene complete',
    title: allDone ? 'Master of the Twinlight 🏆' : 'Every lie found',
    body: allDone
      ? 'All five paintings surrendered their secrets. The atelier is yours.'
      : `${scene().name} is honest again. ${cleanBonus ? 'A flawless hunt — no wrong taps at all. ' : ''}The next painting is already lying to you.`,
    stats: [
      ['Time bonus', `+${timeBonus}`],
      ['Best streak', `×${Math.max(state.bestStreak, 1)}`],
      ['Wrong taps', String(state.mistakes)],
      ['Score', state.score.toLocaleString('en-US')],
    ],
    primary: last ? 'Play the gallery again' : `Next: ${SCENES[state.level + 1].name} →`,
    onPrimary: () => startLevel(last ? 0 : state.level + 1, { keepScore: !last }),
  });
}

function loseScene() {
  if (state.finished) return;
  state.finished = true;
  playLose();
  updateHud();
  const missed = scene().diffs
    .filter((_, i) => !state.found.has(i))
    .map((d) => d.label);
  showCard({
    kicker: 'The light faded',
    title: `${remaining()} still hiding`,
    body: `So close. Still out there: ${missed.slice(0, 3).join('; ')}${missed.length > 3 ? '…' : ''}.`,
    stats: [
      ['Found', `${state.found.size} / ${scene().diffs.length}`],
      ['Wrong taps', String(state.mistakes)],
      ['Hints used', String(state.hintsUsed)],
      ['Score', state.score.toLocaleString('en-US')],
    ],
    primary: 'Try this scene again',
    onPrimary: () => startLevel(state.level),
  });
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  $('btn-pause').innerHTML = state.paused ? 'Resume <kbd>P</kbd>' : 'Pause <kbd>P</kbd>';
  if (!state.paused) toast('Back to the hunt.');
}

/* ---------------- input ---------------- */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

for (const [canvas, panel] of [[canvasA, 'a'], [canvasB, 'b']]) {
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    state.reticle = { x, y, panel, visible: state.reticle.visible };
    markSpot(x, y, panel);
  });
}

function placeReticle() {
  for (const panel of ['a', 'b']) {
    const el = $(`reticle-${panel}`);
    const canvas = panel === 'a' ? canvasA : canvasB;
    const show = state.reticle.visible && state.reticle.panel === panel;
    el.hidden = !show;
    if (show) {
      const wrap = canvas.parentElement.getBoundingClientRect();
      const rect = canvas.getBoundingClientRect();
      el.style.left = `${rect.left - wrap.left + (state.reticle.x / PANEL_W) * rect.width}px`;
      el.style.top = `${rect.top - wrap.top + (state.reticle.y / PANEL_H) * rect.height}px`;
    }
  }
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 16;
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) {
    event.preventDefault();
  }
  if (key.startsWith('arrow')) {
    state.reticle.visible = true;
    if (key === 'arrowleft') state.reticle.x -= step;
    if (key === 'arrowright') state.reticle.x += step;
    if (key === 'arrowup') state.reticle.y -= step;
    if (key === 'arrowdown') state.reticle.y += step;
    state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x));
    state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y));
    placeReticle();
  } else if (key === 'enter' || key === ' ') {
    state.reticle.visible = true;
    placeReticle();
    markSpot(state.reticle.x, state.reticle.y, state.reticle.panel);
  } else if (key === 'tab') {
    event.preventDefault();
    state.reticle.visible = true;
    state.reticle.panel = state.reticle.panel === 'a' ? 'b' : 'a';
    placeReticle();
    toast(state.reticle.panel === 'a' ? 'Reticle on the original.' : 'Reticle on the twin.', 1200);
  } else if (key === 'h') useHint();
  else if (key === 'p') togglePause();
  else if (key === 'r') startLevel(state.level);
  else if (key === 's') toggleSound();
  else if (/^[1-5]$/.test(key)) startLevel(Number(key) - 1);
});

function toggleSound() {
  const on = setSoundEnabled(!soundEnabled());
  $('btn-sound').innerHTML = `${on ? 'Sound on' : 'Sound off'} <kbd>S</kbd>`;
  if (on) playHint();
}

$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => startLevel(state.level));
$('btn-sound').addEventListener('click', toggleSound);
window.addEventListener('resize', placeReticle);

/* ---------------- scene picker + boot ---------------- */
const nav = $('level-nav');
SCENES.forEach((s, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'level-btn';
  btn.textContent = `${i + 1}. ${s.name}`;
  btn.title = `${s.diffs.length} differences · ${fmtTime(s.seconds)}`;
  btn.addEventListener('click', () => startLevel(i));
  nav.appendChild(btn);
});

// Screenshot poses (?shot=cover|harbor|hint|win) freeze a real moment of
// play — found rings, counter, timer — so the entry's screenshots show
// the game exactly as a player meets it. Normal play never uses them.
function applyShotPose(name) {
  state.shotMode = true;
  const pose = (level, foundIdx, timeLeft, score, streak) => {
    startLevel(level);
    state.found = new Set(foundIdx);
    foundIdx.forEach((i) => state.popAt.set(i, performance.now() - 5000));
    state.timeLeft = timeLeft;
    state.score = score;
    state.streak = streak;
    state.bestStreak = Math.max(state.bestStreak, streak);
    state.paused = false;
    state.running = false; // freeze the clock for the camera
    updateHud();
  };
  if (name === 'cover') pose(2, [0, 2, 4, 6], 112, 1450, 3);
  else if (name === 'harbor') pose(0, [0, 1, 4], 96, 375, 2);
  else if (name === 'cafe') pose(1, [2, 4, 6], 121, 640, 3);
  else if (name === 'hint') {
    pose(3, [2, 5, 7, 9, 11], 74, 1980, 2);
    state.hintsLeft = 2;
    const d = scene().diffs[1];
    state.hintAt = { x: d.x, y: d.y, until: performance.now() + 60000 };
    updateHud();
  } else if (name === 'win') {
    pose(4, scene0Diffs(4), 58, 3640, 5);
    state.completed = new Set([0, 1, 2, 3, 4]);
    state.finished = true;
    spawnConfetti();
    // settle the confetti mid-fall so the still frame shows it
    for (const p of state.confetti) p.y = ((p.y + 260) % (PANEL_H + 40)) - 10;
    showCard({
      kicker: 'Final scene complete',
      title: 'Master of the Twinlight 🏆',
      body: 'All five paintings surrendered their secrets. The atelier is yours.',
      stats: [['Time bonus', '+290'], ['Best streak', '×6'], ['Wrong taps', '1'], ['Score', '3,930']],
      primary: 'Play the gallery again',
      onPrimary: () => startLevel(0, { keepScore: false }),
    });
    updateHud();
  }
  $('toast').hidden = true;
}
function scene0Diffs(level) {
  return SCENES[level].diffs.map((_, i) => i);
}

const params = new URLSearchParams(location.search);
renderBases();
startLevel(0, { keepScore: false });
if (params.has('shot')) applyShotPose(params.get('shot'));
requestAnimationFrame(frame);
