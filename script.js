/* ==========================================================================
   SUCHITH KUMAR V S — RED NEON PORTFOLIO INTERACTIVE ENGINE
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
     1. ANIMATED RED & CRIMSON EMBER PARTICLES BACKGROUND
     ------------------------------------------------------------------------ */
  function initRedParticleCanvas() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let particles = [];
    const pointer = { x: -9999, y: -9999 };
    const count = prefersReducedMotion ? 36 : 95;

    function createParticle() {
      const tones = [
        'rgba(255, 30, 45, ',
        'rgba(220, 20, 60, ',
        'rgba(255, 95, 46, ',
      ];
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.4 + 0.7,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(Math.random() * 0.65 + 0.18),
        alpha: Math.random() * 0.6 + 0.25,
        tone: tones[Math.floor(Math.random() * tones.length)],
        glow: Math.random() > 0.65,
      };
    }

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      particles = Array.from({ length: count }, createParticle);
    }

    function render() {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 12000 && distSq > 1) {
          const force = (12000 - distSq) / 12000;
          p.x += (dx / Math.sqrt(distSq)) * force * 2.4;
          p.y += (dy / Math.sqrt(distSq)) * force * 2.4;
        }

        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.save();
        if (p.glow) {
          ctx.shadowBlur = 14;
          ctx.shadowColor = 'rgba(255, 30, 45, 0.85)';
        }
        ctx.fillStyle = `${p.tone}${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!prefersReducedMotion) requestAnimationFrame(render);
    }

    resize();
    render();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    });
  }

  /* ------------------------------------------------------------------------
     2. CURSOR GLOW, PORTRAIT PARALLAX & TYPING SUBTITLE
     ------------------------------------------------------------------------ */
  function initCursorAndTypedRole() {
    const glow = document.getElementById('cursor-glow');
    const stage = document.getElementById('portrait-stage');

    if (!prefersReducedMotion) {
      window.addEventListener('mousemove', (e) => {
        if (glow) {
          glow.style.transform = `translate3d(${e.clientX - 210}px, ${e.clientY - 210}px, 0)`;
        }
        if (stage) {
          const nx = (e.clientX / window.innerWidth - 0.5) * 14;
          const ny = (e.clientY / window.innerHeight - 0.5) * 10;
          stage.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
        }
      });
    }

    const roleEl = document.getElementById('typed-role');
    if (!roleEl || prefersReducedMotion) return;

    const roles = [
      'Software & Web Developer',
      'B.E. CSE Undergraduate',
      'Problem Solver · 200+ LeetCode',
      'Frontend & Systems Builder',
    ];
    let rIdx = 0;
    let cIdx = roles[0].length;
    let deleting = true;

    function tick() {
      const current = roles[rIdx];
      if (deleting) {
        cIdx--;
        roleEl.textContent = current.slice(0, cIdx);
        if (cIdx <= 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 38);
      } else {
        cIdx++;
        roleEl.textContent = current.slice(0, cIdx);
        if (cIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 65);
      }
    }

    setTimeout(tick, 1800);
  }

  /* ------------------------------------------------------------------------
     3. NAVIGATION, SCROLL PROGRESS, REVEAL & COUNTERS
     ------------------------------------------------------------------------ */
  function initNavigationAndScroll() {
    const navbar = document.getElementById('navbar');
    const progress = document.getElementById('scroll-progress');
    const menuToggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');

    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (navbar) navbar.classList.toggle('is-scrolled', scrollY > 30);
      if (progress) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, (scrollY / docH) * 100) : 0;
        progress.style.width = `${pct}%`;
      }
    });

    if (menuToggle && drawer) {
      menuToggle.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        menuToggle.classList.toggle('is-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        drawer.setAttribute('aria-hidden', String(!open));
      });
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          drawer.classList.remove('is-open');
          menuToggle.classList.remove('is-open');
          menuToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const secObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
        });
      },
      { rootMargin: '-42% 0px -48% 0px' }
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
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => revObs.observe(el));

    const cntObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.target || 0);
          const start = performance.now();
          function step(now) {
            const t = Math.min((now - start) / 1000, 1);
            el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
            if (t < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll('.counter').forEach((el) => cntObs.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE SKILLS FILTER
     ------------------------------------------------------------------------ */
  function initSkillsFilter() {
    const buttons = document.querySelectorAll('[data-skill-cat]');
    const cards = document.querySelectorAll('.skill-card');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.skillCat || 'all';
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        cards.forEach((card) => {
          const match = cat === 'all' || card.dataset.cat === cat;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. PROJECTS & INTERACTIVE IN-BROWSER DEMOS
     ------------------------------------------------------------------------ */
  const PROJECTS = [
    {
      key: 'hospital',
      cat: 'systems',
      eyebrow: '01 · HEALTHCARE SYSTEM',
      title: 'Smart Hospital Management System',
      desc: 'Unified healthcare platform managing patient records and doctor availability, online appointment booking, access to online lab reports, and online pharmacy medicine booking.',
      tags: ['Patient Records', 'Appointments', 'Lab Reports', 'Pharmacy'],
      highlights: [
        'Manages patient records and doctor availability in one unified system.',
        'Supports online appointment booking and digital access to lab reports.',
        'Includes integrated online pharmacy medicine booking.',
      ],
      demoType: null,
    },
    {
      key: 'calculator',
      cat: 'web',
      eyebrow: '02 · CODEALPHA INTERNSHIP',
      title: 'Calculator (JavaScript)',
      desc: 'Responsive JavaScript calculator engineered during the CodeAlpha virtual internship with instant arithmetic evaluation and tactile neon keys.',
      tags: ['JavaScript', 'HTML5', 'CSS3', 'Live Demo'],
      highlights: [
        'Developed as an official CodeAlpha Virtual Internship deliverable.',
        'Launch the working JavaScript calculator directly inside the Live Demo modal.',
      ],
      demoType: 'calculator',
    },
    {
      key: 'music',
      cat: 'web',
      eyebrow: '03 · WEB AUDIO MEDIA',
      title: 'Music Player (HTML)',
      desc: 'HTML-based music player interface featuring track switching, interactive progress scrubbing, and real-time audio synthesizer playback.',
      tags: ['HTML5', 'CSS3', 'Web Audio API', 'Live Demo'],
      highlights: [
        'Custom dark-theme media player interface built with HTML & CSS.',
        'Includes live working Web Audio playback controls in the Live Demo modal.',
      ],
      demoType: 'music',
    },
    {
      key: 'gallery',
      cat: 'web',
      eyebrow: '04 · CODEALPHA INTERNSHIP',
      title: 'Image Gallery (HTML)',
      desc: 'Responsive HTML & CSS grid image gallery built for the CodeAlpha internship with clean card framing and interactive preview captions.',
      tags: ['HTML5', 'CSS Grid', 'Interactive Preview', 'Live Demo'],
      highlights: [
        'Built as an official CodeAlpha Frontend Developer internship task.',
        'Test interactive gallery item selection inside the Live Demo modal.',
      ],
      demoType: 'gallery',
    },
    {
      key: 'portfolio',
      cat: 'web',
      eyebrow: '05 · THIRANEX & CODEALPHA',
      title: 'Developer Portfolio (HTML)',
      desc: 'Personal developer portfolio architectures engineered for CodeAlpha and Thiranex internships, now evolved into this red-neon interactive experience.',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI'],
      highlights: [
        'Built personal portfolio websites matching real specifications for CodeAlpha and Thiranex.',
        'Combines animated canvas particles, glassmorphism cards, and live project demos.',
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
      if (tokens[pos] === '-') { pos++; return -parseFactor(); }
      if (tokens[pos] === '(') { pos++; const v = parseExpr(); pos++; return v; }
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
      <span class="demo-box__label">LIVE JAVASCRIPT CALCULATOR DEMO</span>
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
      { title: 'Crimson Pulse', artist: 'HTML Audio Synth 01', freq: 220 },
      { title: 'Neon Horizon', artist: 'WebAudio Track 02', freq: 261.63 },
      { title: 'Night Compile', artist: 'WebAudio Track 03', freq: 329.63 },
    ];
    let idx = 0;
    let playing = false;
    let timer = null;
    let progress = 0;
    let audioCtx = null;
    let osc = null;

    container.innerHTML = `
      <span class="demo-box__label">LIVE HTML MUSIC PLAYER DEMO</span>
      <div class="demo-player">
        <div class="demo-player__header">
          <div>
            <strong id="mp-title">${tracks[0].title}</strong>
            <div style="font-size:0.78rem;color:var(--text-secondary);" id="mp-artist">${tracks[0].artist}</div>
          </div>
          <span style="font-family:var(--font-mono);font-size:0.7rem;color:#ff8570;" id="mp-status">PAUSED</span>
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
      { label: '01 · CRIMSON CORE', bg: 'linear-gradient(135deg, #ff1e2d, #19090d)' },
      { label: '02 · EMBER GRID', bg: 'linear-gradient(135deg, #240c12, #ff5f2e)' },
      { label: '03 · DARK NEBULA', bg: 'linear-gradient(135deg, #160a0d, #991224)' },
      { label: '04 · MONOLITH', bg: 'linear-gradient(135deg, #dc143c, #0a0608)' },
      { label: '05 · SOLAR FLARE', bg: 'linear-gradient(135deg, #ff7a3d, #1c0b0e)' },
      { label: '06 · NIGHT MODE', bg: 'linear-gradient(135deg, #4f101a, #090507)' },
    ];
    container.innerHTML = `
      <span class="demo-box__label">LIVE HTML IMAGE GALLERY DEMO</span>
      <div class="demo-gallery">
        ${items.map((it) => `<button type="button" class="demo-gallery__item" style="background:${it.bg}" data-label="${it.label}"><span>${it.label}</span></button>`).join('')}
      </div>
      <p id="gallery-caption" style="margin-top:0.75rem;font-family:var(--font-mono);font-size:0.74rem;color:var(--text-secondary);">Click any tile to inspect preview caption.</p>
    `;
    const cap = container.querySelector('#gallery-caption');
    container.querySelectorAll('.demo-gallery__item').forEach((btn) => {
      btn.addEventListener('click', () => { cap.textContent = `Selected Preview: ${btn.dataset.label}`; });
    });
  }

  function initProjects() {
    const grid = document.getElementById('projects-grid');
    const filterButtons = document.querySelectorAll('[data-proj-cat]');
    const modal = document.getElementById('project-modal');
    const modalContent = document.getElementById('modal-content');
    let cleanupDemo = null;

    if (!grid) return;

    grid.innerHTML = PROJECTS.map(
      (p) => `
      <article class="project-card glass-card reveal is-visible" data-cat="${p.cat}">
        <div class="project-card__top">
          <span>${p.eyebrow}</span>
          <span>${p.demoType ? 'INTERACTIVE DEMO' : 'PROJECT'}</span>
        </div>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <div class="project-tags">
          ${p.tags.map((t) => `<span>${t}</span>`).join('')}
        </div>
        <div class="project-card__actions">
          <button type="button" class="btn btn--neon btn--xs" data-open-project="${p.key}">
            ${p.demoType ? 'Launch Live Demo' : 'View Overview'} &nearr;
          </button>
          <a
            href="https://github.com/SuchithKumar2007"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn--ghost btn--xs"
          >
            GitHub &nearr;
          </a>
        </div>
      </article>`
    ).join('');

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.projCat || 'all';
        filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
        grid.querySelectorAll('.project-card').forEach((card) => {
          const match = cat === 'all' || card.dataset.cat === cat;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });

    function openProjectModal(key) {
      const p = PROJECTS.find((item) => item.key === key);
      if (!p || !modal || !modalContent) return;

      modalContent.innerHTML = `
        <p class="modal__eyebrow">${p.eyebrow}</p>
        <h3 class="modal__title" id="modal-title">${p.title}</h3>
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

    function closeProjectModal() {
      if (!modal) return;
      if (typeof cleanupDemo === 'function') { cleanupDemo(); cleanupDemo = null; }
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
    }

    grid.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.openProject));
    });

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeProjectModal);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal?.classList.contains('is-open')) closeProjectModal();
    });
  }

  /* ------------------------------------------------------------------------
     6. CERTIFICATIONS GRID (ALL 8 RESUME / LINKEDIN CREDENTIALS)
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

  function initCertifications() {
    const grid = document.getElementById('certs-grid');
    if (!grid) return;

    grid.innerHTML = CERTIFICATIONS.map(
      (c) => `
      <article class="cert-card glass-card reveal is-visible">
        <span class="cert-card__num">CERT // ${c.num}</span>
        <h3>${c.title}</h3>
        <p>${c.org}</p>
      </article>`
    ).join('');
  }

  /* ------------------------------------------------------------------------
     7. CONTACT FORM & PHONE COPY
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
    initRedParticleCanvas();
    initCursorAndTypedRole();
    initNavigationAndScroll();
    initSkillsFilter();
    initProjects();
    initCertifications();
    initContact();
  });
})();
