/* ==========================================================================
   SUCHITH KUMAR V S — DEVELOPER UNIVERSE INTERACTIVE ENGINE
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     0. PORTRAIT & RESUME HYDRATION (GUARANTEED RENDER ON GITHUB / VERCEL)
     ------------------------------------------------------------------------ */
  function hydrateMediaAndResume() {
    const uri = window.__PORTFOLIO_MEDIA__ && window.__PORTFOLIO_MEDIA__.portraitDataUri;
    document.querySelectorAll('[data-portrait-src]').forEach((img) => {
      if (uri) {
        img.src = uri;
      } else if (!img.getAttribute('src') || img.getAttribute('src').startsWith('data:image/gif')) {
        img.src = 'assets/portrait.jpg';
      }
    });

    if (window.location.protocol.startsWith('http')) {
      fetch('assets/Suchith_Kumar_Resume.pdf', { method: 'HEAD' })
        .then((res) => {
          if (!res.ok) throw new Error('missing');
        })
        .catch(() => {
          document.querySelectorAll('[data-resume-download]').forEach((link) => {
            link.removeAttribute('download');
            link.href = 'resume.html';
          });
        });
    }
  }

  /* ------------------------------------------------------------------------
     0B. CURSOR SPOTLIGHT & SUBTLE 3D PARALLAX
     ------------------------------------------------------------------------ */
  function initParallaxAndCursor() {
    if (prefersReducedMotion) return;

    const glow = document.getElementById('cursor-glow');
    const portrait = document.getElementById('hero-portrait-wrap');
    const eclipse = document.getElementById('eclipse-halo');
    const moon = document.getElementById('moon-sphere');

    window.addEventListener('mousemove', (e) => {
      if (glow) {
        glow.style.transform = `translate3d(${e.clientX - 220}px, ${e.clientY - 220}px, 0)`;
      }
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;

      if (portrait) {
        portrait.style.transform = `translate3d(${nx * 14}px, ${ny * 10}px, 0)`;
      }
      if (eclipse) {
        eclipse.style.transform = `translate(calc(-50% + ${nx * -18}px), calc(-50% + ${ny * -14}px))`;
      }
      if (moon) {
        moon.style.transform = `translate3d(${nx * -22}px, ${ny * -16}px, 0)`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     1. DEEP-SPACE TWINKLING STARFIELD + SHOOTING STARS CANVAS
     ------------------------------------------------------------------------ */
  function initUniverseStarfield() {
    const canvas = document.getElementById('universe-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let stars = [];
    let meteors = [];
    const count = prefersReducedMotion ? 55 : 185;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.85,
        r: Math.random() * 1.45 + 0.35,
        baseAlpha: Math.random() * 0.65 + 0.22,
        speed: Math.random() * 0.018 + 0.005,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.6,
      }));
    }

    function spawnMeteor() {
      if (prefersReducedMotion || meteors.length > 2) return;
      meteors.push({
        x: Math.random() * w * 0.85,
        y: Math.random() * h * 0.35,
        vx: 7 + Math.random() * 5,
        vy: 3 + Math.random() * 2.5,
        len: 75 + Math.random() * 65,
        life: 1,
      });
    }

    function render() {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.speed;
        const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(s.phase));
        ctx.fillStyle = s.warm
          ? `rgba(232, 222, 203, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.len, m.y - m.len * 0.42);
        grad.addColorStop(0, `rgba(244, 240, 232, ${m.life})`);
        grad.addColorStop(1, 'rgba(232, 222, 203, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.len, m.y - m.len * 0.42);
        ctx.stroke();

        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.022;
        if (m.life <= 0) meteors.splice(i, 1);
      }

      if (!prefersReducedMotion) {
        if (Math.random() < 0.008) spawnMeteor();
        requestAnimationFrame(render);
      }
    }

    resize();
    render();
    window.addEventListener('resize', resize);
  }

  /* ------------------------------------------------------------------------
     2. HERO PARTICLE MORPH: "PORTFOLIO" -> SMOKE BURST -> "SUCHITH KUMAR V S"
     ------------------------------------------------------------------------ */
  function initParticleMorphWord() {
    const canvas = document.getElementById('particle-word-canvas');
    const smokeEl = document.getElementById('hero-smoke');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let particles = [];
    let phase = 'portfolio';
    let pointer = { x: -9999, y: -9999 };

    function sampleWordPoints(word) {
      const off = document.createElement('canvas');
      const ow = Math.max(320, Math.min(w - 32, 1320));
      const oh = Math.max(130, Math.round(h * 0.24));
      off.width = ow;
      off.height = oh;
      const octx = off.getContext('2d');
      if (!octx) return [];

      const targetScale = word.length > 10 ? 0.086 : 0.145;
      const fontSize = Math.max(26, Math.min(ow * targetScale, word.length > 10 ? 92 : 148));
      octx.clearRect(0, 0, ow, oh);
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.font = `700 ${fontSize}px "Space Grotesk", "Inter", sans-serif`;
      octx.fillText(word, ow / 2, oh / 2);

      const data = octx.getImageData(0, 0, ow, oh).data;
      const pts = [];
      const gap = w < 640 ? 4 : 5;
      const offsetX = (w - ow) / 2;
      const offsetY = h * 0.1;

      for (let y = 0; y < oh; y += gap) {
        for (let x = 0; x < ow; x += gap) {
          if (data[(y * ow + x) * 4 + 3] > 130) {
            pts.push({ x: x + offsetX, y: y + offsetY });
          }
        }
      }
      return pts;
    }

    function assignTargets(word) {
      const targets = sampleWordPoints(word);
      if (!targets.length) return;

      const count = Math.min(1400, Math.max(targets.length, 650));
      if (!particles.length) {
        particles = Array.from({ length: count }, (_, i) => {
          const t = targets[i % targets.length];
          return {
            x: Math.random() * w,
            y: Math.random() * h * 0.45,
            tx: t.x,
            ty: t.y,
            vx: 0,
            vy: 0,
            size: Math.random() * 1.55 + 0.8,
            alpha: Math.random() * 0.52 + 0.44,
          };
        });
      } else {
        while (particles.length < count) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.45,
            tx: w / 2,
            ty: h * 0.22,
            vx: 0,
            vy: 0,
            size: Math.random() * 1.55 + 0.8,
            alpha: Math.random() * 0.52 + 0.44,
          });
        }
        for (let i = 0; i < particles.length; i++) {
          const t = targets[i % targets.length];
          particles[i].tx = t.x;
          particles[i].ty = t.y;
        }
      }
    }

    function scatterParticles() {
      for (let i = 0; i < particles.length; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 100 + Math.random() * 230;
        particles[i].tx = particles[i].x + Math.cos(angle) * dist;
        particles[i].ty = particles[i].y + Math.sin(angle) * (dist * 0.46);
      }
    }

    function resize() {
      w = canvas.width = canvas.offsetWidth || window.innerWidth;
      h = canvas.height = canvas.offsetHeight || window.innerHeight;
      assignTargets(phase === 'portfolio' ? 'PORTFOLIO' : 'SUCHITH KUMAR V S');
    }

    function animate() {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        p.vx = (p.vx + dx * 0.052) * 0.81;
        p.vy = (p.vy + dy * 0.052) * 0.81;

        const mx = p.x - pointer.x;
        const my = p.y - pointer.y;
        const distSq = mx * mx + my * my;
        if (distSq < 8000 && distSq > 1) {
          const force = (8000 - distSq) / 8000;
          p.vx += (mx / Math.sqrt(distSq)) * force * 3;
          p.vy += (my / Math.sqrt(distSq)) * force * 3;
        }

        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = `rgba(244, 238, 224, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) requestAnimationFrame(animate);
    }

    resize();
    animate();

    if (!prefersReducedMotion) {
      setTimeout(() => {
        phase = 'scatter';
        scatterParticles();
        smokeEl?.classList.add('is-bursting');
      }, 950);

      setTimeout(() => {
        phase = 'fullname';
        assignTargets('SUCHITH KUMAR V S');
      }, 1450);

      setTimeout(() => {
        smokeEl?.classList.remove('is-bursting');
      }, 2100);
    } else {
      phase = 'fullname';
      assignTargets('SUCHITH KUMAR V S');
      animate();
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
  }

  /* ------------------------------------------------------------------------
     3. NAVIGATION, SCROLL REVEAL, RISING PILLARS & COUNTERS
     ------------------------------------------------------------------------ */
  function initNavAndScroll() {
    const navbar = document.getElementById('navbar');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const links = document.querySelectorAll('.topbar__link');
    const sections = document.querySelectorAll('main section[id]');
    const pillarsStage = document.getElementById('pillars-stage');

    window.addEventListener('scroll', () => {
      if (navbar) navbar.classList.toggle('is-scrolled', window.scrollY > 36);
    });

    if (menuToggle && mobileDrawer) {
      menuToggle.addEventListener('click', () => {
        const open = mobileDrawer.classList.toggle('is-open');
        menuToggle.classList.toggle('is-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        mobileDrawer.setAttribute('aria-hidden', String(!open));
      });
      mobileDrawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          mobileDrawer.classList.remove('is-open');
          menuToggle.classList.remove('is-open');
        });
      });
    }

    const secObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    sections.forEach((s) => secObs.observe(s));

    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );
    document.querySelectorAll('.reveal').forEach((el) => revObs.observe(el));

    if (pillarsStage) {
      const pillarObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            pillarsStage.classList.add('is-risen');
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.25 }
      );
      pillarObs.observe(pillarsStage);
    }

    const cntObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.target || 0);
          const start = performance.now();
          function step(now) {
            const t = Math.min((now - start) / 1100, 1);
            el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
            if (t < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.45 }
    );
    document.querySelectorAll('.counter').forEach((el) => cntObs.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. 3D SWEEPING MONOLITH PROJECT STAGE & INTERACTIVE DEMOS
     ------------------------------------------------------------------------ */
  const PROJECTS = [
    {
      key: 'hospital',
      eyebrow: 'SYSTEM ARCHITECTURE',
      titleHtml: 'Smart Hospital <em>Management</em>',
      titlePlain: 'Smart Hospital Management System',
      desc: 'Unified healthcare system managing patient records and doctor availability, online appointment booking, access to online lab reports, and online pharmacy medicine booking.',
      tags: ['PATIENT RECORDS', 'APPOINTMENTS', 'LAB REPORTS', 'PHARMACY'],
      orbitVal: 'HMS',
      orbitSub: 'UNIFIED CORE',
      cells: ['PT', 'DR', 'RX', 'LAB', 'APT', 'DB', 'UI', 'API'],
      highlights: [
        'Manages patient records and doctor availability in one centralized system.',
        'Supports online appointment booking and access to online lab reports.',
        'Includes online pharmacy medicine booking.',
      ],
      demoType: null,
    },
    {
      key: 'calculator',
      eyebrow: 'CODEALPHA INTERNSHIP',
      titleHtml: 'Calculator <em>(JavaScript)</em>',
      titlePlain: 'Calculator (JavaScript)',
      desc: 'JavaScript calculator project built during the CodeAlpha frontend internship with responsive keys and instant evaluation.',
      tags: ['JAVASCRIPT', 'HTML5', 'CSS3', 'LIVE DEMO'],
      orbitVal: 'JS',
      orbitSub: '12 × 8 = 96',
      cells: ['7', '8', '9', '÷', '4', '5', '6', '×'],
      highlights: [
        'Built as an official CodeAlpha Virtual Internship task.',
        'Try the live working calculator inside this modal.',
      ],
      demoType: 'calculator',
    },
    {
      key: 'music',
      eyebrow: 'MEDIA INTERFACE',
      titleHtml: 'Music Player <em>(HTML)</em>',
      titlePlain: 'Music Player (HTML)',
      desc: 'HTML-based music player project featuring track switching, playback progress scrubbing, and dark-mode controls.',
      tags: ['HTML', 'CSS', 'WEB AUDIO', 'LIVE DEMO'],
      orbitVal: '▶',
      orbitSub: 'AUDIO ENGINE',
      cells: ['◄◄', '▶', '❚❚', '►►', '01', '02', '03', 'EQ'],
      highlights: [
        'HTML-based music player project with clean media controls.',
        'Test the live Web Audio preview below.',
      ],
      demoType: 'music',
    },
    {
      key: 'gallery',
      eyebrow: 'CODEALPHA INTERNSHIP',
      titleHtml: 'Image Gallery <em>(HTML)</em>',
      titlePlain: 'Image Gallery (HTML)',
      desc: 'HTML image gallery project created during the CodeAlpha internship with responsive grid layout and interactive preview.',
      tags: ['HTML', 'CSS GRID', 'LIGHTBOX', 'LIVE DEMO'],
      orbitVal: '6×',
      orbitSub: 'GRID VIEW',
      cells: ['01', '02', '03', '04', '05', '06', 'HD', 'UI'],
      highlights: [
        'Built as an official CodeAlpha Frontend Developer internship task.',
        'Select any tile below to inspect its preview.',
      ],
      demoType: 'gallery',
    },
    {
      key: 'dsa',
      eyebrow: 'PORTFOLIO & COMPETITIVE CODING',
      titleHtml: 'CodeVita &amp; <em>200+ LeetCode</em>',
      titlePlain: 'Portfolio (HTML) & DSA Achievements',
      desc: 'Personal portfolio builds for CodeAlpha and Thiranex internships alongside 200+ solved problems on LeetCode and TCS CodeVita Season 13.',
      tags: ['C / C++', 'JAVA', 'PYTHON', 'DSA'],
      orbitVal: '200+',
      orbitSub: 'LEETCODE & S13',
      cells: ['C', 'C++', 'JV', 'PY', 'DP', 'BFS', 'DFS', 'S13'],
      highlights: [
        'Solved 200+ problems on LeetCode.',
        'Participated in TCS CodeVita Season 13.',
        'Built portfolio websites for CodeAlpha and Thiranex internships.',
      ],
      demoType: null,
    },
  ];

  function evaluateMathExpression(expr) {
    const tokens = expr.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g);
    if (!tokens) throw new Error('Invalid');
    let pos = 0;

    function parseExpr() {
      let left = parseTerm();
      while (tokens[pos] === '+' || tokens[pos] === '-') {
        const op = tokens[pos++];
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parseFactor();
      while (tokens[pos] === '*' || tokens[pos] === '/') {
        const op = tokens[pos++];
        const right = parseFactor();
        if (op === '/' && right === 0) throw new Error('Div0');
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }

    function parseFactor() {
      if (tokens[pos] === '-') {
        pos++;
        return -parseFactor();
      }
      if (tokens[pos] === '(') {
        pos++;
        const val = parseExpr();
        pos++;
        return val;
      }
      const num = Number(tokens[pos++]);
      if (Number.isNaN(num)) throw new Error('NaN');
      return num;
    }

    const res = parseExpr();
    if (!Number.isFinite(res)) throw new Error('Overflow');
    return Math.round(res * 1e8) / 1e8;
  }

  function mountCalculatorDemo(container) {
    container.innerHTML = `
      <span class="demo-box__label">INTERACTIVE JAVASCRIPT CALCULATOR</span>
      <div class="demo-calc">
        <div class="demo-calc__display" id="calc-display">0</div>
        <div class="demo-calc__grid">
          <button type="button" class="demo-calc__btn is-op" data-key="C">C</button>
          <button type="button" class="demo-calc__btn is-op" data-key="DEL">DEL</button>
          <button type="button" class="demo-calc__btn is-op" data-key="/">/</button>
          <button type="button" class="demo-calc__btn is-op" data-key="*">*</button>
          <button type="button" class="demo-calc__btn" data-key="7">7</button>
          <button type="button" class="demo-calc__btn" data-key="8">8</button>
          <button type="button" class="demo-calc__btn" data-key="9">9</button>
          <button type="button" class="demo-calc__btn is-op" data-key="-">-</button>
          <button type="button" class="demo-calc__btn" data-key="4">4</button>
          <button type="button" class="demo-calc__btn" data-key="5">5</button>
          <button type="button" class="demo-calc__btn" data-key="6">6</button>
          <button type="button" class="demo-calc__btn is-op" data-key="+">+</button>
          <button type="button" class="demo-calc__btn" data-key="1">1</button>
          <button type="button" class="demo-calc__btn" data-key="2">2</button>
          <button type="button" class="demo-calc__btn" data-key="3">3</button>
          <button type="button" class="demo-calc__btn is-eq" data-key="=">=</button>
          <button type="button" class="demo-calc__btn" data-key="0" style="grid-column: span 2;">0</button>
          <button type="button" class="demo-calc__btn" data-key=".">.</button>
          <button type="button" class="demo-calc__btn is-op" data-key="00">00</button>
        </div>
      </div>
    `;
    const display = container.querySelector('#calc-display');
    let cur = '';
    container.querySelectorAll('.demo-calc__btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.key;
        if (k === 'C') { cur = ''; display.textContent = '0'; return; }
        if (k === 'DEL') { cur = cur.slice(0, -1); display.textContent = cur || '0'; return; }
        if (k === '=') {
          try {
            cur = String(evaluateMathExpression(cur || '0'));
            display.textContent = cur;
          } catch {
            cur = '';
            display.textContent = 'Error';
          }
          return;
        }
        cur += k;
        display.textContent = cur;
      });
    });
  }

  function mountMusicDemo(container) {
    const tracks = [
      { title: 'Cosmic Horizon', artist: 'HTML Audio Synth', freq: 220 },
      { title: 'Eclipse Pulse', artist: 'WebAudio Track 02', freq: 261.63 },
      { title: 'Night Compile', artist: 'WebAudio Track 03', freq: 329.63 },
    ];
    let idx = 0;
    let playing = false;
    let timer = null;
    let progress = 0;
    let audioCtx = null;
    let osc = null;

    container.innerHTML = `
      <span class="demo-box__label">INTERACTIVE HTML MUSIC PLAYER</span>
      <div class="demo-player">
        <div class="demo-player__header">
          <div>
            <strong id="mp-title">${tracks[0].title}</strong>
            <div style="font-size:0.78rem;color:var(--text-secondary);" id="mp-artist">${tracks[0].artist}</div>
          </div>
          <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--champagne);" id="mp-status">PAUSED</span>
        </div>
        <input type="range" id="mp-progress" class="demo-player__progress" min="0" max="100" value="0" aria-label="Track progress" />
        <div class="demo-player__controls">
          <button type="button" id="mp-prev">&laquo; PREV</button>
          <button type="button" id="mp-play" class="is-primary">&#9654; PLAY</button>
          <button type="button" id="mp-next">NEXT &raquo;</button>
        </div>
      </div>
    `;

    const titleEl = container.querySelector('#mp-title');
    const artistEl = container.querySelector('#mp-artist');
    const statusEl = container.querySelector('#mp-status');
    const progressEl = container.querySelector('#mp-progress');
    const playBtn = container.querySelector('#mp-play');

    function stopSound() {
      if (osc) { try { osc.stop(); osc.disconnect(); } catch {} osc = null; }
      if (timer) { clearInterval(timer); timer = null; }
      playing = false;
      playBtn.innerHTML = '&#9654; PLAY';
      statusEl.textContent = 'PAUSED';
    }

    function startSound() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx && AC) audioCtx = new AC();
        if (audioCtx) {
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const gain = audioCtx.createGain();
          gain.gain.value = 0.03;
          osc = audioCtx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = tracks[idx].freq;
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
        }
      } catch {}
      playing = true;
      playBtn.innerHTML = '&#10074;&#10074; PAUSE';
      statusEl.textContent = 'PLAYING';
      timer = setInterval(() => {
        progress = (progress + 2) % 101;
        progressEl.value = String(progress);
      }, 200);
    }

    function loadTrack(n) {
      const was = playing;
      stopSound();
      idx = (n + tracks.length) % tracks.length;
      progress = 0;
      progressEl.value = '0';
      titleEl.textContent = tracks[idx].title;
      artistEl.textContent = tracks[idx].artist;
      if (was) startSound();
    }

    playBtn.addEventListener('click', () => (playing ? stopSound() : startSound()));
    container.querySelector('#mp-prev').addEventListener('click', () => loadTrack(idx - 1));
    container.querySelector('#mp-next').addEventListener('click', () => loadTrack(idx + 1));
    progressEl.addEventListener('input', (e) => { progress = Number(e.target.value); });
    return stopSound;
  }

  function mountGalleryDemo(container) {
    const items = [
      { label: '01 · LUNAR MIST', bg: 'linear-gradient(135deg, #e8decb, #1e2026)' },
      { label: '02 · ECLIPSE RING', bg: 'linear-gradient(135deg, #2d3038, #8c8270)' },
      { label: '03 · STARLIGHT', bg: 'linear-gradient(135deg, #17191f, #5e594e)' },
      { label: '04 · MONOLITH', bg: 'linear-gradient(135deg, #3a3832, #0c0d10)' },
      { label: '05 · PORTAL IV', bg: 'linear-gradient(135deg, #a89f8d, #181a20)' },
      { label: '06 · HORIZON', bg: 'linear-gradient(135deg, #4b473e, #0a0b0e)' },
    ];
    container.innerHTML = `
      <span class="demo-box__label">INTERACTIVE HTML IMAGE GALLERY</span>
      <div class="demo-gallery">
        ${items.map((it) => `<button type="button" class="demo-gallery__item" style="background:${it.bg}" data-label="${it.label}"><span>${it.label}</span></button>`).join('')}
      </div>
      <p id="gallery-caption" style="margin-top:0.75rem;font-family:var(--font-mono);font-size:0.74rem;color:var(--text-secondary);">Select any tile to inspect lightbox caption.</p>
    `;
    const cap = container.querySelector('#gallery-caption');
    container.querySelectorAll('.demo-gallery__item').forEach((btn) => {
      btn.addEventListener('click', () => { cap.textContent = `Selected Preview: ${btn.dataset.label}`; });
    });
  }

  function initWorkStage() {
    let activeIdx = 0;
    const layoutEl = document.getElementById('work-layout');
    const counterEl = document.getElementById('work-counter');
    const titleEl = document.getElementById('work-title');
    const descEl = document.getElementById('work-desc');
    const tagsEl = document.getElementById('work-tags');
    const inspectLabelEl = document.getElementById('proj-inspect-label');
    const cardEl = document.getElementById('monolith-card');
    const visualEl = document.getElementById('monolith-visual');
    const dotsEl = document.getElementById('work-dots');
    const modal = document.getElementById('project-modal');
    const modalContent = document.getElementById('modal-content');
    let cleanupDemo = null;

    if (dotsEl) {
      dotsEl.innerHTML = PROJECTS.map(
        (_, i) => `<button type="button" class="work__dot ${i === 0 ? 'is-active' : ''}" data-idx="${i}" aria-label="Project ${i + 1}"></button>`
      ).join('');
      dotsEl.querySelectorAll('.work__dot').forEach((dot) => {
        dot.addEventListener('click', () => selectProject(Number(dot.dataset.idx)));
      });
    }

    function renderProject(p) {
      if (layoutEl) layoutEl.classList.toggle('is-flipped', activeIdx % 2 === 1);
      if (counterEl) counterEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')}`;
      if (titleEl) titleEl.innerHTML = p.titleHtml;
      if (descEl) descEl.textContent = p.desc;
      if (tagsEl) tagsEl.innerHTML = p.tags.map((t) => `<span>${t}</span>`).join('');
      if (inspectLabelEl) inspectLabelEl.textContent = p.demoType ? 'Launch Live Demo' : 'Inspect Project';
      if (dotsEl) {
        dotsEl.querySelectorAll('.work__dot').forEach((d, idx) => d.classList.toggle('is-active', idx === activeIdx));
      }
      if (visualEl) {
        visualEl.innerHTML = `
          <div class="mono-head">
            <span>${p.eyebrow}</span>
            <span>${String(activeIdx + 1).padStart(2, '0')}</span>
          </div>
          <div class="mono-center">
            <div class="mono-orbit">
              <div class="mono-orbit__ring"></div>
              <span class="mono-orbit__val">${p.orbitVal}</span>
            </div>
            <small style="font-family:var(--font-mono);font-size:0.68rem;letter-spacing:0.18em;color:var(--text-secondary);">${p.orbitSub}</small>
            <div class="mono-grid-preview">
              ${p.cells.map((c, idx) => `<span class="mono-cell ${idx % 3 === 0 ? 'is-lit' : ''}">${c}</span>`).join('')}
            </div>
          </div>
          <div class="mono-foot">
            <span>${p.demoType ? 'INTERACTIVE DEMO READY' : 'SYSTEM OVERVIEW'}</span>
            <span>OPEN &nearr;</span>
          </div>
        `;
      }
    }

    function selectProject(nextIdx) {
      activeIdx = (nextIdx + PROJECTS.length) % PROJECTS.length;
      if (cardEl) {
        cardEl.classList.add('is-switching');
        setTimeout(() => {
          renderProject(PROJECTS[activeIdx]);
          cardEl.classList.remove('is-switching');
        }, 200);
      } else {
        renderProject(PROJECTS[activeIdx]);
      }
    }

    document.getElementById('proj-prev')?.addEventListener('click', () => selectProject(activeIdx - 1));
    document.getElementById('proj-next')?.addEventListener('click', () => selectProject(activeIdx + 1));

    function openModal() {
      const p = PROJECTS[activeIdx];
      if (!modal || !modalContent) return;
      modalContent.innerHTML = `
        <p class="modal__eyebrow">${p.eyebrow}</p>
        <h3 class="modal__title" id="modal-title">${p.titlePlain}</h3>
        <p class="modal__desc">${p.desc}</p>
        <ul class="modal__list">${p.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
        <div id="modal-demo-mount"></div>
      `;
      const mount = modalContent.querySelector('#modal-demo-mount');
      if (p.demoType && mount) {
        mount.className = 'demo-box';
        if (p.demoType === 'calculator') mountCalculatorDemo(mount);
        if (p.demoType === 'music') cleanupDemo = mountMusicDemo(mount);
        if (p.demoType === 'gallery') mountGalleryDemo(mount);
      }
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
    }

    function closeModal() {
      if (!modal) return;
      if (typeof cleanupDemo === 'function') { cleanupDemo(); cleanupDemo = null; }
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
    }

    document.getElementById('proj-inspect-btn')?.addEventListener('click', openModal);
    cardEl?.addEventListener('click', openModal);
    cardEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(); }
    });
    document.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal?.classList.contains('is-open')) closeModal();
    });

    renderProject(PROJECTS[0]);
  }

  /* ------------------------------------------------------------------------
     5. 3D ROTATING TOOLKIT CONSTELLATION SPHERE
     ------------------------------------------------------------------------ */
  function initToolkitConstellation() {
    const canvas = document.getElementById('constellation-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nodes = [
      { label: 'C', group: 'languages' },
      { label: 'C++', group: 'languages' },
      { label: 'Java', group: 'languages' },
      { label: 'Python', group: 'languages' },
      { label: 'HTML5', group: 'frontend' },
      { label: 'CSS3', group: 'frontend' },
      { label: 'JavaScript', group: 'frontend' },
      { label: 'DSA', group: 'core' },
      { label: 'OOP', group: 'core' },
      { label: '200+ LC', group: 'core' },
      { label: 'MongoDB', group: 'data' },
      { label: 'AI Data', group: 'data' },
      { label: 'MIS', group: 'data' },
      { label: 'NetDefense', group: 'security' },
      { label: 'EndpointSec', group: 'security' },
      { label: 'IoT', group: 'security' },
    ];

    const golden = Math.PI * (3 - Math.sqrt(5));
    nodes.forEach((n, i) => {
      const y = 1 - (i / (nodes.length - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      n.x = Math.cos(theta) * r;
      n.y = y;
      n.z = Math.sin(theta) * r;
    });

    let activeGroup = 'languages';
    let rotY = 0;
    let rotX = 0.25;

    document.querySelectorAll('.toolkit__row').forEach((row) => {
      const activate = () => {
        document.querySelectorAll('.toolkit__row').forEach((r) => r.classList.remove('is-active'));
        row.classList.add('is-active');
        activeGroup = row.dataset.group || 'languages';
      };
      row.addEventListener('click', activate);
      row.addEventListener('mouseenter', activate);
    });

    function resize() {
      canvas.width = canvas.offsetWidth || 480;
      canvas.height = canvas.offsetHeight || 420;
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!prefersReducedMotion) rotY += 0.0045;
      const radius = Math.min(w, h) * 0.34;
      const cx = w / 2;
      const cy = h / 2;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected = nodes.map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;
        const scale = 2.6 / (2.6 - z2);
        return {
          ...n,
          px: cx + x1 * radius * scale,
          py: cy + y2 * radius * scale,
          pz: z2,
          scale,
        };
      });

      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
          if (dist < 1.15) {
            const lit = a.group === activeGroup || b.group === activeGroup;
            ctx.strokeStyle = lit
              ? 'rgba(232, 222, 203, 0.36)'
              : 'rgba(255, 255, 255, 0.08)';
            ctx.lineWidth = lit ? 1.1 : 0.7;
            ctx.beginPath();
            ctx.moveTo(a.px, a.py);
            ctx.lineTo(b.px, b.py);
            ctx.stroke();
          }
        }
      }

      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.55);
      coreGrad.addColorStop(0, 'rgba(232, 222, 203, 0.16)');
      coreGrad.addColorStop(1, 'rgba(232, 222, 203, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.55, 0, Math.PI * 2);
      ctx.fill();

      projected.sort((a, b) => a.pz - b.pz);
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const isLit = p.group === activeGroup;
        const depthAlpha = Math.max(0.28, (p.pz + 1.2) / 2.2);

        ctx.fillStyle = isLit
          ? `rgba(232, 222, 203, ${Math.min(1, depthAlpha + 0.22)})`
          : `rgba(255, 255, 255, ${depthAlpha * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.px, p.py, isLit ? 4.4 * p.scale : 2.6 * p.scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = `${isLit ? '600' : '400'} ${Math.round(11 * p.scale)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = isLit
          ? `rgba(244, 242, 237, ${Math.min(1, depthAlpha + 0.25)})`
          : `rgba(162, 163, 170, ${depthAlpha * 0.75})`;
        ctx.fillText(p.label, p.px + 8, p.py + 4);
      }

      if (!prefersReducedMotion) requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
  }

  /* ------------------------------------------------------------------------
     6. THE JOURNEY: CONTINUOUS 3D PORTAL TUNNEL MILESTONES
     ------------------------------------------------------------------------ */
  const JOURNEY_STEPS = [
    {
      eyebrow: '004 // THE JOURNEY · 01',
      year: '2025',
      title: 'B.E., Computer Science & Engineering',
      org: 'SRM Easwari Engineering College, Chennai · 2025–2029 (Expected)',
      detail: 'Building skills in programming (C, Java, Python, C++), web technologies (HTML, CSS), data structures, databases, and networking.',
    },
    {
      eyebrow: '004 // THE JOURNEY · 02',
      year: '2026',
      title: 'Frontend Developer Intern — CodeAlpha (Virtual)',
      org: '20 Jun 2026 – 20 Jul 2026',
      detail: 'Built a calculator, a portfolio website, and an image gallery as internship tasks; worked on frontend development using HTML and CSS.',
    },
    {
      eyebrow: '004 // THE JOURNEY · 03',
      year: '2026',
      title: 'Web Development Intern — Thiranex (Virtual)',
      org: '5 Sep 2026 – 4 Oct 2026',
      detail: 'Designed and built a portfolio website based on the given specifications.',
    },
    {
      eyebrow: '004 // THE JOURNEY · 04',
      year: '2026',
      title: 'Fusion Edge’26 & Design Thinking Bootcamp',
      org: 'SRM Easwari Engineering College · 25 Sep 2026',
      detail: 'Participated in a 7-hour design challenge organized by Next-Gen Design Club & Dept. of Mechanical Engineering, plus Design Thinking Bootcamp by Startup Peravai.',
    },
  ];

  function initJourneyTunnel() {
    const eyebrowEl = document.getElementById('journey-eyebrow');
    const yearEl = document.getElementById('journey-year');
    const titleEl = document.getElementById('journey-title');
    const orgEl = document.getElementById('journey-org');
    const detailEl = document.getElementById('journey-detail');
    const tunnelEl = document.getElementById('journey-tunnel');
    const chips = document.querySelectorAll('.year-chip');

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const idx = Number(chip.dataset.step || 0);
        const item = JOURNEY_STEPS[idx];
        if (!item) return;

        chips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');

        if (eyebrowEl) eyebrowEl.textContent = item.eyebrow;
        if (yearEl) yearEl.textContent = item.year;
        if (titleEl) titleEl.textContent = item.title;
        if (orgEl) orgEl.textContent = item.org;
        if (detailEl) detailEl.textContent = item.detail;

        if (tunnelEl) {
          tunnelEl.classList.add('is-warping');
          setTimeout(() => tunnelEl.classList.remove('is-warping'), 900);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. EIGHT CERTIFICATIONS: 3D ARCHED ORBITAL CAROUSEL
     ------------------------------------------------------------------------ */
  const CERTIFICATIONS = [
    { num: '01', title: 'Data Structures & Algorithms', org: 'Simplilearn' },
    { num: '02', title: 'Python', org: 'Programming Certification' },
    { num: '03', title: 'Network Defense', org: 'Cisco Networking Academy' },
    { num: '04', title: 'Endpoint Security', org: 'Cisco Networking Academy' },
    { num: '05', title: 'Introduction to Internet of Things', org: 'NPTEL' },
    { num: '06', title: 'Management Information System', org: 'NPTEL' },
    { num: '07', title: 'AI Data Strategy', org: 'MongoDB University' },
    { num: '08', title: 'MongoDB Basics for Students', org: 'MongoDB University' },
  ];

  function initCertificationsCarousel() {
    const container = document.getElementById('certs-carousel');
    if (!container) return;

    let centerIdx = 0;

    container.innerHTML = CERTIFICATIONS.map(
      (c, i) => `
      <article class="cert-card" data-cert-idx="${i}">
        <span class="cert-card__num">${c.num}</span>
        <h3>${c.title}</h3>
        <p>${c.org}</p>
      </article>`
    ).join('');

    const cards = container.querySelectorAll('.cert-card');

    function layout() {
      const total = CERTIFICATIONS.length;
      const spreadX = window.innerWidth < 640 ? 150 : 210;

      cards.forEach((card, i) => {
        let offset = i - centerIdx;
        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;

        const absOff = Math.abs(offset);
        const visible = absOff <= 2;
        const tx = offset * spreadX;
        const tz = -absOff * 115;
        const ry = -offset * 18;
        const ty = absOff * 12;

        card.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${ry}deg)`;
        card.style.opacity = visible ? String(Math.max(0.35, 1 - absOff * 0.28)) : '0';
        card.style.pointerEvents = visible ? 'auto' : 'none';
        card.style.zIndex = String(10 - absOff);
        card.classList.toggle('is-center', offset === 0);
      });
    }

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        centerIdx = Number(card.dataset.certIdx || 0);
        layout();
      });
    });

    document.getElementById('cert-prev')?.addEventListener('click', () => {
      centerIdx = (centerIdx - 1 + CERTIFICATIONS.length) % CERTIFICATIONS.length;
      layout();
    });

    document.getElementById('cert-next')?.addEventListener('click', () => {
      centerIdx = (centerIdx + 1) % CERTIFICATIONS.length;
      layout();
    });

    layout();
    window.addEventListener('resize', layout);

    if (!prefersReducedMotion) {
      setInterval(() => {
        centerIdx = (centerIdx + 1) % CERTIFICATIONS.length;
        layout();
      }, 3600);
    }
  }

  /* ------------------------------------------------------------------------
     8. CONTACT FORM & PHONE COPY
     ------------------------------------------------------------------------ */
  function initContact() {
    const copyPhone = document.getElementById('copy-phone-btn');
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');

    copyPhone?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('+91 9566266017');
        if (status) status.textContent = 'Phone number +91 9566266017 copied to clipboard.';
      } catch {
        window.location.href = 'tel:+919566266017';
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#contact-name').value.trim();
      const email = form.querySelector('#contact-email').value.trim();
      const message = form.querySelector('#contact-message').value.trim();

      if (!name || !email || !message) {
        if (status) {
          status.textContent = 'Please complete all fields before sending.';
          status.classList.add('is-error');
        }
        return;
      }

      if (status) {
        status.classList.remove('is-error');
        status.textContent = 'Opening your email client to send message to Suchith...';
      }
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:suchith047kumar@gmail.com?subject=${subject}&body=${body}`;
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateMediaAndResume();
    initParallaxAndCursor();
    initUniverseStarfield();
    initParticleMorphWord();
    initNavAndScroll();
    initWorkStage();
    initToolkitConstellation();
    initJourneyTunnel();
    initCertificationsCarousel();
    initContact();
  });
})();
