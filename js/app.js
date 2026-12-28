/* ============================================================
   Xúc Xắc Yêu Thương — game logic
   ============================================================ */
(function () {
  'use strict';

  const { ICONS, CATS, TILES, DECKS } = window.GAME_DATA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const SAVE_KEY = 'xuc-xac-yeu-thuong-save-v1';
  const SOUND_KEY = 'xuc-xac-yeu-thuong-sound';
  const TILE_COUNT = TILES.length;
  const TARGETS = [15, 25, 35];
  const DEFAULT_NAMES = ['Anh', 'Em'];
  const PLAYER_COLORS = ['#c1474f', '#27766a'];
  const PIPS = {
    1: [[2, 2]],
    2: [[1, 1], [3, 3]],
    3: [[1, 1], [2, 2], [3, 3]],
    4: [[1, 1], [1, 3], [3, 1], [3, 3]],
    5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
    6: [[1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3]]
  };
  const CHANCE_POOL = ['dare', 'dare', 'dare', 'self', 'self', 'date', 'date', 'date', 'memory', 'memory', 'sweet', 'hug'];
  const WISH_SECOND_POOL = ['self', 'date', 'memory'];
  const LOG_STYLES = {
    start: { icon: 'home', c: '#6c2235', b: '#f5e5d2' },
    dare: { icon: 'bolt', c: '#a83a47', b: '#fae3e1' },
    self: { icon: 'leaf', c: '#3d6b58', b: '#e2eee7' },
    date: { icon: 'calendar', c: '#a06a16', b: '#faeccd' },
    memory: { icon: 'camera', c: '#38657f', b: '#e3eef5' },
    chance: { icon: 'gift', c: '#6d4174', b: '#efe3f0' },
    sweet: { icon: 'message', c: '#984862', b: '#f8e7ed' },
    hug: { icon: 'hug', c: '#a23058', b: '#f9e0e9' },
    wish: { icon: 'star', c: '#8f641d', b: '#fbf0d6' },
    bonus: { icon: 'heartFilled', c: '#b23e4c', b: '#fbe5e3' },
    info: { icon: 'sparkles', c: '#8d6a48', b: '#f5eadc' },
    win: { icon: 'trophy', c: '#9a6a25', b: '#f7e7c8' }
  };

  const PHASE_LABEL = { idle: 'Sẵn sàng', rolling: 'Đang gieo', moving: 'Đang di chuyển', card: 'Đang xem lá bài', wish: 'Đang ước', settling: 'Đang cộng điểm', gameover: 'Kết thúc' };

  const dom = {};
  let state;
  let ui = {
    setupOpen: true,
    activeCard: null,
    wishOptions: null,
    hint: '',
    lastScores: [0, 0],
    toastTimer: null,
    rollToken: 0,
    pendingTimers: [],
    lastWinnerShown: false,
    forcedDice: null
  };
  let audioCtx = null;

  /* ---------------- utilities ---------------- */
  function esc(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function svgIcon(name) {
    const body = ICONS[name] || ICONS.heart;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }
  function iconSpan(name) { return `<span class="ico">${svgIcon(name)}</span>`; }
  function hydrateIcons(root = document) {
    $$('[data-ico]', root).forEach(el => { el.innerHTML = svgIcon(el.dataset.ico); });
  }
  function initialOf(name) {
    const chars = Array.from(String(name || '').trim());
    return chars.length ? chars[0].toUpperCase() : '♥';
  }
  function clampInt(v, min, max) { return Math.max(min, Math.min(max, Math.floor(Number(v) || 0))); }
  function randomInt(max) { return Math.floor(Math.random() * max); }
  function pick(arr) { return arr[randomInt(arr.length)]; }
  function fillText(template, self, other) {
    return String(template).split('{self}').join(self).split('{other}').join(other);
  }
  function wait(ms) { return new Promise(resolve => { const id = setTimeout(resolve, ms); ui.pendingTimers.push(id); }); }
  function clearWaitTimers() { ui.pendingTimers.forEach(clearTimeout); ui.pendingTimers = []; }
  function playerName(i) { return state.players[i].name; }
  function currentName() { return state.players[state.current].name; }
  function roleFor(catKey) {
    const actor = CATS[catKey].actor;
    if (actor === 'partner') return 'other';
    if (actor === 'self') return 'self';
    if (actor === 'both') return 'both';
    return 'self';
  }

  /* ---------------- state ---------------- */
  function createState(names, target) {
    const sound = state ? state.sound : true;
    return {
      version: 1,
      started: true,
      finished: false,
      winner: null,
      phase: 'idle',
      target,
      current: 0,
      players: [
        { name: names[0], score: 0, pos: 0, completed: 0, skipped: 0, rolls: 0, bonus: 0 },
        { name: names[1], score: 0, pos: 0, completed: 0, skipped: 0, rolls: 0, bonus: 0 }
      ],
      dice: [5, 3],
      lastRoll: null,
      used: {},
      log: [],
      sound
    };
  }
  function emptyState() {
    return {
      version: 1, started: false, finished: false, winner: null, phase: 'setup', target: 25, current: 0,
      players: [
        { name: 'Anh', score: 0, pos: 0, completed: 0, skipped: 0, rolls: 0, bonus: 0 },
        { name: 'Em', score: 0, pos: 0, completed: 0, skipped: 0, rolls: 0, bonus: 0 }
      ],
      dice: [5, 3], lastRoll: null, used: {}, log: [], sound: true
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!saved || saved.version !== 1 || !saved.started || !Array.isArray(saved.players) || saved.players.length !== 2) return false;
      const target = TARGETS.includes(Number(saved.target)) ? Number(saved.target) : 25;
      const players = saved.players.map((p, i) => ({
        name: Array.from(String(p && p.name ? p.name : DEFAULT_NAMES[i]).replace(/\s+/g, ' ').trim()).slice(0, 16).join('') || DEFAULT_NAMES[i],
        score: clampInt(p && p.score, 0, 999),
        pos: ((Math.floor(Number(p && p.pos) || 0) % TILE_COUNT) + TILE_COUNT) % TILE_COUNT,
        completed: clampInt(p && p.completed, 0, 999),
        skipped: clampInt(p && p.skipped, 0, 999),
        rolls: clampInt(p && p.rolls, 0, 999),
        bonus: clampInt(p && p.bonus, 0, 999)
      }));
      const used = {};
      if (saved.used && typeof saved.used === 'object') {
        Object.keys(DECKS).forEach(k => {
          const arr = Array.isArray(saved.used[k]) ? saved.used[k].filter(n => Number.isInteger(n) && n >= 0 && n < DECKS[k].length) : [];
          used[k] = arr;
        });
      }
      const log = Array.isArray(saved.log) ? saved.log.slice(0, 50).filter(e => e && typeof e.html === 'string' && LOG_STYLES[e.icon || 'info']) : [];
      const finished = !!saved.finished;
      const winner = finished && (saved.winner === 0 || saved.winner === 1) ? saved.winner : null;
      const dice = Array.isArray(saved.dice) && saved.dice.length === 2 ? saved.dice.map(n => clampInt(n, 1, 6)) : [5, 3];
      state = {
        version: 1, started: true, finished: finished && winner !== null, winner, phase: finished ? 'gameover' : 'idle',
        target, current: saved.current === 1 ? 1 : 0, players, dice,
        lastRoll: saved.lastRoll && Array.isArray(saved.lastRoll.dice) ? { dice: saved.lastRoll.dice.map(n => clampInt(n, 1, 6)), sum: clampInt(saved.lastRoll.sum, 2, 12), doubles: !!saved.lastRoll.doubles, by: saved.lastRoll.by === 1 ? 1 : 0 } : null,
        used, log, sound: state ? state.sound : true
      };
      return true;
    } catch (err) { return false; }
  }
  function saveState() {
    if (!state || !state.started) return;
    try {
      const snapshot = {
        version: 1, started: true, finished: state.finished, winner: state.winner, target: state.target, current: state.current,
        players: state.players, dice: state.dice, lastRoll: state.lastRoll, used: state.used, log: state.log.slice(0, 50)
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    } catch (err) { /* private mode or full storage — game still works */ }
  }
  function loadSoundPref() {
    try { const raw = localStorage.getItem(SOUND_KEY); return raw === null ? true : raw === '1'; } catch (err) { return true; }
  }
  function saveSoundPref() {
    try { localStorage.setItem(SOUND_KEY, state.sound ? '1' : '0'); } catch (err) {}
  }

  /* ---------------- audio ---------------- */
  function ensureAudio() {
    if (!state.sound) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (err) { return null; }
  }
  function tone(freq, start, duration, type = 'sine', volume = 0.045) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + start;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
    } catch (err) {}
  }
  function playSound(name) {
    if (!state || !state.sound) return;
    switch (name) {
      case 'click': tone(520, 0, 0.07, 'sine', 0.035); break;
      case 'roll':
        [0, 0.1, 0.2, 0.32, 0.46, 0.58].forEach((t, i) => tone(180 + i * 36 + (i % 2) * 30, t, 0.06, 'triangle', 0.035));
        break;
      case 'step': tone(300, 0, 0.045, 'triangle', 0.028); break;
      case 'card': tone(523.25, 0, 0.16, 'sine', 0.04); tone(659.25, 0.09, 0.22, 'sine', 0.04); break;
      case 'success':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.075, 0.24, 'sine', 0.05));
        tone(1318.5, 0.3, 0.32, 'triangle', 0.03);
        break;
      case 'skip': tone(392, 0, 0.13, 'sine', 0.032); tone(329.6, 0.1, 0.18, 'sine', 0.028); break;
      case 'bonus': tone(659.25, 0, 0.12, 'sine', 0.04); tone(880, 0.09, 0.2, 'sine', 0.04); break;
      case 'start':
        [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.085, 0.3, 'sine', 0.045));
        break;
      case 'win':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.055));
        [523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.62 + i * 0.11, 0.6, 'triangle', 0.035));
        break;
      default: break;
    }
  }

  /* ---------------- toast / fx ---------------- */
  function showToast(text, ms = 2400) {
    if (!dom.toast) return;
    dom.toast.textContent = text;
    dom.toast.classList.add('is-show');
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => dom.toast.classList.remove('is-show'), ms);
  }
  function burstHearts(x, y, count = 12, colors = ['#d05a62', '#e88a8f', '#d8a048', '#3b8a7b', '#b45a82']) {
    if (!dom.fxLayer) return;
    const hearts = ['♥', '♥', '♥', '♡', '✦'];
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'fx-heart';
      el.textContent = hearts[i % hearts.length];
      el.style.color = pick(colors);
      el.style.setProperty('--fs', `${12 + randomInt(18)}px`);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.opacity = '1';
      dom.fxLayer.appendChild(el);
      const dx = (Math.random() - 0.5) * 260;
      const dy = -70 - Math.random() * 170;
      const rot = (Math.random() - 0.5) * 160;
      const anim = el.animate([
        { transform: 'translate(-50%, -50%) scale(.4) rotate(0deg)', opacity: 0 },
        { transform: 'translate(calc(-50% + ' + (dx * 0.35) + 'px), calc(-50% + ' + (dy * 0.55) + 'px)) scale(1.1) rotate(' + (rot * 0.4) + 'deg)', opacity: 1, offset: 0.35 },
        { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + (dy + 90) + 'px)) scale(.75) rotate(' + rot + 'deg)', opacity: 0 }
      ], { duration: 900 + randomInt(550), easing: 'cubic-bezier(.16,.7,.3,1)', fill: 'forwards' });
      anim.onfinish = () => el.remove();
    }
  }

  /* ---------------- board rendering ---------------- */
  function pipsHtml(value, teal = false) {
    return (PIPS[value] || PIPS[1]).map(([r, c]) => `<span class="pip${teal ? ' pip--teal' : ''}" style="grid-row:${r};grid-column:${c}"></span>`).join('');
  }
  function setDie(el, value, teal = false) {
    if (!el) return;
    const v = clampInt(value, 1, 6);
    el.innerHTML = pipsHtml(v, teal);
    el.dataset.value = String(v);
  }
  function tileHtml(tile, index) {
    const cat = CATS[tile.type];
    const title = tile.type === 'start' ? 'Về Nhà — nhận 1♥ mỗi lần đi qua hoặc dừng tại đây'
      : tile.type === 'wish' ? 'Điều Ước — chọn 1 trong 2 lá bài'
      : tile.type === 'chance' ? 'Cơ Hội — rút ngẫu nhiên một lá bài'
      : `${cat.name} — ${cat.captionLong}`;
    return `<div class="tile${tile.corner ? ' tile--corner' : ''}" data-index="${index}" data-type="${tile.type}" data-band="${cat.lightBand ? 'light' : 'dark'}"
      style="grid-row:${tile.row};grid-column:${tile.col};--c:${cat.color};--tint:${cat.tint};--band-ink:${cat.ink}" title="${esc(title)}">
      <div class="tile__band">
        <span class="tile__band-label">${svgIcon(cat.icon)}<span>${cat.upper}</span></span>
        <span class="tile__pts">${cat.ptsLabel}</span>
      </div>
      <div class="tile__body">
        <span class="tile__art">${svgIcon(cat.icon)}</span>
        <span class="tile__cap tile__cap--long">${cat.captionLong}</span>
        <span class="tile__cap tile__cap--short">${cat.captionShort}</span>
      </div>
      <div class="tile__tokens"></div>
    </div>`;
  }
  function hubHtml() {
    const heartSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>';
    return `<div class="hub" id="hub">
      ${heartSvg.replace('<svg ', '<svg class="hub__watermark" fill="currentColor" stroke="none" ')}
      ${heartSvg.replace('<svg ', '<svg class="hub__deco hub__deco--a" fill="currentColor" stroke="none" ')}
      ${heartSvg.replace('<svg ', '<svg class="hub__deco hub__deco--b" fill="currentColor" stroke="none" ')}
      ${heartSvg.replace('<svg ', '<svg class="hub__deco hub__deco--c" fill="currentColor" stroke="none" ')}
      <div class="hub__eyebrow"><i></i> Hành trình tổ ấm <i></i></div>
      <div class="hub__brand">Xúc Xắc <em>Yêu Thương</em></div>
      <div class="turn-pill" id="turnPill"><span class="turn-pill__dot"></span><span id="turnText"></span></div>
      <div class="dice-stage" id="diceStage">
        <div class="die" id="die1" role="img" aria-label="Xúc xắc thứ nhất"></div>
        <div class="die" id="die2" role="img" aria-label="Xúc xắc thứ hai"></div>
      </div>
      <div class="roll-readout" id="rollReadout" aria-live="polite"></div>
      <button class="roll-btn" id="rollBtn" type="button"></button>
      <div class="hub__hint" id="hubHint"></div>
    </div>`;
  }
  function renderBoard() {
    dom.board.innerHTML = TILES.map(tileHtml).join('') + hubHtml();
    dom.hub = $('#hub');
    dom.diceStage = $('#diceStage');
    dom.die1 = $('#die1');
    dom.die2 = $('#die2');
    dom.turnPill = $('#turnPill');
    dom.turnText = $('#turnText');
    dom.rollReadout = $('#rollReadout');
    dom.rollBtn = $('#rollBtn');
    dom.hubHint = $('#hubHint');
    dom.tileEls = $$('.tile', dom.board);
    dom.rollBtn.addEventListener('click', onRollButton);
    setDie(dom.die1, state.dice[0]);
    setDie(dom.die2, state.dice[1], true);
    // decorative hero dice in setup panel
    $$('.hero-die').forEach((el, idx) => setDie(el, Number(el.dataset.value) || 1, idx === 1));
  }

  /* ---------------- renders ---------------- */
  function logStyle(icon) { return LOG_STYLES[icon] || LOG_STYLES.info; }
  function renderLog(newEntry = false) {
    if (!dom.logList) return;
    dom.logCount.textContent = String(state.log.length);
    if (!state.log.length) {
      dom.logList.innerHTML = `<li class="log-empty">${iconSpan('heart')}Hành trình còn dài,<br>nhật ký đang chờ hai bạn viết tiếp.</li>`;
      return;
    }
    dom.logList.innerHTML = state.log.map((entry, i) => {
      const st = logStyle(entry.icon);
      return `<li class="log-item${newEntry && i === 0 ? ' is-new' : ''}" data-tone="${esc(entry.tone || 'info')}">
        <span class="log-item__ico" style="--lc:${st.c};--lb:${st.b}">${svgIcon(st.icon)}</span>
        <span class="log-item__txt">${entry.html}</span>
      </li>`;
    }).join('');
    dom.logList.scrollTop = 0;
  }
  function addLog(icon, html, tone = 'info') {
    state.log.unshift({ icon, html, tone });
    if (state.log.length > 50) state.log.length = 50;
    renderLog(true);
  }
  function renderScoreboard() {
    dom.targetChip.textContent = String(state.target);
    state.players.forEach((p, i) => {
      const card = $('#pc' + i);
      const isActive = state.started && !state.finished && state.current === i;
      const isWinner = state.finished && state.winner === i;
      card.classList.toggle('is-active', isActive);
      card.classList.toggle('is-winner', isWinner);
      $('#name' + i).textContent = p.name;
      $('#avatar' + i).textContent = initialOf(p.name);
      const scoreEl = $('#score' + i);
      scoreEl.textContent = String(p.score);
      $('#bar' + i).style.width = `${Math.min(100, (p.score / state.target) * 100)}%`;
      $('#pts' + i).textContent = `${p.score} / ${state.target} điểm ngọt`;
      $('#done' + i).textContent = `${p.completed} lá hoàn thành`;
      let status;
      if (!state.started) status = i === 0 ? 'Sẵn sàng khởi hành' : 'Đang chờ bạn';
      else if (state.finished) status = isWinner ? 'Về nhất ♥' : 'Về nhì';
      else status = isActive ? 'Đang tới lượt' : 'Đang chờ lượt';
      $('#status' + i).querySelector('span').textContent = status;
      if (state.started && p.score > (ui.lastScores[i] || 0)) {
        try {
          scoreEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.32) translateY(-2px)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
        } catch (err) {}
      }
      ui.lastScores[i] = p.score;
    });
  }
  function renderTokens() {
    if (!dom.tileEls) return;
    dom.tileEls.forEach(el => { el.querySelector('.tile__tokens').innerHTML = ''; el.classList.remove('is-current'); });
    const active = state.started && !state.finished ? state.current : -1;
    state.players.forEach((p, i) => {
      const tile = dom.tileEls[p.pos];
      if (!tile) return;
      tile.querySelector('.tile__tokens').insertAdjacentHTML('beforeend',
        `<span class="token token--${i}${i === active ? ' is-active' : ''}" title="${esc(p.name)}">${esc(initialOf(p.name))}</span>`);
    });
    if (active >= 0) {
      const curTile = dom.tileEls[state.players[active].pos];
      if (curTile) curTile.classList.add('is-current');
    }
  }
  function hubHintDefault() {
    return 'Qua ô <b>Về Nhà</b> nhận thêm <b>1 ♥</b> · Xúc xắc đôi được tung thêm lần nữa';
  }
  function renderHub(override = null) {
    if (!dom.hub) return;
    const phase = override || state.phase;
    const p = state.players[state.current];
    const color = PLAYER_COLORS[state.current];
    dom.turnPill.style.setProperty('--turn-color', color);
    let turnText, readout, btnLabel, btnIcon, disabled = false, hint = hubHintDefault(), btnMode = 'roll';

    if (!state.started) {
      turnText = `<b>${esc(state.players[0].name)}</b> sẽ đi trước nhé`;
      readout = 'Hai người đã sẵn sàng chưa?';
      btnLabel = 'Tung xúc xắc'; btnIcon = 'dice'; disabled = true;
    } else if (state.finished) {
      const w = state.players[state.winner];
      dom.turnPill.style.setProperty('--turn-color', PLAYER_COLORS[state.winner]);
      turnText = `Chúc mừng <b>${esc(w.name)}</b>!`;
      const lr = state.lastRoll && state.lastRoll.by === state.winner ? state.lastRoll : null;
      readout = lr ? `Ván chơi khép lại với <b>${lr.sum}</b> nút cuối cùng` : 'Ván chơi đã khép lại thật ngọt ngào';
      btnLabel = 'Chơi ván mới'; btnIcon = 'refresh'; btnMode = 'new';
      hint = `<b>${esc(w.name)}</b> đã chạm mốc <b>${state.target} ♥</b> — hẹn hai bạn ván sau nhé!`;
    } else if (phase === 'rolling') {
      turnText = `Lượt của <b>${esc(p.name)}</b>`;
      readout = 'Đang gieo vận may…';
      btnLabel = 'Đang gieo…'; btnIcon = 'dice'; disabled = true;
    } else if (phase === 'moving') {
      turnText = `Lượt của <b>${esc(p.name)}</b>`;
      readout = 'Đang bước tới ô tiếp theo…';
      btnLabel = 'Đang di chuyển…'; btnIcon = 'dice'; disabled = true;
    } else if (phase === 'card') {
      turnText = `Lượt của <b>${esc(p.name)}</b>`;
      const lr = state.lastRoll && state.lastRoll.by === state.current ? state.lastRoll : null;
      readout = lr ? `Đổ được <b>${lr.dice[0]} + ${lr.dice[1]} = ${lr.sum}</b>` : 'Một lá bài đang chờ';
      btnLabel = 'Đang xem lá bài…'; btnIcon = 'dice'; disabled = true;
    } else if (phase === 'wish') {
      turnText = `Lượt của <b>${esc(p.name)}</b>`;
      readout = 'Chọn một điều ước thật hợp ý nhé';
      btnLabel = 'Đang chọn điều ước…'; btnIcon = 'dice'; disabled = true;
    } else if (phase === 'settling') {
      turnText = `Lượt của <b>${esc(p.name)}</b>`;
      readout = 'Đang cộng điểm ngọt…';
      btnLabel = 'Đang cộng điểm…'; btnIcon = 'dice'; disabled = true;
    } else {
      turnText = `Lượt của <b>${esc(p.name)}</b>`;
      const lr = state.lastRoll && state.lastRoll.by === state.current ? state.lastRoll : null;
      readout = lr ? `Vừa tung: <b>${lr.dice[0]} + ${lr.dice[1]} = ${lr.sum}</b>${lr.doubles ? ' · <b>Xúc xắc đôi!</b>' : ''}` : 'Chạm để gieo vận may';
      btnLabel = 'Tung xúc xắc'; btnIcon = 'dice';
      hint = ui.hint || hubHintDefault();
    }

    dom.turnText.innerHTML = turnText;
    dom.rollReadout.innerHTML = readout;
    dom.hubHint.innerHTML = hint;
    dom.rollBtn.disabled = disabled;
    dom.rollBtn.dataset.mode = btnMode;
    dom.rollBtn.innerHTML = `${iconSpan(btnIcon)}<span>${btnLabel}</span>${!disabled && btnMode === 'roll' ? '<kbd>Space</kbd>' : ''}`;
  }
  function renderAll() {
    renderScoreboard();
    renderTokens();
    renderHub();
    renderLog(false);
  }
  function refreshUI(parts = {}) {
    if (parts.score !== false) renderScoreboard();
    if (parts.tokens !== false) renderTokens();
    if (parts.hub !== false) renderHub(parts.hubPhase || null);
    if (parts.log !== false) renderLog(false);
  }
  function setDiceVisual(d1, d2) {
    state.dice = [d1, d2];
    setDie(dom.die1, d1);
    setDie(dom.die2, d2, true);
  }
  function highlightTile(index) {
    dom.tileEls.forEach(el => el.classList.remove('is-landed'));
    const tile = dom.tileEls[index];
    if (!tile) return;
    // force reflow so the pop can replay
    void tile.offsetWidth;
    tile.classList.add('is-landed');
  }
  function refreshBodyLock() {
    const anyOpen = [dom.setupOverlay, dom.cardOverlay, dom.wishOverlay, dom.rulesOverlay, dom.winnerOverlay].some(el => el && !el.hidden);
    document.body.classList.toggle('is-locked', anyOpen);
  }
  function showOverlay(el) { if (!el) return; el.hidden = false; refreshBodyLock(); }
  function hideOverlay(el) { if (!el) return; el.hidden = true; refreshBodyLock(); }

  /* ---------------- setup overlay ---------------- */
  function cleanName(value) {
    return Array.from(String(value || '').replace(/\s+/g, ' ').trim()).slice(0, 16).join('');
  }
  function syncSetupTokens() {
    [0, 1].forEach(i => {
      const input = $('#nameInput' + i);
      const token = $('#nameToken' + i);
      const val = cleanName(input.value);
      token.textContent = initialOf(val || DEFAULT_NAMES[i]);
    });
  }
  function fillSetupForm() {
    [0, 1].forEach(i => { $('#nameInput' + i).value = state.players[i] ? state.players[i].name : DEFAULT_NAMES[i]; });
    const radios = $$('input[name="target"]', dom.setupForm);
    radios.forEach(r => { r.checked = Number(r.value) === state.target; });
    if (!radios.some(r => r.checked)) { const def = radios.find(r => Number(r.value) === 25) || radios[0]; if (def) def.checked = true; }
    syncSetupTokens();
    dom.setupCloseBtn.hidden = !state.started;
  }
  function openSetup() {
    fillSetupForm();
    hideOverlay(dom.winnerOverlay);
    dom.confettiLayer.innerHTML = '';
    ui.setupOpen = true;
    showOverlay(dom.setupOverlay);
    playSound('click');
    if (window.innerWidth > 700) setTimeout(() => { try { $('#nameInput0').focus({ preventScroll: true }); $('#nameInput0').select(); } catch (err) {} }, 80);
  }
  function closeSetup() {
    if (!state.started) return;
    hideOverlay(dom.setupOverlay);
    ui.setupOpen = false;
    playSound('click');
  }
  function startNewGame(names, target) {
    clearWaitTimers();
    ui.rollToken += 1;
    ui.activeCard = null;
    ui.wishOptions = null;
    ui.hint = '';
    ui.lastScores = [0, 0];
    ui.lastWinnerShown = false;
    state = createState(names, target);
    state.sound = loadSoundPref();
    dom.setupOverlay.hidden = true;
    dom.cardOverlay.hidden = true;
    dom.wishOverlay.hidden = true;
    dom.winnerOverlay.hidden = true;
    dom.confettiLayer.innerHTML = '';
    dom.rulesOverlay.hidden = true;
    ui.setupOpen = false;
    refreshBodyLock();
    dom.diceStage.classList.remove('is-rolling');
    setDiceVisual(5, 3);
    dom.tileEls.forEach(el => el.classList.remove('is-landed'));
    addLog('start', `<b>${esc(state.players[0].name)}</b> đi trước! Cùng nhau chạm mốc <b>${state.target} ♥</b> nhé.`, 'info');
    renderAll();
    saveState();
    ensureAudio();
    playSound('start');
    showToast(`${state.players[0].name} ơi, tung xúc xắc nào!`, 2200);
    setTimeout(() => { try { dom.rollBtn.focus({ preventScroll: true }); } catch (err) {} }, 120);
  }
  function onSetupSubmit(e) {
    e.preventDefault();
    const names = [0, 1].map(i => cleanName($('#nameInput' + i).value) || DEFAULT_NAMES[i]);
    const checked = $('input[name="target"]:checked', dom.setupForm);
    const target = TARGETS.includes(Number(checked && checked.value)) ? Number(checked.value) : 25;
    startNewGame(names, target);
  }

  /* ---------------- rules ---------------- */
  function buildRulesLegend() {
    const items = [
      ['start', 'qua hoặc dừng: +1 ♥'],
      ['dare', 'đối phương làm, +3 ♥'],
      ['self', 'bạn tự làm, +2 ♥'],
      ['date', 'cả hai cùng làm, +3 ♥'],
      ['memory', 'cả hai cùng kể, +2 ♥'],
      ['chance', 'lá ngẫu nhiên, 1–3 ♥'],
      ['sweet', 'bạn nói với người ấy, +1 ♥'],
      ['hug', 'cả hai cùng ôm, +2 ♥'],
      ['wish', 'chọn 1 trong 2, 2–3 ♥']
    ];
    dom.rulesLegend.innerHTML = items.map(([key, desc]) => {
      const c = CATS[key];
      return `<div class="legend-row"><span class="badge" style="--c:${c.color};--band-ink:${c.ink}">${svgIcon(c.icon)}</span><span><b>${c.name}</b> — ${desc}</span></div>`;
    }).join('');
  }
  function openRules() {
    playSound('click');
    showOverlay(dom.rulesOverlay);
    setTimeout(() => { try { dom.rulesOkBtn.focus({ preventScroll: true }); } catch (err) {} }, 60);
  }
  function closeRules() {
    hideOverlay(dom.rulesOverlay);
    playSound('click');
    try { dom.rulesBtn.focus({ preventScroll: true }); } catch (err) {}
  }

  /* ---------------- cards ---------------- */
  function drawCard(catKey, source, tileIndex) {
    const deck = DECKS[catKey];
    const used = Array.isArray(state.used[catKey]) ? state.used[catKey].slice() : [];
    let available = deck.map((_, i) => i).filter(i => !used.includes(i));
    if (!available.length) { used.length = 0; available = deck.map((_, i) => i); }
    const idx = pick(available);
    used.push(idx);
    state.used[catKey] = used;
    const me = state.players[state.current];
    const other = state.players[1 - state.current];
    return {
      cat: catKey,
      deckIndex: idx,
      deckSize: deck.length,
      text: fillText(deck[idx], me.name, other.name),
      points: CATS[catKey].points,
      source: source || 'tile',
      tileIndex: typeof tileIndex === 'number' ? tileIndex : -1
    };
  }
  function actorInfo(catKey) {
    const actor = CATS[catKey].actor;
    const me = state.players[state.current].name;
    const other = state.players[1 - state.current].name;
    if (actor === 'partner') return { label: 'Đối phương thực hiện', detail: `${other} làm theo lá bài này`, badge: 'Người ấy làm', role: 'other' };
    if (actor === 'self') {
      if (catKey === 'sweet') return { label: 'Bạn là người nói', detail: `${me} nói với ${other}`, badge: 'Bạn nói', role: 'self' };
      return { label: 'Bạn tự thực hiện', detail: `${me} tự làm theo lá bài này`, badge: 'Bạn tự làm', role: 'self' };
    }
    if (catKey === 'memory') return { label: 'Cả hai cùng trả lời', detail: `${me} và ${other} cùng kể nhé`, badge: 'Cả hai cùng kể', role: 'both' };
    return { label: 'Cả hai cùng thực hiện', detail: `${me} và ${other} làm cùng nhau`, badge: 'Cả hai cùng làm', role: 'both' };
  }
  function cardTitle(catKey) {
    const me = state.players[state.current].name;
    const other = state.players[1 - state.current].name;
    switch (catKey) {
      case 'dare': return `Thử thách cho ${other}`;
      case 'self': return `Một chút cho ${me}`;
      case 'date': return 'Hẹn hò nhỏ xinh';
      case 'memory': return 'Ôn lại chút kỷ niệm';
      case 'sweet': return `Lời ngọt cho ${other}`;
      case 'hug': return 'Ôm nhau nhé!';
      default: return CATS[catKey].name;
    }
  }
  const CARD_TIPS = {
    dare: 'Người ấy làm xong thì cả hai cùng vỗ tay nhé. Chưa thoải mái thì cứ bấm “Bỏ qua” — không mất điểm.',
    self: 'Chậm một nhịp dành cho chính mình. Làm xong rồi hãy bấm nhận điểm ngọt nhé.',
    date: 'Không cần hoàn hảo, chỉ cần cả hai cùng tham gia. Bắt đầu ngay khi đang còn hào hứng nhé!',
    memory: 'Kể thật lòng, càng chi tiết càng ngọt. Cả hai cùng hoàn thành thì bấm nhận điểm nhé.',
    sweet: 'Nói thật lòng, không cần hoa mỹ. Xong rồi bấm nhận điểm ngọt ngay nhé!',
    hug: 'Hít một hơi thật sâu, ôm chặt thêm một chút rồi bấm nhận điểm nhé.'
  };
  function sourceLabel(active) {
    if (active.source === 'chance') return 'Ô Cơ Hội';
    if (active.source === 'wish') return 'Ô Điều Ước';
    const t = TILES[active.tileIndex];
    return `Ô ${t ? CATS[t.type].name : CATS[active.cat].name}`;
  }
  function openCardModal(active) {
    const cat = CATS[active.cat];
    const info = actorInfo(active.cat);
    const me = state.players[state.current].name;
    dom.cardModal.className = `card-modal${cat.lightBand ? ' card-modal--light' : ''}`;
    dom.cardModal.style.setProperty('--c', cat.color);
    dom.cardModal.style.setProperty('--tint', cat.tint);
    dom.cardModal.style.setProperty('--band-ink', cat.ink);
    const tip = CARD_TIPS[active.cat] || CARD_TIPS.self;
    const chanceNote = active.source === 'chance' ? 'Cơ hội đã mang đến: ' : '';
    dom.cardModal.innerHTML = `
      <div class="card-modal__band">
        <span class="card-modal__cat">${iconSpan(cat.icon)}<span>${chanceNote}${cat.upper}</span></span>
        <span class="card-modal__pts"><small>Nhận</small>+${active.points}<i>♥</i></span>
      </div>
      <div class="card-modal__body">
        <div class="card-modal__from">
          <span>Lượt của <b>${esc(me)}</b></span><i></i><span>${sourceLabel(active)}</span>
          <span class="card-no">LÁ ${String(active.deckIndex + 1).padStart(2, '0')}/${active.deckSize}</span>
        </div>
        <div class="actor-pill"><span class="actor-pill__dot"></span><span><b>${info.label}</b> · ${esc(info.detail)}</span></div>
        <h2 class="card-modal__title" id="cardTitle">${esc(cardTitle(active.cat))}</h2>
        <p class="card-modal__text" id="cardText">${esc(active.text)}</p>
        <div class="card-modal__meta">${iconSpan('sparkles')}<span>${tip}</span></div>
      </div>
      <div class="card-modal__actions">
        <button class="btn-ghost" id="skipCardBtn" type="button">Bỏ qua</button>
        <button class="btn-primary" id="completeCardBtn" type="button">${iconSpan('check')}<span>Xong rồi! Nhận +${active.points} ♥</span></button>
      </div>`;
    showOverlay(dom.cardOverlay);
    playSound('card');
    $('#skipCardBtn', dom.cardModal).addEventListener('click', onSkipCard);
    $('#completeCardBtn', dom.cardModal).addEventListener('click', onCompleteCard);
    setTimeout(() => { try { const b = $('#completeCardBtn', dom.cardModal); if (b) b.focus({ preventScroll: true }); } catch (err) {} }, 70);
  }

  /* ---------------- wish ---------------- */
  function wishCardHtml(option, index) {
    const cat = CATS[option.cat];
    const info = actorInfo(option.cat);
    return `<button class="wish-card" type="button" data-opt="${index}" style="--c:${cat.color};--tint:${cat.tint};--band-ink:${cat.ink}">
      <span class="wish-card__band"><span>${svgIcon(cat.icon)}${cat.upper}</span><em>+${option.points}<i>♥</i></em></span>
      <span class="wish-card__body">
        <span class="wish-card__actor">${info.badge}</span>
        <span class="wish-card__text">${esc(option.text)}</span>
        <span class="wish-card__cta">Chọn lá này ${iconSpan('arrowRight')}</span>
      </span>
    </button>`;
  }
  function openWishModal() {
    const opts = ui.wishOptions || [];
    const me = state.players[state.current].name;
    dom.wishModal.innerHTML = `
      <span class="kicker">Ô Điều Ước</span>
      <h2 id="wishTitle">Chọn một điều ước</h2>
      <p class="wish-modal__lead">Hai lá bài đang chờ <b>${esc(me)}</b>. Chỉ được chọn một lá — làm xong sẽ nhận điểm ngọt tương ứng!</p>
      <div class="wish-options">${opts.map(wishCardHtml).join('')}</div>
      <button class="btn-ghost wish-modal__skip" id="skipWishBtn" type="button">Bỏ qua điều ước</button>
      <p class="wish-note">Chưa thoải mái? Bỏ qua luôn cũng không sao nhé.</p>`;
    if (dom.wishModal.classList.contains('card-modal')) dom.wishModal.className = 'wish-modal';
    showOverlay(dom.wishOverlay);
    playSound('card');
    $('#skipWishBtn', dom.wishModal).addEventListener('click', onSkipWish);
    $$('.wish-card', dom.wishModal).forEach(btn => btn.addEventListener('click', () => onChooseWish(Number(btn.dataset.opt))));
    setTimeout(() => { try { const b = $('.wish-card', dom.wishModal); if (b) b.focus({ preventScroll: true }); } catch (err) {} }, 70);
  }
  function onChooseWish(index) {
    if (state.phase !== 'wish' || !ui.wishOptions || !ui.wishOptions[index]) return;
    const chosen = ui.wishOptions[index];
    ui.wishOptions = null;
    hideOverlay(dom.wishOverlay);
    playSound('click');
    state.phase = 'card';
    ui.activeCard = chosen;
    renderHub();
    openCardModal(chosen);
  }
  function onSkipWish() {
    if (state.phase !== 'wish') return;
    const p = state.players[state.current];
    const extra = !!(state.lastRoll && state.lastRoll.doubles && state.lastRoll.by === state.current);
    ui.wishOptions = null;
    hideOverlay(dom.wishOverlay);
    p.skipped += 1;
    playSound('skip');
    addLog('wish', `<b>${esc(p.name)}</b> bỏ qua <b>Điều Ước</b> — để dành điều ngọt ngào cho lần sau nhé.`, 'skip');
    state.phase = 'settling';
    refreshUI({ hub: true, log: false });
    scheduleEndTurn(430, extra);
  }

  /* ---------------- turn resolution ---------------- */
  function later(fn, ms) {
    const id = setTimeout(() => {
      ui.pendingTimers = ui.pendingTimers.filter(x => x !== id);
      fn();
    }, ms);
    ui.pendingTimers.push(id);
    return id;
  }
  function scheduleEndTurn(ms, extra) { later(() => endTurn(extra), ms); }
  function scheduleFinish(ms) { later(() => finishGame(), ms); }
  function resolveLanding(tileIndex, extra) {
    const tile = TILES[tileIndex];
    const p = state.players[state.current];
    if (p.score >= state.target) {
      state.phase = 'settling';
      refreshUI({ hub: true, log: false });
      scheduleFinish(520);
      return;
    }
    if (tile.type === 'start') {
      state.phase = 'settling';
      refreshUI({ hub: true, log: false });
      showToast('Về đến nhà rồi, nghỉ một nhịp nhé!', 1500);
      scheduleEndTurn(420, extra);
      return;
    }
    if (tile.type === 'wish') {
      const optA = drawCard('dare', 'wish', tileIndex);
      const optB = drawCard(pick(WISH_SECOND_POOL), 'wish', tileIndex);
      ui.wishOptions = [optA, optB];
      state.phase = 'wish';
      refreshUI({ hub: true, log: false });
      openWishModal();
      return;
    }
    let catKey = tile.type;
    if (tile.type === 'chance') catKey = pick(CHANCE_POOL);
    const active = drawCard(catKey, tile.type === 'chance' ? 'chance' : 'tile', tileIndex);
    ui.activeCard = active;
    state.phase = 'card';
    refreshUI({ hub: true, log: false });
    openCardModal(active);
  }
  async function rollDice() {
    if (!state.started || state.finished || state.phase !== 'idle' || anyOverlayOpen()) return;
    const token = ++ui.rollToken;
    const mover = state.current;
    const p = state.players[mover];
    ui.hint = '';
    state.phase = 'rolling';
    dom.diceStage.classList.remove('is-rolling');
    void dom.diceStage.offsetWidth;
    dom.diceStage.classList.add('is-rolling');
    refreshUI({ hubPhase: 'rolling', log: false });
    playSound('roll');
    const scramble = setInterval(() => {
      if (token !== ui.rollToken) return;
      setDie(dom.die1, 1 + randomInt(6));
      setDie(dom.die2, 1 + randomInt(6), true);
    }, 85);
    await wait(720);
    clearInterval(scramble);
    if (token !== ui.rollToken) return;
    dom.diceStage.classList.remove('is-rolling');
    const forced = Array.isArray(ui.forcedDice) && ui.forcedDice.length === 2 ? ui.forcedDice : null;
    ui.forcedDice = null;
    const d1 = forced ? clampInt(forced[0], 1, 6) : 1 + randomInt(6);
    const d2 = forced ? clampInt(forced[1], 1, 6) : 1 + randomInt(6);
    const sum = d1 + d2;
    const doubles = d1 === d2;
    setDiceVisual(d1, d2);
    p.rolls += 1;
    state.lastRoll = { dice: [d1, d2], sum, doubles, by: mover };
    state.phase = 'moving';
    refreshUI({ hubPhase: 'moving', log: false });
    const startPos = p.pos;
    for (let step = 1; step <= sum; step++) {
      if (token !== ui.rollToken) return;
      const nextPos = (startPos + step) % TILE_COUNT;
      p.pos = nextPos;
      if (nextPos === 0) {
        p.score += 1;
        p.bonus += 1;
        playSound('bonus');
        addLog('start', `<b>${esc(p.name)}</b> đi qua <b>Về Nhà</b>, nhận thêm <b>+1 ♥</b>.`, 'bonus');
      }
      if (step === sum) highlightTile(nextPos);
      refreshUI({ hubPhase: 'moving', log: false });
      playSound('step');
      await wait(215);
    }
    if (token !== ui.rollToken) return;
    resolveLanding(p.pos, doubles);
  }
  function onRollButton() {
    if (!state.started) return;
    if (state.finished) { openSetup(); return; }
    rollDice();
  }
  function onCompleteCard(e) {
    if (state.phase !== 'card' || !ui.activeCard) return;
    const active = ui.activeCard;
    const p = state.players[state.current];
    const points = active.points;
    const extra = !!(state.lastRoll && state.lastRoll.doubles && state.lastRoll.by === state.current);
    ui.activeCard = null;
    hideOverlay(dom.cardOverlay);
    p.score += points;
    p.completed += 1;
    state.phase = 'settling';
    playSound('success');
    addLog(active.cat, `<b>${esc(p.name)}</b> hoàn thành <b>${CATS[active.cat].name}</b>, nhận <b>+${points} ♥</b>.`, 'done');
    refreshUI({ hub: true, log: false });
    const x = e && typeof e.clientX === 'number' && e.clientX > 0 ? e.clientX : window.innerWidth / 2;
    const y = e && typeof e.clientY === 'number' && e.clientY > 0 ? e.clientY : window.innerHeight * 0.45;
    burstHearts(x, y, 10 + points * 2, [PLAYER_COLORS[state.current], CATS[active.cat].color, '#e3a94f', '#fff3e2']);
    if (p.score >= state.target) scheduleFinish(720);
    else scheduleEndTurn(640, extra);
  }
  function onSkipCard() {
    if (state.phase !== 'card' || !ui.activeCard) return;
    const active = ui.activeCard;
    const p = state.players[state.current];
    const extra = !!(state.lastRoll && state.lastRoll.doubles && state.lastRoll.by === state.current);
    ui.activeCard = null;
    hideOverlay(dom.cardOverlay);
    p.skipped += 1;
    playSound('skip');
    addLog(active.cat, `<b>${esc(p.name)}</b> bỏ qua <b>${CATS[active.cat].name}</b> — không sao, thương nhau là chính.`, 'skip');
    state.phase = 'settling';
    refreshUI({ hub: true, log: false });
    scheduleEndTurn(430, extra);
  }
  function endTurn(extra) {
    if (state.finished) return;
    const p = state.players[state.current];
    if (extra) {
      ui.hint = `Xúc xắc đôi! <b>${esc(p.name)}</b> được tung thêm một lần nữa.`;
      playSound('bonus');
      addLog('bonus', `<b>${esc(p.name)}</b> tung xúc xắc đôi — được tung thêm một lần nữa!`, 'bonus');
    } else {
      state.current = 1 - state.current;
      ui.hint = '';
    }
    state.phase = 'idle';
    refreshUI({ hub: true, log: false });
    saveState();
    if (window.innerWidth > 700) setTimeout(() => { try { dom.rollBtn.focus({ preventScroll: true }); } catch (err) {} }, 60);
  }

  /* ---------------- finish / winner ---------------- */
  function launchConfetti(container, count = 40) {
    if (!container) return;
    container.innerHTML = '';
    const colors = ['#e68086', '#f2c276', '#7fb7a6', '#d6a3c9', '#f5e3c8', '#c95867', '#ecd0a0'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      const kind = i % 7;
      const isHeart = kind === 0 || kind === 3;
      const isRound = kind === 1 || kind === 5;
      span.className = `confetti${isHeart ? ' is-heart' : isRound ? ' is-round' : ''}`;
      const color = pick(colors);
      span.style.setProperty('--x', `${(Math.random() * 104 - 2).toFixed(1)}vw`);
      span.style.setProperty('--s', `${(isHeart ? 13 + randomInt(12) : 6 + randomInt(8))}px`);
      span.style.setProperty('--h', `${9 + randomInt(12)}px`);
      span.style.setProperty('--cc', color);
      span.style.setProperty('--delay', `${(-Math.random() * 5).toFixed(2)}s`);
      span.style.setProperty('--dur', `${(3.1 + Math.random() * 2.6).toFixed(2)}s`);
      span.style.setProperty('--drift', `${(Math.random() * 180 - 90).toFixed(0)}px`);
      span.style.setProperty('--spin', `${(300 + randomInt(700)) * (Math.random() > 0.5 ? 1 : -1)}deg`);
      span.style.setProperty('--r', `${randomInt(5)}px`);
      if (isHeart) span.textContent = '♥';
      frag.appendChild(span);
    }
    container.appendChild(frag);
  }
  function winnerPlayerHtml(p, idx, isChamp) {
    const pct = Math.min(100, (p.score / state.target) * 100);
    return `<div class="winner-player${isChamp ? ' is-champ' : ''}" style="--pc:${PLAYER_COLORS[idx]}">
      <div class="wp-top">
        <span class="wp-dot">${esc(initialOf(p.name))}</span>
        <span class="wp-name">${esc(p.name)}</span>
        <span class="wp-tag">${isChamp ? 'Về nhất ♥' : 'Về nhì'}</span>
      </div>
      <div class="wp-score"><b>${p.score}<i> ♥</i></b><span>${p.completed} lá hoàn thành · ${p.skipped} bỏ qua</span></div>
      <div class="wp-bar"><i style="width:${pct}%"></i></div>
    </div>`;
  }
  function showWinnerModal() {
    if (!state.finished || state.winner === null) return;
    const wIdx = state.winner;
    const lIdx = 1 - wIdx;
    const w = state.players[wIdx];
    const l = state.players[lIdx];
    const totalRolls = state.players[0].rolls + state.players[1].rolls;
    const totalCards = state.players[0].completed + state.players[1].completed;
    const totalBonus = state.players[0].bonus + state.players[1].bonus;
    ui.lastWinnerShown = true;
    dom.winnerModal.style.setProperty('--wc', PLAYER_COLORS[wIdx]);
    dom.winnerModal.innerHTML = `
      <div class="winner-crown">${svgIcon('trophy')}</div>
      <span class="script-line">Tuyệt quá!</span>
      <h2 id="winnerTitle"><b>${esc(w.name)}</b> đã chạm mốc ${state.target} ♥!</h2>
      <p class="winner-lead">Một ván chơi thật ngọt ngào. ${esc(l.name)} ơi, đừng vội — hẹn gỡ ở ván sau nhé!</p>
      <div class="winner-scores">${winnerPlayerHtml(w, wIdx, true)}${winnerPlayerHtml(l, lIdx, false)}</div>
      <div class="winner-stats">
        <div class="winner-stat"><b>${totalRolls}</b><span>lượt tung xúc xắc</span></div>
        <div class="winner-stat"><b>${totalCards}</b><span>lá bài hoàn thành</span></div>
        <div class="winner-stat"><b>${totalBonus}</b><span>♥ từ ô Về Nhà</span></div>
      </div>
      <div class="winner-actions">
        <button class="btn-primary" id="winnerNewBtn" type="button">${iconSpan('refresh')}<span>Chơi ván mới</span></button>
        <button class="btn-ghost" id="winnerBoardBtn" type="button">Ngắm bàn cờ</button>
      </div>`;
    showOverlay(dom.winnerOverlay);
    launchConfetti(dom.confettiLayer, 42);
    $('#winnerNewBtn', dom.winnerModal).addEventListener('click', () => { hideOverlay(dom.winnerOverlay); dom.confettiLayer.innerHTML = ''; openSetup(); });
    $('#winnerBoardBtn', dom.winnerModal).addEventListener('click', closeWinnerToBoard);
    setTimeout(() => { try { const b = $('#winnerNewBtn', dom.winnerModal); if (b) b.focus({ preventScroll: true }); } catch (err) {} }, 80);
  }
  function closeWinnerToBoard() {
    hideOverlay(dom.winnerOverlay);
    dom.confettiLayer.innerHTML = '';
    playSound('click');
  }
  function finishGame() {
    if (state.finished) return;
    const w = state.current;
    const winner = state.players[w];
    state.finished = true;
    state.winner = w;
    state.phase = 'gameover';
    ui.activeCard = null;
    ui.wishOptions = null;
    ui.hint = '';
    hideOverlay(dom.cardOverlay);
    hideOverlay(dom.wishOverlay);
    addLog('win', `<b>${esc(winner.name)}</b> chạm mốc <b>${state.target} ♥</b> và thắng ván chơi! Hẹn hai bạn ván sau nhé.`, 'win');
    refreshUI({ hub: true, log: false });
    saveState();
    playSound('win');
    later(() => showWinnerModal(), 560);
  }

  /* ---------------- sound toggle ---------------- */
  function updateSoundButton() {
    dom.soundIco.innerHTML = svgIcon(state.sound ? 'volume' : 'volumeOff');
    dom.soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
    dom.soundBtn.setAttribute('aria-label', state.sound ? 'Tắt âm thanh' : 'Bật âm thanh');
    dom.soundBtn.title = state.sound ? 'Tắt âm thanh' : 'Bật âm thanh';
  }
  function toggleSound() {
    state.sound = !state.sound;
    saveSoundPref();
    updateSoundButton();
    if (state.sound) { ensureAudio(); playSound('click'); showToast('Đã bật âm thanh ♪', 1500); }
    else showToast('Đã tắt âm thanh', 1500);
  }

  /* ---------------- overlays / keyboard helpers ---------------- */
  function anyOverlayOpen() {
    return [dom.setupOverlay, dom.cardOverlay, dom.wishOverlay, dom.rulesOverlay, dom.winnerOverlay].some(el => el && !el.hidden);
  }
  function topOverlay() {
    return [dom.winnerOverlay, dom.rulesOverlay, dom.wishOverlay, dom.cardOverlay, dom.setupOverlay].find(el => el && !el.hidden) || null;
  }
  function trapFocus(e, container) {
    const focusables = $$('button:not([disabled]):not([hidden]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])', container)
      .filter(el => el.offsetParent !== null);
    if (!focusables.length) { e.preventDefault(); return; }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !container.contains(active)) { e.preventDefault(); last.focus(); }
    } else if (active === last || !container.contains(active)) {
      e.preventDefault(); first.focus();
    }
  }
  function onGlobalKey(e) {
    const top = topOverlay();
    if (e.key === 'Escape') {
      if (top === dom.rulesOverlay) { e.preventDefault(); closeRules(); }
      else if (top === dom.setupOverlay && state.started) { e.preventDefault(); closeSetup(); }
      else if (top === dom.winnerOverlay) { e.preventDefault(); closeWinnerToBoard(); }
      return;
    }
    if (e.key === 'Tab' && top) { trapFocus(e, top); return; }
    if ((e.code === 'Space' || e.key === ' ') && !top) {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      e.preventDefault();
      if (state.started && !state.finished && state.phase === 'idle') rollDice();
    }
  }

  /* ---------------- bindings / init ---------------- */
  function bindEvents() {
    dom.setupForm.addEventListener('submit', onSetupSubmit);
    $('#nameInput0').addEventListener('input', syncSetupTokens);
    $('#nameInput1').addEventListener('input', syncSetupTokens);
    dom.setupCloseBtn.addEventListener('click', closeSetup);
    dom.rulesBtn.addEventListener('click', openRules);
    dom.footRulesBtn.addEventListener('click', openRules);
    dom.rulesCloseBtn.addEventListener('click', closeRules);
    dom.rulesOkBtn.addEventListener('click', closeRules);
    dom.rulesOverlay.addEventListener('click', e => { if (e.target === dom.rulesOverlay) closeRules(); });
    dom.soundBtn.addEventListener('click', toggleSound);
    dom.newGameBtn.addEventListener('click', openSetup);
    dom.setupOverlay.addEventListener('click', e => { if (e.target === dom.setupOverlay && state.started) closeSetup(); });
    document.addEventListener('keydown', onGlobalKey);
  }
  function init() {
    dom.board = $('#board');
    dom.setupOverlay = $('#setupOverlay');
    dom.setupForm = $('#setupForm');
    dom.setupCloseBtn = $('#setupCloseBtn');
    dom.rulesOverlay = $('#rulesOverlay');
    dom.rulesBtn = $('#rulesBtn');
    dom.footRulesBtn = $('#footRulesBtn');
    dom.rulesCloseBtn = $('#rulesCloseBtn');
    dom.rulesOkBtn = $('#rulesOkBtn');
    dom.rulesLegend = $('#rulesLegend');
    dom.soundBtn = $('#soundBtn');
    dom.soundIco = $('#soundIco');
    dom.newGameBtn = $('#newGameBtn');
    dom.cardOverlay = $('#cardOverlay');
    dom.cardModal = $('#cardModal');
    dom.wishOverlay = $('#wishOverlay');
    dom.wishModal = $('#wishModal');
    dom.winnerOverlay = $('#winnerOverlay');
    dom.winnerModal = $('#winnerModal');
    dom.confettiLayer = $('#confettiLayer');
    dom.toast = $('#toast');
    dom.fxLayer = $('#fxLayer');
    dom.logList = $('#logList');
    dom.logCount = $('#logCount');
    dom.targetChip = $('#targetChip');

    state = emptyState();
    state.sound = loadSoundPref();
    hydrateIcons();
    buildRulesLegend();
    // render board with empty state first so decorative hero dice can be filled too
    renderBoard();
    dom.diceStage = $('#diceStage');
    dom.die1 = $('#die1');
    dom.die2 = $('#die2');
    dom.rollBtn = $('#rollBtn');
    dom.hub = $('#hub');
    bindEvents();
    updateSoundButton();

    const restored = loadState();
    if (restored) {
      state.sound = loadSoundPref();
      dom.setupOverlay.hidden = true;
      ui.setupOpen = false;
      refreshBodyLock();
      dom.diceStage.classList.remove('is-rolling');
      setDie(dom.die1, state.dice[0]);
      setDie(dom.die2, state.dice[1], true);
      refreshUI();
      updateSoundButton();
      if (state.finished) {
        later(() => { if (state.finished && !ui.lastWinnerShown) showWinnerModal(); }, 650);
      } else {
        showToast(`Chào mừng quay lại! Lượt của ${state.players[state.current].name} nhé.`, 2400);
      }
    } else {
      state = emptyState();
      state.sound = loadSoundPref();
      fillSetupForm();
      showOverlay(dom.setupOverlay);
      ui.setupOpen = true;
      renderAll();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // small debug hook for automated checks (not shown in UI)
  window.__XT = {
    getState: () => state,
    getUI: () => ui,
    setNextDice: (a, b) => { ui.forcedDice = [a, b]; }
  };
})();
