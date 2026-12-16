import { LEVELS } from './scenes.js';
import { GameAudio } from './audio.js';

const $ = (selector) => document.querySelector(selector);
const menuScreen = $('#menu-screen');
const gameScreen = $('#game-screen');
const canvases = [$('#left-picture'), $('#right-picture')];
const audio = new GameAudio();

const state = {
  scene: 'menu',
  levelIndex: 0,
  level: LEVELS[0],
  differences: LEVELS[0].differences.map((difference) => ({ ...difference, found: false })),
  startedAt: 0,
  penaltySeconds: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  mistakes: 0,
  score: 1000,
  hintTarget: null,
  hintExpires: 0,
  recentFound: new Map(),
  lastTick: 0,
};

window.spotGame = { state: state.scene, level: state.level, differences: state.differences };

function publishHook() {
  window.spotGame.state = state.scene;
  window.spotGame.level = state.level;
  window.spotGame.differences = state.differences;
}

function formatTime(seconds) {
  const value = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

function timeLeft() {
  const secondsElapsed = state.startedAt ? (performance.now() - state.startedAt) / 1000 : 0;
  return Math.max(0, state.level.duration - secondsElapsed - state.penaltySeconds);
}

function currentScore() {
  return Math.max(0, 1000 - state.mistakes * 55 - state.hintsUsed * 35);
}

function makeCanvasSharp(canvas) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(1000 * ratio);
  const height = Math.round(560 * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

function drawRing(ctx, difference, time, isHint = false) {
  const { x, y, radius } = difference;
  ctx.save();
  ctx.translate(x, y);
  if (isHint) {
    const phase = ((time % 1100) / 1100) * Math.PI * 2;
    const swell = (Math.sin(phase) + 1) / 2;
    ctx.globalAlpha = .67 + swell * .3;
    ctx.strokeStyle = '#fff1be';
    ctx.lineWidth = 3 + swell * 1.4;
    ctx.shadowColor = '#ffdb91';
    ctx.shadowBlur = 17 + swell * 12;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 7 + swell * 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = .42;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 19 + swell * 5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const age = Math.max(0, time - (state.recentFound.get(difference.id) ?? time));
    const bloom = Math.max(0, 1 - age / 950);
    ctx.strokeStyle = '#fff0bd';
    ctx.lineWidth = 2.8;
    ctx.shadowColor = '#ffd778';
    ctx.shadowBlur = 8 + bloom * 15;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = .6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 10 + bloom * 6, 0, Math.PI * 2);
    ctx.stroke();
    const sparkleCount = 7;
    for (let i = 0; i < sparkleCount; i++) {
      const angle = (Math.PI * 2 * i / sparkleCount) - Math.PI / 2 + time / 1800;
      const distance = radius + 6 + bloom * 13 + Math.sin(time / 160 + i) * 2;
      const sx = Math.cos(angle) * distance;
      const sy = Math.sin(angle) * distance;
      const size = i % 2 ? 1.5 : 2.2;
      ctx.globalAlpha = .35 + bloom * .5;
      ctx.fillStyle = '#fff2c8';
      ctx.beginPath();
      ctx.arc(sx, sy, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function renderPictures(time = performance.now()) {
  const mutations = new Set(state.differences.map((difference) => difference.id));
  for (const [index, canvas] of canvases.entries()) {
    const ctx = makeCanvasSharp(canvas);
    state.level.draw(ctx, index === 0 ? new Set() : mutations);
    for (const difference of state.differences) {
      if (difference.found) drawRing(ctx, difference, time);
      else if (difference.id === state.hintTarget && time < state.hintExpires) drawRing(ctx, difference, time, true);
    }
  }
}

function updateDots() {
  const dots = $('#progress-dots');
  dots.replaceChildren();
  for (const difference of state.differences) {
    const dot = document.createElement('span');
    dot.className = `progress-dot${difference.found ? ' filled' : ''}`;
    dot.setAttribute('aria-hidden', 'true');
    dots.append(dot);
  }
  dots.setAttribute('aria-label', `${state.differences.filter((difference) => difference.found).length} of ${state.differences.length} differences found`);
}

function updateHud() {
  const found = state.differences.filter((difference) => difference.found).length;
  const remaining = state.differences.length - found;
  $('#found-count').textContent = String(found);
  $('#total-count').textContent = String(state.differences.length);
  $('#remaining-count').textContent = `${remaining} ${remaining === 1 ? 'remains' : 'remain'}`;
  $('#timer').textContent = formatTime(timeLeft());
  $('#score').textContent = (state.scene === 'complete' ? state.score : currentScore()).toLocaleString('en-US');
  $('#hint-count').textContent = String(state.hintsLeft);
  $('#hint-button').disabled = state.hintsLeft <= 0 || state.scene !== 'playing' || found === state.differences.length;
  updateDots();
}

function setScene(scene) {
  state.scene = scene;
  menuScreen.hidden = scene !== 'menu';
  gameScreen.hidden = scene === 'menu';
  publishHook();
}

function startLevel(index = 0) {
  const level = LEVELS[index];
  if (!level?.available || typeof level.draw !== 'function') return;
  state.levelIndex = index;
  state.level = level;
  $('#campaign-finish').hidden = true;
  document.querySelectorAll('.level-card').forEach((card, cardIndex) => {
    card.classList.toggle('selected', cardIndex === index);
  });
  $('#level-name').textContent = level.name;
  document.querySelectorAll('.picture-caption-right').forEach((caption) => {
    caption.textContent = level.name.toUpperCase();
  });
  state.differences = level.differences.map((difference) => ({ ...difference, found: false }));
  state.startedAt = performance.now();
  state.penaltySeconds = 0;
  state.hintsLeft = level.hints;
  state.hintsUsed = 0;
  state.mistakes = 0;
  state.score = 1000;
  state.hintTarget = null;
  state.hintExpires = 0;
  state.recentFound.clear();
  $('#completion-overlay').hidden = true;
  $('#complete-title').innerHTML = 'Well <em>spotted.</em>';
  $('.completion-card .eyebrow').textContent = 'THE SCENE IS YOURS';
  $('.complete-copy').textContent = 'Every little mystery, brought into the light.';
  $('#next-button-label').textContent = index === LEVELS.length - 1 ? 'Finish all three' : 'Next level';
  $('#completion-menu-button').hidden = false;
  setScene('playing');
  updateHud();
  renderPictures();
  audio.tone(523, 0, .13, .045);
  audio.tone(659, .09, .2, .035);
}

function returnToMenu() {
  state.hintTarget = null;
  $('#completion-overlay').hidden = true;
  setScene('menu');
}

function finishLevel() {
  if (state.scene !== 'playing') return;
  const remaining = timeLeft();
  state.scene = 'complete';
  state.hintTarget = null;
  const timeBonus = Math.floor(remaining * 1.4);
  const isFinalScene = state.levelIndex === LEVELS.length - 1;
  state.score = currentScore() + timeBonus;
  const stars = state.mistakes === 0 && remaining >= 120 ? 3 : state.mistakes <= 2 && remaining >= 30 ? 2 : 1;
  $('#final-score').textContent = state.score.toLocaleString('en-US');
  $('#final-time').textContent = formatTime(remaining);
  $('#final-mistakes').textContent = String(state.mistakes);
  $('#score-breakdown').textContent = `${currentScore()} discovery points  ·  +${timeBonus} time bonus`;
  if (isFinalScene) {
    $('#complete-title').textContent = 'You finished all three scenes';
    $('.completion-card .eyebrow').textContent = 'THE WHOLE HARBOR IS YOURS';
    $('.complete-copy').textContent = 'Three little worlds, every mystery found.';
    $('#next-button-label').textContent = 'Back to the harbor map';
    $('#completion-menu-button').hidden = true;
  }
  $('#star-rating').innerHTML = `${stars >= 1 ? '★' : '☆'} <span>${stars >= 2 ? '★' : '☆'}</span> ${stars >= 3 ? '★' : '☆'}`;
  $('#star-rating').setAttribute('aria-label', `${stars} ${stars === 1 ? 'star' : 'stars'}`);
  publishHook();
  updateHud();
  $('#completion-overlay').hidden = false;
  audio.complete();
}

function flashWrong(canvas, x, y) {
  const card = canvas.closest('.picture-card');
  card.classList.remove('shake');
  void card.offsetWidth;
  card.classList.add('shake');
  const flash = card.querySelector('.x-flash');
  flash.style.left = `${x / 1000 * 100}%`;
  flash.style.top = `${y / 560 * 100}%`;
  flash.classList.remove('show');
  void flash.offsetWidth;
  flash.classList.add('show');
}

function registerFound(difference) {
  difference.found = true;
  state.recentFound.set(difference.id, performance.now());
  state.hintTarget = null;
  updateHud();
  publishHook();
  renderPictures();
  audio.found();
  if (state.differences.every((entry) => entry.found)) finishLevel();
}

function onPictureClick(event) {
  if (state.scene !== 'playing') return;
  const canvas = event.currentTarget;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * 1000;
  const y = (event.clientY - rect.top) / rect.height * 560;
  const difference = state.differences.find((entry) => !entry.found && Math.hypot(entry.x - x, entry.y - y) <= entry.radius);
  if (difference) {
    registerFound(difference);
    return;
  }
  state.mistakes += 1;
  state.penaltySeconds += 10;
  updateHud();
  flashWrong(canvas, x, y);
  audio.wrong();
}

function useHint() {
  if (state.scene !== 'playing' || state.hintsLeft <= 0) return;
  const target = state.differences.find((difference) => !difference.found);
  if (!target) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintTarget = target.id;
  state.hintExpires = performance.now() + 5000;
  $('#hint-button').classList.remove('pulse');
  void $('#hint-button').offsetWidth;
  $('#hint-button').classList.add('pulse');
  updateHud();
  renderPictures();
  audio.hint();
}

function drawMenuBackdrop() {
  const canvas = $('#menu-canvas');
  const ctx = makeCanvasSharp(canvas);
  LEVELS[0].draw(ctx);
}

function drawMenuThumbnails() {
  for (const [index, level] of LEVELS.entries()) {
    const canvas = $(`#thumbnail-${index}`);
    const ctx = makeCanvasSharp(canvas);
    level.draw(ctx);
    const card = document.querySelector(`.level-card[data-level="${index}"]`);
    card.setAttribute('aria-label', `Select ${level.name}, ${level.differences.length} differences`);
    const name = card.querySelector('.card-meta strong');
    const details = card.querySelector('.card-meta small');
    name.textContent = level.name;
    details.innerHTML = `${level.differences.length} differences <span>·</span> ${formatTime(level.duration)}`;
  }
}

function tick() {
  const now = performance.now();
  if (state.scene === 'playing') {
    if (state.hintTarget && now >= state.hintExpires) {
      state.hintTarget = null;
      renderPictures(now);
    }
    if (now - state.lastTick >= 250) {
      state.lastTick = now;
      updateHud();
    }
    renderPictures(now);
  }
  requestAnimationFrame(tick);
}

$('#play-button').addEventListener('click', () => startLevel(state.levelIndex));
document.querySelectorAll('.level-card:not(:disabled)').forEach((card) => {
  card.addEventListener('click', () => {
    startLevel(Number(card.dataset.level));
  });
});
$('#restart-button').addEventListener('click', () => startLevel(state.levelIndex));
$('#replay-button').addEventListener('click', () => startLevel(state.levelIndex));
$('#menu-button').addEventListener('click', returnToMenu);
$('#home-button').addEventListener('click', returnToMenu);
$('#completion-menu-button').addEventListener('click', returnToMenu);
$('#next-button').addEventListener('click', () => {
  if (state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1);
  } else {
    returnToMenu();
    $('#campaign-finish').hidden = false;
  }
});
$('#hint-button').addEventListener('click', useHint);
canvases.forEach((canvas) => canvas.addEventListener('click', onPictureClick));
$('#mute-button').addEventListener('click', () => {
  audio.setMuted(!audio.muted);
  $('#mute-button').setAttribute('aria-label', audio.muted ? 'Unmute sound' : 'Mute sound');
  $('#mute-icon').textContent = audio.muted ? '♪̸' : '♫';
  $('#mute-button').classList.toggle('muted', audio.muted);
});

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (event.key.toLowerCase() === 'm') {
    $('#mute-button').click();
  } else if (event.key.toLowerCase() === 'h' && state.scene === 'playing') {
    useHint();
  } else if (event.key.toLowerCase() === 'r' && state.scene !== 'menu') {
    startLevel(state.levelIndex);
  } else if (event.key === 'Escape') {
    if (state.scene !== 'menu') returnToMenu();
  } else if (state.scene === 'menu' && /^[1-3]$/.test(event.key)) {
    const index = Number(event.key) - 1;
    $('#campaign-finish').hidden = true;
    startLevel(index);
  }
});

window.addEventListener('resize', () => {
  if (state.scene === 'menu') drawMenuBackdrop();
  else renderPictures();
});

drawMenuBackdrop();
drawMenuThumbnails();
requestAnimationFrame(tick);
