/* Đêm Yêu Thương — game logic */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Data
     ------------------------------------------------------------------------ */

  const TILES = [
    { name: 'BẮT ĐẦU', type: 'start', text: 'Cả hai uống 1 ngụm nước/rượu và trao nhau nụ hôn chào sân!' },
    { name: 'Hôn Cổ Và Vai', type: 'action', text: 'Đặt 3 nụ hôn nhẹ nhàng từ vành tai xuống xương nách đối phương.' },
    { name: 'Sự Thật', type: 'truth', text: 'Hỏi: "Trang phục hoặc tư thế nào của đối phương khiến bạn khao khát nhất?"' },
    { name: 'Đùi Trong', type: 'property', text: 'Mát-xa đùi trong đối phương 1 phút. (Nếu đã sở hữu: Tăng lên 3 phút!)' },
    { name: 'Thẻ May Mắn', type: 'card', text: 'Bốc 1 thẻ may mắn bí mật!' },
    { name: 'Tự Cởi Đồ', type: 'dare', text: 'Bạn phải tự cởi 1 món đồ trên người mình.' },
    { name: 'Thì Thầm', type: 'action', text: 'Thì thầm vào tai đối phương 1 câu hư hỏng về điều bạn muốn làm đêm nay.' },
    { name: 'PHÒNG GIAM', type: 'jail', text: 'Bạn bị khóa 2 tay hoặc buộc mắt trong 1 lượt. Đối phương toàn quyền mơn trớn!' },
    { name: 'Bờ Môi', type: 'property', text: 'Hôn kiểu Pháp 1 phút. (Nếu đã sở hữu: Hôn sâu 2 phút kèm mơn trớn).' },
    { name: 'Sự Thật', type: 'truth', text: 'Hỏi: "Kỹ thuật foreplay nào của đối phương làm bạn dễ đầu hàng nhất?"' },
    { name: 'Cởi Đồ Nhau', type: 'dare', text: 'Dùng 1 tay (hoặc dùng răng) tháo 1 món đồ trên người đối phương.' },
    { name: 'Kích Thích', type: 'action', text: 'Mát-xa và kích thích vùng nhạy cảm đối phương trong 2 phút.' },
    { name: 'BÃI BIỂN', type: 'free', text: 'Tự do hành động! Bạn được đưa ra 1 mệnh lệnh bất kỳ cho đối phương.' },
    { name: 'Vòng 3', type: 'property', text: 'Xoa bóp và vuốt ve vòng 3 đối phương 1 phút. (Nếu đã sở hữu: Thời gian x2).' },
    { name: 'Sự Thật', type: 'truth', text: 'Hỏi: "Địa điểm yêu mạo hiểm nhất ngoài phòng ngủ mà bạn muốn thử là đâu?"' },
    { name: 'Nước Đá/Ấm', type: 'action', text: 'Ngậm 1 viên đá lạnh (hoặc ngụm nước ấm) di chuyển môi trên cơ thể đối phương.' },
    { name: 'Thẻ May Mắn', type: 'card', text: 'Bốc 1 thẻ may mắn bí mật!' },
    { name: 'Cổ Và Gáy', type: 'property', text: 'Cắn nhẹ và mút vùng cổ/gáy. (Nếu đã sở hữu: Để lại dấu vết lãng mạn).' },
    { name: 'Lap Dance', type: 'dare', text: 'Thực hiện điệu nhảy mơn trớn trên lòng đối phương trong vòng 1 phút.' },
    { name: 'VÀO TÙ', type: 'go_jail', text: 'Bị đưa thẳng tới PHÒNG GIAM QUYẾN RŨ và mất lượt!' },
    { name: 'Ô Tự Tạo', type: 'custom', text: 'Bạn tự nghĩ ra 1 yêu cầu tức thời dành cho đối phương!' },
    { name: 'Tháo Sạch Đồ', type: 'dare', text: 'Cởi toàn bộ trang phục còn lại (hoặc món đồ lót cuối cùng).' },
    { name: 'Lên Giường', type: 'action', text: 'Đặt đối phương nằm ngửa và làm chủ hoàn toàn cơ thể họ trong 2 phút.' },
    { name: 'VỀ ĐÍCH', type: 'finish', text: 'Chúc mừng! Bạn đã về đích và được toàn quyền chọn kịch bản cho cuộc yêu!' },
  ];

  const LUCKY_CARDS = [
    { id: 'royal', name: 'Lệnh Bài Hoàng Gia', text: 'Lệnh Bài Hoàng Gia: Yêu cầu đối phương "phục vụ" 1 mong muốn trong 10 phút mà không bị từ chối.' },
    { id: 'immunity', name: 'Thẻ Miễn Trừ', text: 'Thẻ Miễn Trừ: Dùng để bỏ qua 1 yêu cầu trên bàn cờ bất kỳ lúc nào.' },
    { id: 'reverse', name: 'Thẻ Đảo Ngược', text: 'Thẻ Đảo Ngược: Chuyển toàn bộ nhiệm vụ ô này sang cho đối phương thực hiện!' },
    { id: 'blindfold', name: 'Bịt Mắt 3 Lượt', text: 'Bịt Mắt 3 Lượt: Đối phương phải đeo băng che mắt trong 3 lượt tiếp theo.' },
    { id: 'duo', name: 'Tháo Đồ Cặp', text: 'Tháo Đồ Cặp: Cả hai vợ chồng cùng cởi 1 món đồ lót ngay lập tức.' },
  ];

  const TILE_POSITIONS = [
    [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7],
    [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [7, 7],
    [7, 6], [7, 5], [7, 4], [7, 3], [7, 2], [7, 1],
    [6, 1], [5, 1], [4, 1], [3, 1], [2, 1],
  ];

  const FINISH_INDEX = TILES.length - 1;
  const JAIL_INDEX = 7;
  const GO_TO_JAIL_INDEX = 19;
  const DICE_TICKS = 10;
  const DICE_TICK_MS = 68;
  const STEP_MS = 140;

  const TYPE_TONES = {
    start: '224, 176, 255',
    action: '255, 143, 169',
    truth: '139, 203, 255',
    property: '255, 212, 121',
    card: '217, 181, 255',
    dare: '255, 157, 112',
    jail: '185, 195, 214',
    go_jail: '185, 195, 214',
    free: '114, 224, 208',
    custom: '200, 236, 141',
    finish: '255, 214, 120',
    rules: '255, 210, 122',
    win: '255, 214, 120',
  };

  const ICONS = {
    start: '<path d="M12 20.5s-7.3-4.4-9.4-8.8C1 8.1 3.3 4.8 6.8 4.8c2 0 3.7 1 5.2 2.7 1.5-1.7 3.2-2.7 5.2-2.7 3.5 0 5.8 3.3 4.2 6.9-2.1 4.4-9.4 8.8-9.4 8.8Z"/>',
    action: '<path d="M12 22c4 0 7-2.8 7-6.7 0-3.1-2-5.1-3.7-7.3-.6 1.8-1.8 2.9-3 3.3.3-2.8-.8-6.1-3.6-8.3.2 2.9-1.3 5.3-2.6 7.5C4.9 12 5 13.5 5 15.3 5 19.2 8 22 12 22Z"/>',
    truth: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    property: '<path d="M12 3l7 9-7 9-7-9 7-9Z"/><path d="M5 12h14"/>',
    card: '<path d="M11 3l1.7 4.8L17.5 9.5l-4.8 1.7L11 16l-1.7-4.8L4.5 9.5l4.8-1.7L11 3Z"/><path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z"/>',
    dare: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
    jail: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2"/>',
    go_jail: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-1.8"/><circle cx="12" cy="15.5" r="1.2"/>',
    free: '<circle cx="12" cy="8" r="3.2"/><path d="M3 16c1.8 0 1.8 1.5 4.5 1.5S10.2 16 12 16s1.8 1.5 4.5 1.5S19.2 16 21 16"/><path d="M3 20c1.8 0 1.8 1.2 4.5 1.2S10.2 20 12 20s1.8 1.2 4.5 1.2S19.2 20 21 20"/>',
    custom: '<path d="M12 3l2.7 5.6 6.2.9-4.5 4.3 1.1 6.2L12 17.1 6.5 20l1.1-6.2L3.1 9.5l6.2-.9L12 3Z"/>',
    finish: '<path d="M3 18h18"/><path d="M4 8l4.5 4L12 5l3.5 7L20 8l-1.5 8h-13L4 8Z"/>',
    rules: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z"/><path d="M8 20a3 3 0 0 1 0-6h11"/><path d="M9 8h6M9 11h4"/>',
  };

  const RULES_HTML = `
    <div class="rules-list">
      <div class="rule"><span class="rule-num">01</span><p><strong>Đổ xúc xắc &amp; tiến lên.</strong> Hai người thay phiên nhau. Ai tới ô 23 <em>Về Đích</em> trước sẽ thắng. Nếu số bước vượt quá ô 23, quân cờ dừng tại ô 23.</p></div>
      <div class="rule"><span class="rule-num">02</span><p><strong>Ô tài sản.</strong> Người đầu tiên dừng chân có thể xác nhận sở hữu. Những lần sau, ai dừng ở ô đã có chủ phải thực hiện nhiệm vụ gấp đôi.</p></div>
      <div class="rule"><span class="rule-num">03</span><p><strong>Vào tù.</strong> Dừng ở ô 19, bạn bị đưa về ô 7 <em>Phòng Giam</em>, thực hiện nhiệm vụ tại đó và kết thúc lượt.</p></div>
      <div class="rule"><span class="rule-num">04</span><p><strong>Thẻ may mắn.</strong> Bốc thẻ ở ô 4 và 16. Riêng <em>Thẻ Miễn Trừ</em> được giữ lại để bỏ qua một nhiệm vụ bất kỳ.</p></div>
      <div class="rule"><span class="rule-num">05</span><p><strong>18+ &amp; sự đồng thuận.</strong> Chỉ chơi khi cả hai đều thoải mái. Bạn có thể bỏ qua bất kỳ nhiệm vụ nào bất cứ lúc nào — hãy tôn trọng và chăm sóc nhau.</p></div>
    </div>`;

  /* ------------------------------------------------------------------------
     DOM
     ------------------------------------------------------------------------ */

  const $ = (id) => document.getElementById(id);
  const boardEl = $('board');
  const turnDisplay = $('turnDisplay');
  const diceBtn = $('diceBtn');
  const dieQuestion = $('dieQuestion');
  const rollBtn = $('rollBtn');
  const rollHint = $('rollHint');
  const playersList = $('playersList');
  const turnCount = $('turnCount');
  const activityLog = $('activityLog');
  const rulesBtn = $('rulesBtn');
  const soundBtn = $('soundBtn');
  const soundLabel = $('soundLabel');
  const resetBtn = $('resetBtn');
  const overlay = $('overlay');
  const modalCard = $('modalCard');
  const winConfetti = $('winConfetti');
  const modalIcon = $('modalIcon');
  const modalKicker = $('modalKicker');
  const modalTitle = $('modalTitle');
  const modalBody = $('modalBody');
  const modalNote = $('modalNote');
  const modalActions = $('modalActions');

  const tileEls = [];
  const tokensEls = [];
  const ownerEls = [];
  const playerRefs = [];

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */

  const state = {
    players: [
      { name: 'Chồng', pos: 0, immunity: 0 },
      { name: 'Vợ', pos: 0, immunity: 0 },
    ],
    current: 0,
    owners: new Array(TILES.length).fill(null),
    phase: 'idle',
    winner: null,
    turnNumber: 1,
    deck: [],
    lastCard: null,
    logs: [],
    soundEnabled: true,
    runId: 0,
  };

  /** Active modal: { type, tileIndex?, returnFocus? } */
  let activeModal = null;
  let audioCtx = null;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  const pad2 = (n) => String(n).padStart(2, '0');
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const randomDie = () => Math.floor(Math.random() * 6) + 1;

  function iconSvg(type) {
    const body = ICONS[type] || ICONS.custom;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  function tileLabel(index) {
    const tile = TILES[index];
    const owner = state.owners[index];
    const ownerText = owner === null ? '' : `, thuộc ${state.players[owner].name}`;
    return `Ô ${pad2(index)}: ${tile.name}${ownerText}`;
  }

  /* ------------------------------------------------------------------------
     Sound (Web Audio, created only after a user gesture)
     ------------------------------------------------------------------------ */

  function getAudio() {
    if (!state.soundEnabled) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (error) {
      return null;
    }
  }

  function tone(freq, duration = 0.08, type = 'sine', volume = 0.035, delay = 0) {
    const ctx = getAudio();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.04, duration));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + Math.max(0.05, duration) + 0.03);
    } catch (error) {
      /* audio is a progressive enhancement */
    }
  }

  function playSound(name) {
    if (!state.soundEnabled) return;
    switch (name) {
      case 'tick':
        tone(480 + Math.random() * 220, 0.035, 'triangle', 0.022);
        break;
      case 'dice':
        tone(320, 0.08, 'triangle', 0.03);
        tone(430, 0.08, 'triangle', 0.022, 0.06);
        break;
      case 'step':
        tone(520 + Math.random() * 70, 0.05, 'sine', 0.024);
        break;
      case 'open':
        tone(523.25, 0.12, 'sine', 0.032);
        tone(659.25, 0.16, 'sine', 0.028, 0.09);
        break;
      case 'click':
        tone(392, 0.06, 'sine', 0.024);
        break;
      case 'claim':
        tone(523.25, 0.12, 'triangle', 0.034);
        tone(659.25, 0.12, 'triangle', 0.03, 0.09);
        tone(783.99, 0.2, 'triangle', 0.03, 0.18);
        break;
      case 'shield':
        tone(440, 0.14, 'sine', 0.03);
        tone(587.33, 0.2, 'sine', 0.03, 0.1);
        break;
      case 'card':
        tone(659.25, 0.09, 'triangle', 0.03);
        tone(880, 0.15, 'triangle', 0.028, 0.08);
        break;
      case 'jail':
        tone(196, 0.22, 'sawtooth', 0.02);
        tone(155.56, 0.3, 'sawtooth', 0.018, 0.16);
        break;
      case 'win':
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          tone(freq, 0.28, 'triangle', 0.038, i * 0.11);
          tone(freq / 2, 0.3, 'sine', 0.024, i * 0.11);
        });
        break;
      case 'turn':
        tone(440, 0.07, 'sine', 0.02);
        break;
      default:
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Build static DOM
     ------------------------------------------------------------------------ */

  function buildBoard() {
    TILES.forEach((tile, index) => {
      const [row, col] = TILE_POSITIONS[index];
      const el = document.createElement('div');
      el.className = 'tile';
      el.dataset.index = String(index);
      el.dataset.type = tile.type;
      el.style.gridRow = String(row);
      el.style.gridColumn = String(col);
      el.title = `${tile.name} — ${tile.text}`;
      el.setAttribute('aria-label', tileLabel(index));
      el.innerHTML = `
        <span class="tile-number" aria-hidden="true">${pad2(index)}</span>
        <span class="tile-icon" aria-hidden="true">${iconSvg(tile.type)}</span>
        <span class="tile-title">${tile.name}</span>
        <span class="tokens-container" aria-hidden="true"></span>
        <span class="tile-owner" aria-hidden="true"></span>
      `;
      boardEl.appendChild(el);
      tileEls[index] = el;
      tokensEls[index] = el.querySelector('.tokens-container');
      ownerEls[index] = el.querySelector('.tile-owner');
    });
  }

  function buildPlayers() {
    playersList.innerHTML = '';
    state.players.forEach((player, index) => {
      const cls = `p${index + 1}`;
      const card = document.createElement('article');
      card.className = `player-card ${cls}`;
      card.dataset.player = String(index);
      card.innerHTML = `
        <div class="player-top">
          <span class="player-avatar ${cls}" aria-hidden="true"></span>
          <div class="player-info">
            <div class="player-name-row">
              <h3>${player.name}</h3>
              <span class="player-tag">Đang lượt</span>
            </div>
            <p class="player-owned">Chưa sở hữu ô nào</p>
          </div>
          <div class="player-pos" aria-label="Vị trí ô 0 trên 23">
            <b>0</b><span>/23</span>
          </div>
        </div>
        <div class="progress-track" aria-hidden="true"><div class="progress-fill ${cls}"></div></div>
        <div class="player-sub">
          <span>Thẻ Miễn Trừ: <b class="immunity-count">0</b></span>
          <span class="player-landing">Bắt Đầu</span>
        </div>
      `;
      playersList.appendChild(card);
      playerRefs[index] = {
        root: card,
        tag: card.querySelector('.player-tag'),
        pos: card.querySelector('.player-pos'),
        posNum: card.querySelector('.player-pos b'),
        fill: card.querySelector('.progress-fill'),
        owned: card.querySelector('.player-owned'),
        immunity: card.querySelector('.immunity-count'),
        landing: card.querySelector('.player-landing'),
      };
    });
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */

  function renderBoardState() {
    for (let i = 0; i < TILES.length; i += 1) {
      tokensEls[i].innerHTML = '';
      tileEls[i].classList.remove('is-current');
    }

    state.players.forEach((player, index) => {
      const container = tokensEls[player.pos];
      if (!container) return;
      const token = document.createElement('span');
      token.className = `token p${index + 1} pop`;
      container.appendChild(token);
    });

    const activePos = state.players[state.current].pos;
    tileEls[activePos].classList.add('is-current');

    for (let i = 0; i < TILES.length; i += 1) {
      const owner = state.owners[i];
      const ownerEl = ownerEls[i];
      const tileEl = tileEls[i];
      ownerEl.classList.remove('owner-p1', 'owner-p2');
      tileEl.classList.remove('owned-p1', 'owned-p2');
      if (owner === null) {
        ownerEl.innerHTML = '';
      } else {
        const ownerClass = owner === 0 ? 'p1' : 'p2';
        const ownerName = state.players[owner].name;
        ownerEl.classList.add(`owner-${ownerClass}`);
        ownerEl.innerHTML = `<span class="owner-full">${ownerName}</span><span class="owner-short">${ownerName.charAt(0)}</span>`;
        tileEl.classList.add(`owned-${ownerClass}`);
      }
      tileEl.setAttribute('aria-label', tileLabel(i));
    }
  }

  function renderTurn() {
    if (state.phase === 'won' && state.winner !== null) {
      const winner = state.players[state.winner];
      turnDisplay.className = 'turn-indicator won';
      turnDisplay.innerHTML = `<span class="turn-crown" aria-hidden="true">♛</span><span><strong>${winner.name}</strong> đã về đích!</span>`;
      return;
    }
    const player = state.players[state.current];
    turnDisplay.className = 'turn-indicator';
    turnDisplay.innerHTML = `<span class="turn-dot p${state.current + 1}" aria-hidden="true"></span><span>Lượt của <strong>${player.name}</strong></span>`;
  }

  function renderPlayers() {
    state.players.forEach((player, index) => {
      const refs = playerRefs[index];
      if (!refs) return;
      const isActive = state.current === index && state.phase !== 'won';
      const isWinner = state.winner === index && state.phase === 'won';

      refs.root.classList.toggle('active', isActive);
      refs.root.classList.toggle('winner', isWinner);
      refs.tag.textContent = isWinner ? 'Về đích' : 'Đang lượt';

      refs.posNum.textContent = String(player.pos);
      refs.pos.setAttribute('aria-label', `Vị trí ô ${player.pos} trên ${FINISH_INDEX}`);
      refs.fill.style.width = `${(player.pos / FINISH_INDEX) * 100}%`;

      const ownedNames = [];
      state.owners.forEach((owner, tileIndex) => {
        if (owner === index) ownedNames.push(TILES[tileIndex].name);
      });
      const ownedText = ownedNames.length ? `Sở hữu: ${ownedNames.join(', ')}` : 'Chưa sở hữu ô nào';
      refs.owned.textContent = ownedText;
      refs.owned.title = ownedText;

      refs.immunity.textContent = String(player.immunity);
      refs.landing.textContent = TILES[player.pos].name;
    });
  }

  function renderLog() {
    turnCount.textContent = `Lượt ${state.turnNumber}`;
    activityLog.innerHTML = state.logs
      .map((entry) => `<li><span class="log-dot ${entry.tone}"></span><span>${entry.text}</span></li>`)
      .join('');
  }

  function updateControls() {
    const modalOpen = activeModal !== null;
    const busy = modalOpen || state.phase !== 'idle';
    const inMotion = state.phase === 'rolling' || state.phase === 'moving';

    rollBtn.disabled = busy;
    diceBtn.disabled = busy;
    rulesBtn.disabled = inMotion;
    resetBtn.disabled = inMotion;
    resetBtn.classList.toggle('is-highlight', state.phase === 'won' && !modalOpen);

    if (state.phase === 'won') {
      rollBtn.textContent = 'Đã có người thắng';
      rollHint.textContent = 'Chơi lại để bắt đầu đêm mới';
    } else if (state.phase === 'rolling') {
      rollBtn.textContent = 'Đang lắc…';
      rollHint.textContent = 'Đang lắc xúc xắc…';
    } else if (state.phase === 'moving') {
      rollBtn.textContent = 'Đang di chuyển…';
      rollHint.textContent = 'Đang di chuyển trên bàn cờ…';
    } else if (state.phase === 'task') {
      rollBtn.textContent = 'Đổ xúc xắc';
      rollHint.textContent = 'Hoàn thành nhiệm vụ để tiếp tục';
    } else {
      rollBtn.textContent = 'Đổ xúc xắc';
      rollHint.textContent = 'Nhấn Space hoặc chạm xúc xắc';
    }

    diceBtn.classList.toggle('is-rolling', state.phase === 'rolling');
    diceBtn.setAttribute('aria-label', state.phase === 'rolling' ? 'Đang lắc xúc xắc' : 'Đổ xúc xắc');
  }

  function updateAll() {
    renderBoardState();
    renderTurn();
    renderPlayers();
    renderLog();
    updateControls();
  }

  function addLog(text, tone = 'neutral') {
    const resolvedTone = typeof tone === 'number' ? `p${tone + 1}` : tone;
    state.logs.unshift({ text, tone: resolvedTone });
    if (state.logs.length > 8) state.logs.length = 8;
  }

  function setDiceFace(value) {
    diceBtn.dataset.face = value ? String(value) : '';
    if (value) dieQuestion.textContent = String(value);
  }

  /* ------------------------------------------------------------------------
     Modal management
     ------------------------------------------------------------------------ */

  function showModal(config) {
    activeModal = {
      ...config,
      returnFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null,
    };

    modalCard.classList.toggle('modal-rules', config.type === 'rules');
    modalCard.style.setProperty('--modal-rgb', config.rgb || TYPE_TONES[config.iconType] || TYPE_TONES.action);
    modalCard.scrollTop = 0;

    modalIcon.innerHTML = iconSvg(config.iconType || 'finish');
    modalKicker.textContent = config.kicker || '';
    modalTitle.textContent = config.title || '';
    modalBody.innerHTML = config.body || '';
    modalNote.innerHTML = config.note || '';
    modalActions.innerHTML = config.actions || '';
    winConfetti.innerHTML = config.confetti || '';

    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    updateControls();

    window.requestAnimationFrame(() => {
      const target = modalActions.querySelector('[data-autofocus]') || modalActions.querySelector('button');
      if (target) target.focus({ preventScroll: true });
    });
  }

  function hideOverlay() {
    const previous = activeModal;
    activeModal = null;
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    return previous;
  }

  function modalFocusable() {
    return Array.from(
      modalCard.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.getClientRects().length > 0);
  }

  function handleTabKey(event) {
    const focusable = modalFocusable();
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !modalCard.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !modalCard.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Card deck
     ------------------------------------------------------------------------ */

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function drawCard() {
    if (state.deck.length === 0) {
      state.deck = shuffle(LUCKY_CARDS.map((_, index) => index));
      const last = state.deck.length - 1;
      if (state.lastCard !== null && state.deck.length > 1 && state.deck[last] === state.lastCard) {
        [state.deck[0], state.deck[last]] = [state.deck[last], state.deck[0]];
      }
    }
    const cardIndex = state.deck.pop();
    state.lastCard = cardIndex;
    return LUCKY_CARDS[cardIndex];
  }

  /* ------------------------------------------------------------------------
     Task modal
     ------------------------------------------------------------------------ */

  function openTaskModal(index) {
    state.phase = 'task';
    const playerIndex = state.current;
    const player = state.players[playerIndex];
    const tile = TILES[index];
    const rgb = TYPE_TONES[tile.type] || TYPE_TONES.action;

    let title = tile.name;
    let kicker = `${player.name} · Ô ${pad2(index)}`;
    let body = `<p>${tile.text}</p>`;
    let note = '';
    const buttons = [];

    if (tile.type === 'card') {
      const card = drawCard();
      kicker = `${player.name} · Ô ${pad2(index)} · Thẻ may mắn`;
      title = 'Thẻ May Mắn';
      body = `<p class="card-quote">“${card.text}”</p>`;
      if (card.id === 'immunity') {
        player.immunity += 1;
        note = 'Thẻ Miễn Trừ đã được cất vào kho của bạn. Dùng khi muốn bỏ qua một nhiệm vụ.';
        addLog(`${player.name} bốc được Thẻ Miễn Trừ.`, playerIndex);
        playSound('claim');
      } else {
        addLog(`${player.name} bốc được thẻ: ${card.name}.`, playerIndex);
        playSound('card');
      }
      buttons.push({ label: 'Hoàn Thành', action: 'complete', style: 'btn-primary', autofocus: true });
    } else if (tile.type === 'property') {
      const owner = state.owners[index];
      if (owner === null) {
        note = 'Bạn là người đầu tiên dừng chân tại đây. Xác nhận sở hữu để đánh dấu ô này là của bạn — những lần sau, ai dừng chân tại đây đều phải thực hiện nhiệm vụ gấp đôi.';
        buttons.push({ label: 'Không Sở Hữu', action: 'complete', style: 'btn-secondary' });
        if (player.immunity > 0) {
          buttons.push({ label: `Thẻ Miễn Trừ (${player.immunity})`, action: 'immunity', style: 'btn-shield' });
        }
        buttons.push({ label: 'Sở Hữu Ô Này', action: 'claim', style: 'btn-gold', autofocus: true });
      } else {
        note = `Ô này thuộc về <strong class="txt-p${owner + 1}">${state.players[owner].name}</strong>. Hãy thực hiện nhiệm vụ với thời gian gấp đôi!`;
        if (player.immunity > 0) {
          buttons.push({ label: `Thẻ Miễn Trừ (${player.immunity})`, action: 'immunity', style: 'btn-shield' });
        }
        buttons.push({ label: 'Hoàn Thành', action: 'complete', style: 'btn-primary', autofocus: true });
      }
    } else {
      if (player.immunity > 0) {
        buttons.push({ label: `Thẻ Miễn Trừ (${player.immunity})`, action: 'immunity', style: 'btn-shield' });
      }
      buttons.push({ label: 'Hoàn Thành', action: 'complete', style: 'btn-primary', autofocus: true });
      if (tile.type === 'jail') {
        note = 'Bạn đang ở Phòng Giam. Thực hiện nhiệm vụ rồi nhường lượt cho đối phương.';
      } else if (tile.type === 'free') {
        note = 'Một ô tự do — hãy tận hưởng khoảnh khắc này!';
      } else if (tile.type === 'custom') {
        note = 'Không có giới hạn nào ngoài sự đồng thuận của cả hai.';
      }
    }

    const actions = buttons
      .map((button) => `<button type="button" class="btn ${button.style}" data-action="${button.action}"${button.autofocus ? ' data-autofocus' : ''}>${button.label}</button>`)
      .join('');

    renderBoardState();
    renderPlayers();
    renderLog();

    showModal({ type: 'task', tileIndex: index, rgb, iconType: tile.type, kicker, title, body, note, actions });
    playSound('open');
  }

  function advanceTurn() {
    if (state.phase === 'won') {
      updateAll();
      return;
    }
    state.current = 1 - state.current;
    state.turnNumber += 1;
    state.phase = 'idle';
    updateAll();
    playSound('turn');
    rollBtn.focus({ preventScroll: true });
  }

  function completeTask() {
    if (!activeModal || activeModal.type !== 'task') return;
    playSound('click');
    hideOverlay();
    advanceTurn();
  }

  function claimProperty() {
    if (!activeModal || activeModal.type !== 'task') return;
    const index = activeModal.tileIndex;
    if (TILES[index].type !== 'property' || state.owners[index] !== null) return;

    const playerIndex = state.current;
    const player = state.players[playerIndex];
    state.owners[index] = playerIndex;
    addLog(`${player.name} đã sở hữu ô ${TILES[index].name}.`, playerIndex);
    playSound('claim');
    hideOverlay();
    advanceTurn();
  }

  function useImmunity() {
    if (!activeModal || activeModal.type !== 'task') return;
    const index = activeModal.tileIndex;
    const playerIndex = state.current;
    const player = state.players[playerIndex];
    if (player.immunity <= 0) return;

    player.immunity -= 1;
    addLog(`${player.name} dùng Thẻ Miễn Trừ để bỏ qua ô ${TILES[index].name}.`, playerIndex);
    playSound('shield');
    hideOverlay();
    advanceTurn();
  }

  /* ------------------------------------------------------------------------
     Rules & win modals
     ------------------------------------------------------------------------ */

  function openRulesModal() {
    if (state.phase === 'rolling' || state.phase === 'moving' || activeModal) return;
    const actions = '<button type="button" class="btn btn-primary" data-action="close-rules" data-autofocus>Đã Hiểu</button>';
    showModal({
      type: 'rules',
      rgb: TYPE_TONES.rules,
      iconType: 'rules',
      kicker: 'Đêm Yêu Thương · 18+',
      title: 'Luật Chơi',
      body: RULES_HTML,
      note: '',
      actions,
    });
    playSound('open');
  }

  function dismissRulesModal() {
    const previous = hideOverlay();
    updateControls();
    const target = previous && previous.returnFocus;
    if (target && document.contains(target) && !target.disabled) {
      target.focus({ preventScroll: true });
    } else if (!resetBtn.disabled) {
      resetBtn.focus({ preventScroll: true });
    }
  }

  function makeConfetti() {
    const chars = ['♥', '✦', '♡', '✧'];
    return Array.from({ length: 22 }, (_, i) => {
      const left = Math.round(Math.random() * 96) + 2;
      const delay = (i % 3 === 0 ? -0.9 + Math.random() * 0.5 : Math.random() * 2 - 1).toFixed(2);
      const duration = (2.3 + Math.random() * 1.5).toFixed(2);
      const size = 8 + Math.round(Math.random() * 8);
      const drift = Math.round((Math.random() - 0.5) * 90);
      const rotation = 180 + Math.round(Math.random() * 360);
      const toneClass = i % 2 === 0 ? 'pink' : 'gold';
      return `<span class="confetti ${toneClass}" style="left:${left}%;--delay:${delay}s;--dur:${duration}s;--drift:${drift}px;--rot:${rotation}deg;font-size:${size}px">${chars[i % chars.length]}</span>`;
    }).join('');
  }

  function openWinModal() {
    const winnerIndex = state.winner;
    const winner = state.players[winnerIndex];
    const cls = `p${winnerIndex + 1}`;
    const actions = `
      <button type="button" class="btn btn-gold" data-action="restart" data-autofocus>Chơi Lại</button>
      <button type="button" class="btn btn-secondary" data-action="dismiss-win">Ngắm Bàn Cờ</button>`;

    showModal({
      type: 'win',
      rgb: TYPE_TONES.win,
      iconType: 'finish',
      kicker: `Chiến thắng · Ô ${pad2(FINISH_INDEX)}`,
      title: `${winner.name} đã về đích!`,
      body: `<p>Chúc mừng <strong class="txt-${cls}">${winner.name}</strong>! Bạn là người đầu tiên chạm tay vào ô <strong>Về Đích</strong> và giành quyền chọn kịch bản cho cuộc yêu đêm nay.</p>`,
      note: '<span class="note-icon" aria-hidden="true">♛</span> Toàn quyền chọn kịch bản cho cuộc yêu!',
      actions,
      confetti: makeConfetti(),
    });
    playSound('win');
  }

  function dismissWinModal() {
    hideOverlay();
    updateAll();
    resetBtn.focus({ preventScroll: true });
  }

  function dismissActiveModal() {
    if (!activeModal) return;
    if (activeModal.type === 'task') {
      completeTask();
    } else if (activeModal.type === 'rules') {
      playSound('click');
      dismissRulesModal();
    } else if (activeModal.type === 'win') {
      playSound('click');
      dismissWinModal();
    }
  }

  /* ------------------------------------------------------------------------
     Turn flow
     ------------------------------------------------------------------------ */

  async function handleFinish(runId) {
    if (runId !== state.runId) return;
    state.phase = 'won';
    state.winner = state.current;
    const winner = state.players[state.winner];
    addLog(`${winner.name} đã về đích và giành chiến thắng!`, state.winner);
    updateAll();
    await wait(380);
    if (runId !== state.runId) return;
    openWinModal();
  }

  async function handleRoll() {
    if (state.phase !== 'idle' || activeModal) return;
    const runId = state.runId;
    state.phase = 'rolling';
    setDiceFace(randomDie());
    updateControls();
    playSound('dice');

    for (let i = 0; i < DICE_TICKS; i += 1) {
      await wait(DICE_TICK_MS);
      if (runId !== state.runId) return;
      setDiceFace(randomDie());
      playSound('tick');
    }

    const value = randomDie();
    setDiceFace(value);
    state.phase = 'moving';
    updateControls();

    const playerIndex = state.current;
    const player = state.players[playerIndex];
    addLog(`${player.name} đổ được ${value} điểm.`, playerIndex);
    renderLog();

    const target = Math.min(player.pos + value, FINISH_INDEX);
    await wait(170);
    if (runId !== state.runId) return;

    for (let next = player.pos + 1; next <= target; next += 1) {
      player.pos = next;
      renderBoardState();
      renderPlayers();
      playSound('step');
      await wait(STEP_MS);
      if (runId !== state.runId) return;
    }

    await wait(250);
    if (runId !== state.runId) return;

    if (target === FINISH_INDEX) {
      await handleFinish(runId);
      return;
    }

    if (target === GO_TO_JAIL_INDEX) {
      addLog(`${player.name} sa vào ô Vào Tù.`, playerIndex);
      player.pos = JAIL_INDEX;
      renderBoardState();
      renderPlayers();
      renderLog();
      playSound('jail');
      await wait(540);
      if (runId !== state.runId) return;
      addLog(`${player.name} bị đưa về ô Phòng Giam.`, playerIndex);
      openTaskModal(JAIL_INDEX);
      return;
    }

    addLog(`${player.name} dừng chân tại ô ${TILES[target].name}.`, playerIndex);
    renderLog();
    openTaskModal(target);
  }

  function newGame() {
    state.runId += 1;
    state.players.forEach((player) => {
      player.pos = 0;
      player.immunity = 0;
    });
    state.current = 0;
    state.owners = new Array(TILES.length).fill(null);
    state.phase = 'idle';
    state.winner = null;
    state.turnNumber = 1;
    state.deck = [];
    state.lastCard = null;
    state.logs = [{ text: 'Cả hai đã sẵn sàng. Chúc một đêm ngọt ngào!', tone: 'gold' }];

    hideOverlay();
    modalActions.innerHTML = '';
    winConfetti.innerHTML = '';
    setDiceFace(null);
    updateAll();

    try {
      rollBtn.focus({ preventScroll: true });
    } catch (error) {
      /* ignore */
    }
    rollHint.textContent = 'Nhấn Space hoặc chạm xúc xắc';
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */

  rollBtn.addEventListener('click', handleRoll);
  diceBtn.addEventListener('click', handleRoll);

  modalActions.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    switch (button.dataset.action) {
      case 'complete':
        completeTask();
        break;
      case 'claim':
        claimProperty();
        break;
      case 'immunity':
        useImmunity();
        break;
      case 'close-rules':
        playSound('click');
        dismissRulesModal();
        break;
      case 'restart':
        playSound('click');
        newGame();
        break;
      case 'dismiss-win':
        playSound('click');
        dismissWinModal();
        break;
      default:
        break;
    }
  });

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) dismissActiveModal();
  });

  rulesBtn.addEventListener('click', openRulesModal);

  resetBtn.addEventListener('click', () => {
    if (state.phase === 'rolling' || state.phase === 'moving') return;
    playSound('click');
    newGame();
  });

  soundBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    soundBtn.setAttribute('aria-pressed', String(state.soundEnabled));
    soundLabel.textContent = state.soundEnabled ? 'Âm: Bật' : 'Âm: Tắt';
    if (state.soundEnabled) playSound('click');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeModal) {
      event.preventDefault();
      dismissActiveModal();
      return;
    }
    if (event.key === 'Tab' && activeModal) {
      handleTabKey(event);
      return;
    }
    if (event.code === 'Space' || event.key === ' ') {
      if (activeModal || state.phase !== 'idle') return;
      const target = event.target;
      if (target instanceof Element && target.closest('button, a, input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      handleRoll();
    }
  });

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  buildBoard();
  buildPlayers();
  newGame();
})();
