/* ==========================================================================
   New Year 2027 — Interactive Experience for Poojitha (Kanda)
   From Manvith · "I Wanna Start the First Moment of 2027 With You ❤️"
   ========================================================================== */

(() => {
  'use strict';

  /* ==================== CONFIGURATION & STATE ==================== */
  const TARGET_IST_MS = new Date('2027-01-01T00:00:00+05:30').getTime();
  const GALLERY_STORAGE_KEY = 'mp_2027_memories_v1';
  const PAGE_ORDER = ['1', '2', '3', '4', '5', 'gallery', '6'];

  const state = {
    currentPage: '1',
    typeRunId: 0,
    cinemaTimers: [],
    midnightTriggered: false,
    autoAdvanceTimer: null,
    openedGifts: new Set(),
    envelopeOpen: false,
    memories: [],
    brandTapCount: 0,
    brandTapTimer: null,
    musicPlaying: false,
    lastCursorHeartTime: 0,
    lastAmbientFirework: 0,
  };

  /* ==================== DOM REFERENCES ==================== */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const skyCanvas = $('#skyCanvas');
  const skyCtx = skyCanvas.getContext('2d');
  const fxCanvas = $('#fxCanvas');
  const fxCtx = fxCanvas.getContext('2d');
  const floatingHeartsLayer = $('#floatingHeartsLayer');
  const butterflyLayer = $('#butterflyLayer');
  const sparkleLayer = $('#sparkleLayer');

  const musicBtn = $('#musicBtn');
  const musicLabel = $('#musicLabel');
  const brandBadge = $('#brandBadge');
  const secretStarBtn = $('#secretStarBtn');
  const secretHintBtn = $('#secretHintBtn');
  const secretModal = $('#secretModal');
  const closeSecretModal = $('#closeSecretModal');
  const secretBurstBtn = $('#secretBurstBtn');
  const toastEl = $('#toast');

  const openSurpriseBtn = $('#openSurpriseBtn');
  const typeLine1 = $('#typeLine1');
  const typeLine2 = $('#typeLine2');
  const typeLine3 = $('#typeLine3');
  const themeWhisper = $('#themeWhisper');

  const cdDays = $('#cdDays');
  const cdHours = $('#cdHours');
  const cdMinutes = $('#cdMinutes');
  const cdSeconds = $('#cdSeconds');
  const istClock = $('#istClock');
  const countdownProgressFill = $('#countdownProgressFill');
  const midnightBanner = $('#midnightBanner');
  const countdownQuote = $('#countdownQuote');
  const celebrateNowBtn = $('#celebrateNowBtn');

  const cinemaLines = $$('#cinemaLines .cinema-line');
  const cinemaCta = $('#cinemaCta');

  const envelopeWrapper = $('#envelopeWrapper');
  const envelopeBtn = $('#envelopeBtn');
  const envelopeHint = $('#envelopeHint');
  const letterCard = $('#letterCard');
  const foldLetterBtn = $('#foldLetterBtn');

  const giftCards = $$('.gift-card');
  const giftCounter = $('#giftCounter');
  const allGiftsNote = $('#allGiftsNote');

  const photoUploadInput = $('#photoUploadInput');
  const photoCaptionInput = $('#photoCaptionInput');
  const galleryGrid = $('#galleryGrid');
  const galleryEmpty = $('#galleryEmpty');
  const galleryCount = $('#galleryCount');
  const lightboxModal = $('#lightboxModal');
  const lightboxImg = $('#lightboxImg');
  const lightboxCaption = $('#lightboxCaption');
  const lightboxDate = $('#lightboxDate');
  const closeLightbox = $('#closeLightbox');

  const virtualHugBtn = $('#virtualHugBtn');
  const hugOverlay = $('#hugOverlay');
  const hugResult = $('#hugResult');
  const replayBtn = $('#replayBtn');
  const moreFireworksBtn = $('#moreFireworksBtn');

  /* ==================== HELPERS ==================== */
  let toastTimeout = null;
  function showToast(msg, duration = 2800) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

  /* ==================== CANVAS RESIZING ==================== */
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvases() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const c of [skyCanvas, fxCanvas]) {
      c.width = Math.floor(vw * dpr);
      c.height = Math.floor(vh * dpr);
      c.style.width = `${vw}px`;
      c.style.height = `${vh}px`;
    }
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
  }

  /* ==================== NIGHT SKY STARS & SHOOTING STARS ==================== */
  let stars = [];
  let shootingStars = [];

  function initStars() {
    const count = Math.min(180, Math.max(70, Math.floor((vw * vh) / 9500)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * vw,
      y: Math.random() * vh,
      r: rand(0.55, 2.2),
      baseAlpha: rand(0.25, 0.92),
      twinkleSpeed: rand(0.008, 0.032),
      phase: Math.random() * Math.PI * 2,
      color: pick(['#FFF6FA', '#FFE4B5', '#C4A1FF', '#FF9ED2', '#FFFFFF']),
    }));
  }

  function spawnShootingStar() {
    const startX = rand(vw * 0.08, vw * 0.85);
    const startY = rand(0, vh * 0.35);
    shootingStars.push({
      x: startX,
      y: startY,
      vx: rand(6, 10),
      vy: rand(3.2, 5.6),
      len: rand(70, 140),
      life: 1,
      decay: rand(0.015, 0.026),
    });
  }

  function renderSky(now) {
    skyCtx.clearRect(0, 0, vw, vh);

    for (const s of stars) {
      const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(now * s.twinkleSpeed * 0.05 + s.phase));
      skyCtx.globalAlpha = alpha;
      skyCtx.fillStyle = s.color;
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fill();

      if (s.r > 1.75) {
        skyCtx.globalAlpha = alpha * 0.45;
        skyCtx.strokeStyle = s.color;
        skyCtx.lineWidth = 0.7;
        skyCtx.beginPath();
        skyCtx.moveTo(s.x - s.r * 2.4, s.y);
        skyCtx.lineTo(s.x + s.r * 2.4, s.y);
        skyCtx.moveTo(s.x, s.y - s.r * 2.4);
        skyCtx.lineTo(s.x, s.y + s.r * 2.4);
        skyCtx.stroke();
      }
    }

    if (Math.random() < 0.0045 && shootingStars.length < 2) {
      spawnShootingStar();
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      const tailX = st.x - st.vx * (st.len / 8);
      const tailY = st.y - st.vy * (st.len / 8);
      const grad = skyCtx.createLinearGradient(st.x, st.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 240, 220, ${st.life})`);
      grad.addColorStop(0.45, `rgba(255, 105, 180, ${st.life * 0.55})`);
      grad.addColorStop(1, 'rgba(196, 161, 255, 0)');

      skyCtx.globalAlpha = 1;
      skyCtx.strokeStyle = grad;
      skyCtx.lineWidth = 2;
      skyCtx.lineCap = 'round';
      skyCtx.beginPath();
      skyCtx.moveTo(st.x, st.y);
      skyCtx.lineTo(tailX, tailY);
      skyCtx.stroke();

      st.x += st.vx;
      st.y += st.vy;
      st.life -= st.decay;
      if (st.life <= 0) shootingStars.splice(i, 1);
    }

    skyCtx.globalAlpha = 1;
  }

  /* ==================== AMBIENT FLOATING HEARTS ==================== */
  const HEART_COLORS = ['#FF69B4', '#FF9ED2', '#C4A1FF', '#E8B4A0', '#FFE1B6', '#FF4D9A'];

  function spawnAmbientHeart() {
    if (floatingHeartsLayer.children.length > 26) return;
    const el = document.createElement('span');
    el.className = 'ambient-heart';
    el.textContent = pick(['❤', '♥', '💕', '✦', '💗']);
    const size = rand(12, 26);
    const dur = rand(10, 18);
    el.style.left = `${rand(2, 96)}%`;
    el.style.fontSize = `${size}px`;
    el.style.color = pick(HEART_COLORS);
    el.style.setProperty('--drift-x', `${rand(-55, 55)}px`);
    el.style.setProperty('--max-op', rand(0.32, 0.72).toFixed(2));
    el.style.animationDuration = `${dur}s`;
    floatingHeartsLayer.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 200);
  }

  /* ==================== ANIMATED SVG BUTTERFLIES ==================== */
  const butterflies = [];

  function initButterflies() {
    const count = vw < 640 ? 4 : 6;
    const palettes = [
      ['#FF69B4', '#FFE1B6'],
      ['#C4A1FF', '#FF9ED2'],
      ['#E8B4A0', '#FF69B4'],
      ['#D6BCFA', '#FFE6B8'],
    ];
    for (let i = 0; i < count; i++) {
      const [c1, c2] = palettes[i % palettes.length];
      const div = document.createElement('div');
      div.className = 'butterfly';
      div.innerHTML = `
        <svg viewBox="0 0 34 30" width="34" height="30">
          <g class="wing-left">
            <path d="M17 15 C11 4, 1 5, 3 15 C4 22, 12 21, 17 15 Z" fill="${c1}" fill-opacity="0.88"/>
            <path d="M17 15 C12 20, 7 26, 11 27 C15 28, 16 21, 17 15 Z" fill="${c2}" fill-opacity="0.78"/>
          </g>
          <g class="wing-right">
            <path d="M17 15 C23 4, 33 5, 31 15 C30 22, 22 21, 17 15 Z" fill="${c1}" fill-opacity="0.88"/>
            <path d="M17 15 C22 20, 27 26, 23 27 C19 28, 18 21, 17 15 Z" fill="${c2}" fill-opacity="0.78"/>
          </g>
          <line x1="17" y1="10" x2="17" y2="21" stroke="#FFF4FA" stroke-width="1.4" stroke-linecap="round"/>
        </svg>`;
      butterflyLayer.appendChild(div);
      butterflies.push({
        el: div,
        x: rand(0, vw),
        y: rand(vh * 0.1, vh * 0.85),
        vx: rand(0.45, 0.95) * (Math.random() < 0.5 ? 1 : -1),
        amp: rand(18, 42),
        freq: rand(0.0012, 0.0024),
        phase: Math.random() * Math.PI * 2,
        scale: rand(0.72, 1.08),
      });
    }
  }

  function updateButterflies(now) {
    for (const b of butterflies) {
      b.x += b.vx;
      const y = b.y + Math.sin(now * b.freq + b.phase) * b.amp;
      if (b.x < -50) {
        b.x = vw + 40;
        b.y = rand(vh * 0.12, vh * 0.86);
      } else if (b.x > vw + 50) {
        b.x = -40;
        b.y = rand(vh * 0.12, vh * 0.86);
      }
      const tilt = Math.cos(now * b.freq + b.phase) * 14 * Math.sign(b.vx);
      b.el.style.transform = `translate3d(${b.x}px, ${y}px, 0) scale(${b.scale}) rotate(${tilt}deg)`;
    }
  }

  /* ==================== FIREWORKS & HEART-SHAPED CONFETTI ==================== */
  const particles = [];
  const rockets = [];

  function drawHeartPath(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(0, 0, -size, 0, -size, size * 0.5);
    ctx.bezierCurveTo(-size, size * 0.95, 0, size * 1.25, 0, size * 1.55);
    ctx.bezierCurveTo(0, size * 1.25, size, size * 0.95, size, size * 0.5);
    ctx.bezierCurveTo(size, 0, 0, 0, 0, size * 0.3);
    ctx.closePath();
  }

  function launchFirework(targetX = rand(vw * 0.15, vw * 0.85), targetY = rand(vh * 0.14, vh * 0.48)) {
    const color = pick(['#FF69B4', '#C4A1FF', '#FFE1B6', '#E8B4A0', '#FF9ED2', '#FFB3E6']);
    const startX = targetX + rand(-48, 48);
    rockets.push({
      x: startX,
      y: vh + 10,
      targetX,
      targetY,
      vx: (targetX - startX) * 0.022,
      vy: -rand(9.8, 13.8),
      color,
      trail: [],
    });
  }

  function explodeFirework(x, y, primaryColor) {
    const count = vw < 640 ? 44 : 68;
    const isHeartShape = Math.random() < 0.48;
    const palette = [primaryColor, '#FFE1B6', '#FF9ED2', '#C4A1FF', '#FFFFFF'];

    for (let i = 0; i < count; i++) {
      let vx, vy;
      if (isHeartShape) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const speed = rand(0.18, 0.25);
        vx = hx * speed;
        vy = hy * speed;
      } else {
        const angle = Math.random() * Math.PI * 2;
        const speed = rand(1.6, 5.8);
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
      }
      particles.push({
        kind: Math.random() < 0.3 ? 'heart' : 'spark',
        x,
        y,
        vx,
        vy,
        size: rand(2.2, 5.2),
        color: pick(palette),
        life: 1,
        decay: rand(0.012, 0.022),
        gravity: 0.045,
        rot: rand(0, Math.PI * 2),
        vRot: rand(-0.1, 0.1),
      });
    }
  }

  function burstHeartConfetti(originX = vw / 2, originY = vh / 2, count = 42) {
    const palette = ['#FF69B4', '#FF9ED2', '#C4A1FF', '#E8B4A0', '#FFE1B6', '#FF4D9A'];
    for (let i = 0; i < count; i++) {
      const angle = rand(-Math.PI, 0);
      const speed = rand(2.8, 9.2);
      particles.push({
        kind: 'heart',
        x: originX + rand(-20, 20),
        y: originY + rand(-12, 12),
        vx: Math.cos(angle) * speed + rand(-1.5, 1.5),
        vy: Math.sin(angle) * speed - rand(1.2, 3.8),
        size: rand(4, 8.5),
        color: pick(palette),
        life: 1,
        decay: rand(0.008, 0.015),
        gravity: 0.11,
        rot: rand(0, Math.PI * 2),
        vRot: rand(-0.14, 0.14),
      });
    }
  }

  function fireworksShow(volleys = 5) {
    for (let i = 0; i < volleys; i++) {
      setTimeout(() => {
        launchFirework(rand(vw * 0.14, vw * 0.86), rand(vh * 0.12, vh * 0.48));
      }, i * 320);
    }
  }

  function renderFX() {
    fxCtx.clearRect(0, 0, vw, vh);

    // Update rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();

      fxCtx.strokeStyle = r.color;
      fxCtx.lineWidth = 2.4;
      fxCtx.beginPath();
      r.trail.forEach((pt, idx) => {
        if (idx === 0) fxCtx.moveTo(pt.x, pt.y);
        else fxCtx.lineTo(pt.x, pt.y);
      });
      fxCtx.stroke();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.12;

      if (r.y <= r.targetY || r.vy >= -0.4) {
        explodeFirework(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    // Update sparks & heart confetti
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy += p.gravity;
      p.rot += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.color;

      if (p.kind === 'heart') {
        drawHeartPath(fxCtx, p.size);
        fxCtx.fill();
      } else {
        fxCtx.shadowColor = p.color;
        fxCtx.shadowBlur = 10;
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }
  }

  /* ==================== CURSOR HEARTS & TOUCH SPARKLES ==================== */
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - state.lastCursorHeartTime < 68) return;
    state.lastCursorHeartTime = now;

    const el = document.createElement('span');
    el.className = 'cursor-heart';
    el.textContent = pick(['❤', '♥', '✦', '💕']);
    el.style.left = `${e.clientX}px`;
    el.style.top = `${e.clientY}px`;
    el.style.fontSize = `${rand(10, 17)}px`;
    el.style.color = pick(HEART_COLORS);
    el.style.setProperty('--dx', `${rand(-18, 18)}px`);
    sparkleLayer.appendChild(el);
    setTimeout(() => el.remove(), 960);
  }, { passive: true });

  document.addEventListener('pointerdown', (e) => {
    const count = e.pointerType === 'touch' ? 12 : 7;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'touch-sparkle';
      const size = rand(4, 9);
      const angle = Math.random() * Math.PI * 2;
      const dist = rand(22, 68);
      sp.style.width = `${size}px`;
      sp.style.height = `${size}px`;
      sp.style.left = `${e.clientX}px`;
      sp.style.top = `${e.clientY}px`;
      sp.style.background = pick(['#FF69B4', '#FFE1B6', '#C4A1FF', '#FFFFFF', '#E8B4A0']);
      sp.style.boxShadow = `0 0 10px ${pick(['#FF69B4', '#FFE1B6', '#C4A1FF'])}`;
      sp.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      sp.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      sparkleLayer.appendChild(sp);
      setTimeout(() => sp.remove(), 880);
    }
  }, { passive: true });

  /* ==================== ROMANTIC WEB AUDIO MUSIC ENGINE ==================== */
  let audioCtx = null;
  let masterGain = null;
  let melodyTimer = null;
  let stepIndex = 0;

  // Dreamy Fmaj7 -> Dm7 -> Bbmaj7 -> Csus4/C romantic music-box arpeggio (Hz)
  const CHORD_PROGRESSION = [
    { bass: 174.61, notes: [349.23, 440.00, 523.25, 659.25, 523.25, 440.00, 698.46, 659.25] }, // Fmaj7
    { bass: 146.83, notes: [293.66, 349.23, 440.00, 523.25, 659.25, 523.25, 440.00, 349.23] }, // Dm9
    { bass: 116.54, notes: [233.08, 349.23, 440.00, 587.33, 523.25, 440.00, 349.23, 440.00] }, // Bbmaj7
    { bass: 130.81, notes: [261.63, 392.00, 440.00, 523.25, 587.33, 523.25, 440.00, 392.00] }, // C6/sus
  ];

  function initAudio() {
    if (audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(audioCtx.destination);
  }

  function playMusicBoxNote(freq, duration = 2.4, volume = 0.14) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const harmonic = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const hGain = audioCtx.createGain();
    hGain.gain.value = 0.18;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  function playWarmPad(freq, duration = 4.6) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.value = 480;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 1.1);
    gain.gain.linearRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.1);
  }

  function playChime() {
    if (!state.musicPlaying || !audioCtx) return;
    playMusicBoxNote(880, 1.3, 0.08);
    setTimeout(() => playMusicBoxNote(1174.66, 1.6, 0.07), 110);
  }

  function scheduleMelodyTick() {
    if (!state.musicPlaying || !audioCtx) return;
    const chordIdx = Math.floor(stepIndex / 8) % CHORD_PROGRESSION.length;
    const noteIdx = stepIndex % 8;
    const chord = CHORD_PROGRESSION[chordIdx];

    if (noteIdx === 0) {
      playWarmPad(chord.bass, 4.9);
      playWarmPad(chord.bass * 1.5, 4.9);
    }

    const freq = chord.notes[noteIdx];
    playMusicBoxNote(freq, 2.2, 0.11);

    // Occasional soft high sparkle note
    if (noteIdx === 4 && Math.random() < 0.7) {
      playMusicBoxNote(freq * 2, 2.6, 0.045);
    }

    stepIndex++;
  }

  async function startMusic() {
    initAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
    if (state.musicPlaying) return;
    state.musicPlaying = true;

    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.exponentialRampToValueAtTime(0.55, now + 0.8);

    scheduleMelodyTick();
    melodyTimer = setInterval(scheduleMelodyTick, 580);
    musicBtn.classList.add('playing');
    musicBtn.setAttribute('aria-pressed', 'true');
    musicBtn.setAttribute('aria-label', 'Pause romantic background music');
    musicLabel.textContent = 'Playing';
  }

  function pauseMusic() {
    if (!state.musicPlaying) return;
    state.musicPlaying = false;
    clearInterval(melodyTimer);
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
    musicBtn.classList.remove('playing');
    musicBtn.setAttribute('aria-pressed', 'false');
    musicBtn.setAttribute('aria-label', 'Play romantic background music');
    musicLabel.textContent = 'Music';
  }

  musicBtn.addEventListener('click', () => {
    if (state.musicPlaying) {
      pauseMusic();
    } else {
      startMusic();
      showToast('♪ Playing a little melody for Kanda');
    }
  });

  /* ==================== PAGE NAVIGATION ==================== */
  function goToPage(pageId) {
    const targetId = String(pageId);
    const targetSection = $(`#page-${targetId}`);
    if (!targetSection) return;

    $$('.page').forEach((p) => p.classList.remove('active'));
    targetSection.classList.add('active');
    targetSection.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });

    $$('.nav-dot').forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.goto === targetId);
    });

    state.currentPage = targetId;

    if (targetId === '1') {
      runWelcomeTypewriter();
    } else if (targetId === '2') {
      updateCountdown();
    } else if (targetId === '3') {
      playFirstMomentSequence();
    } else if (targetId === '6') {
      fireworksShow(4);
    }
  }

  $$('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playChime();
      goToPage(btn.dataset.goto);
    });
  });

  /* ==================== PAGE 1: TYPEWRITER SURPRISE ==================== */
  function typeText(el, text, speed, runId) {
    return new Promise((resolve) => {
      el.textContent = '';
      el.classList.add('typing');
      let i = 0;
      function step() {
        if (runId !== state.typeRunId) return resolve(false);
        el.textContent = text.slice(0, i);
        if (i < text.length) {
          i++;
          const char = text[i - 1];
          const delay = char === '.' || char === ',' ? speed * 4.2 : speed;
          setTimeout(step, delay);
        } else {
          el.classList.remove('typing');
          resolve(true);
        }
      }
      step();
    });
  }

  async function runWelcomeTypewriter() {
    const runId = ++state.typeRunId;
    typeLine1.textContent = '';
    typeLine2.textContent = '';
    typeLine3.textContent = '';
    [typeLine1, typeLine2, typeLine3].forEach((el) => el.classList.remove('typing'));
    themeWhisper.classList.remove('visible');

    await new Promise((r) => setTimeout(r, 320));
    if (runId !== state.typeRunId) return;

    if (!(await typeText(typeLine1, 'Hey Kanda... ❤️', 82, runId))) return;
    await new Promise((r) => setTimeout(r, 420));

    if (!(await typeText(typeLine2, 'I have a little surprise for you.', 52, runId))) return;
    await new Promise((r) => setTimeout(r, 420));

    if (!(await typeText(typeLine3, 'Are you ready to enter 2027 with me?', 48, runId))) return;
    themeWhisper.classList.add('visible');
  }

  openSurpriseBtn.addEventListener('click', (e) => {
    const rect = openSurpriseBtn.getBoundingClientRect();
    burstHeartConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);
    startMusic();
    setTimeout(() => goToPage('2'), 300);
  });

  /* ==================== PAGE 2: LIVE IST COUNTDOWN ==================== */
  let prevSeconds = null;
  let prevMinutes = null;
  let prevHours = null;
  let prevDays = null;

  function setDigit(el, value, prevVal) {
    const text = pad2(value);
    if (el.textContent !== text) {
      el.textContent = text;
      if (prevVal !== null) {
        el.classList.remove('tick');
        void el.offsetWidth;
        el.classList.add('tick');
      }
    }
    return value;
  }

  function updateCountdown() {
    const nowMs = Date.now();
    const diff = TARGET_IST_MS - nowMs;

    // Display current IST clock
    try {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }).format(new Date(nowMs));
      istClock.textContent = `Current IST: ${formatted}`;
    } catch {
      istClock.textContent = 'Target: January 1, 2027 · 00:00:00 IST';
    }

    // Year progress bar (Jan 1 2026 IST -> Jan 1 2027 IST)
    const yearStart = new Date('2026-01-01T00:00:00+05:30').getTime();
    const pct = Math.min(100, Math.max(0, ((nowMs - yearStart) / (TARGET_IST_MS - yearStart)) * 100));
    countdownProgressFill.style.width = `${pct.toFixed(3)}%`;

    if (diff <= 0) {
      setDigit(cdDays, 0, prevDays);
      setDigit(cdHours, 0, prevHours);
      setDigit(cdMinutes, 0, prevMinutes);
      setDigit(cdSeconds, 0, prevSeconds);

      if (!state.midnightTriggered) {
        state.midnightTriggered = true;
        midnightBanner.classList.remove('hidden');
        countdownQuote.textContent = 'We made it to 2027 together, Kanda! ❤️';
        fireworksShow(8);
        burstHeartConfetti(vw / 2, vh * 0.45, 72);
        showToast('🎆 Happy New Year 2027, Kanda!', 4500);

        if (state.currentPage === '2') {
          clearTimeout(state.autoAdvanceTimer);
          state.autoAdvanceTimer = setTimeout(() => {
            if (state.currentPage === '2') goToPage('3');
          }, 4200);
        }
      }
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    prevDays = setDigit(cdDays, days, prevDays);
    prevHours = setDigit(cdHours, hours, prevHours);
    prevMinutes = setDigit(cdMinutes, minutes, prevMinutes);
    prevSeconds = setDigit(cdSeconds, seconds, prevSeconds);
  }

  celebrateNowBtn.addEventListener('click', () => {
    fireworksShow(6);
    burstHeartConfetti(vw / 2, vh * 0.55, 48);
    playChime();
  });

  /* ==================== PAGE 3: THE FIRST MOMENT ==================== */
  function clearCinemaTimers() {
    state.cinemaTimers.forEach((t) => clearTimeout(t));
    state.cinemaTimers = [];
  }

  function playFirstMomentSequence() {
    clearCinemaTimers();
    cinemaLines.forEach((line) => line.classList.remove('revealed'));
    cinemaCta.classList.remove('revealed');

    const delays = [350, 2100, 4150, 6350];
    cinemaLines.forEach((line, idx) => {
      const t = setTimeout(() => {
        line.classList.add('revealed');
        if (idx === 2) {
          burstHeartConfetti(vw / 2, vh * 0.34, 24);
        }
      }, delays[idx] || idx * 1800);
      state.cinemaTimers.push(t);
    });

    const ctaTimer = setTimeout(() => {
      cinemaCta.classList.add('revealed');
    }, 7600);
    state.cinemaTimers.push(ctaTimer);
  }

  /* ==================== PAGE 4: INTERACTIVE LOVE LETTER ==================== */
  function openEnvelope() {
    if (state.envelopeOpen) return;
    state.envelopeOpen = true;
    envelopeBtn.classList.add('opening');
    envelopeBtn.setAttribute('aria-expanded', 'true');
    envelopeHint.textContent = 'Read every word slowly, my love ❤️';
    playChime();

    const rect = envelopeBtn.getBoundingClientRect();
    burstHeartConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);

    setTimeout(() => {
      envelopeWrapper.classList.add('opened');
      letterCard.classList.add('open');
      letterCard.setAttribute('aria-hidden', 'false');
    }, 620);
  }

  function closeEnvelope() {
    state.envelopeOpen = false;
    letterCard.classList.remove('open');
    letterCard.setAttribute('aria-hidden', 'true');
    envelopeWrapper.classList.remove('opened');
    envelopeBtn.classList.remove('opening');
    envelopeBtn.setAttribute('aria-expanded', 'false');
    envelopeHint.textContent = 'Click the glowing envelope to open it, Kanda';
  }

  envelopeBtn.addEventListener('click', openEnvelope);
  foldLetterBtn.addEventListener('click', closeEnvelope);

  /* ==================== PAGE 5: INTERACTIVE GIFT BOXES ==================== */
  function updateGiftCounter() {
    const count = state.openedGifts.size;
    giftCounter.textContent = `${count} of 3 surprises unwrapped`;
    if (count === 3) {
      allGiftsNote.classList.remove('hidden');
      fireworksShow(3);
    }
  }

  giftCards.forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.gift;
      const alreadyOpen = card.classList.contains('opened');
      const rect = card.getBoundingClientRect();
      burstHeartConfetti(rect.left + rect.width / 2, rect.top + rect.height * 0.4, alreadyOpen ? 16 : 36);
      playChime();

      if (!alreadyOpen) {
        card.classList.add('opened');
        card.setAttribute('aria-expanded', 'true');
        state.openedGifts.add(id);
        updateGiftCounter();
      }
    });
  });

  /* ==================== OPTIONAL PHOTO GALLERY (LOCALSTORAGE) ==================== */
  function loadMemories() {
    try {
      const raw = localStorage.getItem(GALLERY_STORAGE_KEY);
      state.memories = raw ? JSON.parse(raw) : [];
    } catch {
      state.memories = [];
    }
    renderGallery();
  }

  function saveMemories() {
    try {
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(state.memories));
      return true;
    } catch {
      showToast('Album storage is full — try deleting an older photo.');
      return false;
    }
  }

  const FEATURED_MEMORY = {
    id: 'featured_couple_2027',
    src: 'images/couple.jpg',
    caption: 'My favourite place to be ❤️',
    date: 'Manvith & Poojitha · New Year 2027',
    featured: true,
  };

  function openLightbox(src, caption, date) {
    lightboxImg.src = src;
    lightboxCaption.textContent = caption || 'Us ❤️';
    lightboxDate.textContent = date || '';
    lightboxModal.classList.remove('hidden');
  }

  $$('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox(
        el.dataset.lightboxSrc,
        el.dataset.lightboxCaption,
        el.dataset.lightboxDate
      );
    });
  });

  function renderGallery() {
    $$('.memory-item', galleryGrid).forEach((el) => el.remove());
    const allMemories = [FEATURED_MEMORY, ...state.memories];
    const count = allMemories.length;
    galleryCount.textContent = `${count} ${count === 1 ? 'memory' : 'memories'}`;
    galleryEmpty.classList.toggle('hidden', count > 0);

    allMemories.forEach((mem) => {
      const card = document.createElement('div');
      card.className = mem.featured ? 'glass-card memory-item featured' : 'glass-card memory-item';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', mem.caption || 'Open memory photo');

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'memory-thumb-wrap';

      const img = document.createElement('img');
      img.src = mem.src;
      img.alt = mem.caption || 'Manvith and Poojitha memory';
      img.loading = 'lazy';

      thumbWrap.appendChild(img);

      if (mem.featured) {
        const pin = document.createElement('span');
        pin.className = 'memory-pin-badge';
        pin.textContent = '★ Forever';
        thumbWrap.appendChild(pin);
      } else {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'memory-delete';
        delBtn.title = 'Remove photo';
        delBtn.setAttribute('aria-label', 'Remove photo');
        delBtn.textContent = '×';
        delBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          state.memories = state.memories.filter((m) => m.id !== mem.id);
          saveMemories();
          renderGallery();
          showToast('Photo removed from album');
        });
        thumbWrap.appendChild(delBtn);
      }

      const cap = document.createElement('p');
      cap.className = 'memory-caption';
      cap.textContent = mem.caption || 'Us ❤️';

      const dt = document.createElement('span');
      dt.className = 'memory-date';
      dt.textContent = mem.date || '';

      card.append(thumbWrap, cap, dt);

      const openLb = () => openLightbox(mem.src, mem.caption || 'Us ❤️', mem.date || '');
      card.addEventListener('click', openLb);
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          openLb();
        }
      });

      galleryGrid.appendChild(card);
    });
  }

  function compressImage(file, maxDim = 1000, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  photoUploadInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;

    const caption = photoCaptionInput.value.trim();
    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    let added = 0;
    for (const file of files) {
      try {
        const src = await compressImage(file);
        state.memories.unshift({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          src,
          caption: caption || file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
          date: dateStr,
        });
        added++;
      } catch {
        // skip unreadable file
      }
    }

    if (added > 0 && saveMemories()) {
      renderGallery();
      photoCaptionInput.value = '';
      burstHeartConfetti(vw / 2, vh * 0.35, 28);
      showToast(`📸 Added ${added} ${added === 1 ? 'memory' : 'memories'} to your album!`);
    }
    photoUploadInput.value = '';
  });

  function closeLightboxModal() {
    lightboxModal.classList.add('hidden');
  }
  closeLightbox.addEventListener('click', closeLightboxModal);
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightboxModal();
  });

  /* ==================== PAGE 6: VIRTUAL HUG & REPLAY ==================== */
  let hugTimer = null;
  let hugFireworksTimer = null;
  let hugEndFireworksTimer = null;
  virtualHugBtn.addEventListener('click', () => {
    clearTimeout(hugTimer);
    clearTimeout(hugFireworksTimer);
    clearTimeout(hugEndFireworksTimer);

    hugOverlay.classList.remove('play');
    hugOverlay.classList.remove('hidden');
    void hugOverlay.offsetWidth;
    hugOverlay.classList.add('play');

    playChime();
    hugFireworksTimer = setTimeout(() => {
      fireworksShow(7);
      burstHeartConfetti(vw / 2, vh * 0.46, 85);
    }, 1520);

    hugTimer = setTimeout(() => {
      hugOverlay.classList.remove('play');
      hugOverlay.classList.add('hidden');
      hugResult.classList.remove('hidden');
      hugEndFireworksTimer = setTimeout(() => fireworksShow(4), 100);
    }, 3450);
  });

  moreFireworksBtn.addEventListener('click', () => {
    fireworksShow(6);
    burstHeartConfetti(vw / 2, vh * 0.5, 48);
    playChime();
  });

  replayBtn.addEventListener('click', () => {
    clearTimeout(hugTimer);
    clearTimeout(hugFireworksTimer);
    clearTimeout(hugEndFireworksTimer);
    hugOverlay.classList.remove('play');
    hugOverlay.classList.add('hidden');

    // Reset interactive states for a fresh emotional journey
    closeEnvelope();
    state.openedGifts.clear();
    giftCards.forEach((card) => {
      card.classList.remove('opened');
      card.setAttribute('aria-expanded', 'false');
    });
    allGiftsNote.classList.add('hidden');
    updateGiftCounter();
    hugResult.classList.add('hidden');

    playChime();
    showToast('↻ Starting our surprise from the beginning...');
    goToPage('1');
  });

  /* ==================== SECRET HIDDEN LOVE MESSAGE ==================== */
  function openSecretMessage() {
    secretModal.classList.remove('hidden');
    burstHeartConfetti(vw / 2, vh * 0.4, 34);
    playChime();
  }

  function closeSecretMessage() {
    secretModal.classList.add('hidden');
  }

  secretStarBtn.addEventListener('click', openSecretMessage);
  secretHintBtn.addEventListener('click', openSecretMessage);
  closeSecretModal.addEventListener('click', closeSecretMessage);
  secretModal.addEventListener('click', (e) => {
    if (e.target === secretModal) closeSecretMessage();
  });
  secretBurstBtn.addEventListener('click', () => {
    fireworksShow(4);
    burstHeartConfetti(vw / 2, vh * 0.48, 60);
    playChime();
  });

  // Easter egg: triple-tap the "M & P · 2027" badge to reveal the secret message too
  brandBadge.addEventListener('click', () => {
    state.brandTapCount++;
    clearTimeout(state.brandTapTimer);
    if (state.brandTapCount >= 3) {
      state.brandTapCount = 0;
      openSecretMessage();
    } else {
      state.brandTapTimer = setTimeout(() => { state.brandTapCount = 0; }, 900);
    }
  });

  // Keyboard shortcuts (Escape closes modals, Arrow keys navigate chapters)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSecretMessage();
      closeLightboxModal();
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (!secretModal.classList.contains('hidden') || !lightboxModal.classList.contains('hidden')) return;

    const idx = PAGE_ORDER.indexOf(state.currentPage);
    if (e.key === 'ArrowRight' && idx < PAGE_ORDER.length - 1) {
      goToPage(PAGE_ORDER[idx + 1]);
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      goToPage(PAGE_ORDER[idx - 1]);
    }
  });

  /* ==================== MAIN ANIMATION LOOP ==================== */
  function animate(now) {
    renderSky(now);
    updateButterflies(now);
    renderFX();

    // Gentle occasional firework on Page 2 & Page 6
    if ((state.currentPage === '6' || (state.currentPage === '2' && state.midnightTriggered)) && now - state.lastAmbientFirework > 3600) {
      state.lastAmbientFirework = now;
      launchFirework(rand(vw * 0.16, vw * 0.84), rand(vh * 0.14, vh * 0.42));
    }

    requestAnimationFrame(animate);
  }

  /* ==================== INITIALIZATION ==================== */
  resizeCanvases();
  window.addEventListener('resize', resizeCanvases, { passive: true });

  initButterflies();
  for (let i = 0; i < 8; i++) {
    setTimeout(spawnAmbientHeart, i * 600);
  }
  setInterval(spawnAmbientHeart, 920);

  loadMemories();
  updateCountdown();
  setInterval(updateCountdown, 1000);

  runWelcomeTypewriter();
  requestAnimationFrame(animate);
})();
