/* ==========================================================================
   SUCHITH KUMAR V S — PORTFOLIO INTERACTIONS & ANIMATIONS
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     0. UNIFIED PORTRAIT & RESUME HYDRATION (WORKS BOTH LOCALLY & ON VERCEL)
     ------------------------------------------------------------------------ */
  function hydrateMediaBundle() {
    const media = window.__PORTFOLIO_MEDIA__;
    const portraitSrc = (media && media.portraitDataUri) || 'assets/portrait.jpg';

    document.querySelectorAll('[data-portrait-src]').forEach((img) => {
      img.src = portraitSrc;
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
     1. FLOATING EMERALD GREEN & CRIMSON RED PARTICLE CANVAS
     ------------------------------------------------------------------------ */
  function initEmberCanvas() {
    const canvas = document.getElementById('ember-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    const particleCount = prefersReducedMotion ? 18 : 68;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createParticle(randomY = false) {
      const palettePick = Math.random();
      let color = '255, 32, 48'; // Crimson Red
      if (palettePick > 0.5) {
        color = '0, 230, 118'; // Emerald Green
      } else if (palettePick > 0.35) {
        color = '255, 92, 48'; // Ember Accent
      }

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + Math.random() * 60,
        radius: Math.random() * 2.4 + 0.8,
        speedY: Math.random() * 0.65 + 0.25,
        swayAmp: Math.random() * 0.55 + 0.15,
        swayFreq: Math.random() * 0.018 + 0.006,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.58 + 0.25,
        color,
      };
    }

    function initParticles() {
      particles = Array.from({ length: particleCount }, () => createParticle(true));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.speedY;
        p.phase += p.swayFreq;
        p.x += Math.sin(p.phase) * p.swayAmp;

        if (p.y < -20) {
          particles[i] = createParticle(false);
          continue;
        }

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4.2);
        grad.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
        grad.addColorStop(0.45, `rgba(${p.color}, ${p.alpha * 0.35})`);
        grad.addColorStop(1, `rgba(${p.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(235, 255, 245, ${p.alpha * 0.82})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        requestAnimationFrame(draw);
      }
    }

    resize();
    initParticles();
    draw();
    window.addEventListener('resize', () => {
      resize();
      initParticles();
    });
  }

  /* ------------------------------------------------------------------------
     2. INTRO PRELOADER CURTAIN
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.getElementById('preloader');
    const percentEl = document.getElementById('preloader-percent');
    const barEl = document.getElementById('preloader-bar');
    const skipBtn = document.getElementById('skip-preloader');

    if (!preloader) return;

    if (prefersReducedMotion) {
      preloader.classList.add('is-done');
      return;
    }

    document.body.classList.add('is-locked');
    let progress = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      if (percentEl) percentEl.textContent = '100';
      if (barEl) barEl.style.width = '100%';
      setTimeout(() => {
        preloader.classList.add('is-done');
        document.body.classList.remove('is-locked');
      }, 220);
    };

    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 14) + 8;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        finish();
      }
      const padded = String(progress).padStart(2, '0');
      if (percentEl) percentEl.textContent = padded;
      if (barEl) barEl.style.width = `${progress}%`;
    }, 85);

    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        clearInterval(interval);
        finish();
      });
    }
  }

  /* ------------------------------------------------------------------------
     2B. HERO NAME TYPOGRAPHY STYLE SWITCHER
     ------------------------------------------------------------------------ */
  function initFontSwitcher() {
    const titleEl = document.getElementById('hero-title');
    const chips = document.querySelectorAll('.font-chip');
    if (!titleEl || !chips.length) return;

    const styles = ['cyber', 'royal', 'kinetic', 'terminal'];

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const chosen = chip.dataset.fontStyle;
        if (!chosen) return;
        chips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        styles.forEach((s) => titleEl.classList.remove(`font-style--${s}`));
        titleEl.classList.add(`font-style--${chosen}`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. NAVBAR SCROLL STATE, ACTIVE LINKS & MOBILE MENU
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const navbar = document.getElementById('navbar');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');

    window.addEventListener('scroll', () => {
      if (navbar) {
        navbar.classList.toggle('is-scrolled', window.scrollY > 30);
      }
    });

    if (menuToggle && mobileDrawer) {
      menuToggle.addEventListener('click', () => {
        const isOpen = mobileDrawer.classList.toggle('is-open');
        menuToggle.classList.toggle('is-open', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
      });

      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileDrawer.classList.remove('is-open');
          menuToggle.classList.remove('is-open');
          menuToggle.setAttribute('aria-expanded', 'false');
          mobileDrawer.setAttribute('aria-hidden', 'true');
        });
      });
    }

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. SCROLL REVEAL, COUNTERS & SKILL BAR ANIMATIONS
     ------------------------------------------------------------------------ */
  function initScrollAnimations() {
    const reveals = document.querySelectorAll('.reveal');
    const counters = document.querySelectorAll('.counter');
    const skillFills = document.querySelectorAll('.skill-bar__fill');

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.target || 0);
          const duration = 1100;
          const start = performance.now();

          function step(now) {
            const elapsed = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            el.textContent = String(Math.round(target * eased));
            if (elapsed < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = String(target);
            }
          }

          requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => counterObserver.observe(el));

    const skillObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const fill = entry.target;
          fill.style.width = `${fill.dataset.width || 0}%`;
          obs.unobserve(fill);
        });
      },
      { threshold: 0.35 }
    );
    skillFills.forEach((el) => skillObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. PARALLAX PORTRAIT & 3D CARD TILT
     ------------------------------------------------------------------------ */
  function initTiltEffects() {
    if (prefersReducedMotion) return;

    const portraitFrame = document.getElementById('hero-portrait-frame');
    if (portraitFrame) {
      window.addEventListener('mousemove', (e) => {
        const xRatio = (e.clientX / window.innerWidth - 0.5) * 10;
        const yRatio = (e.clientY / window.innerHeight - 0.5) * -10;
        portraitFrame.style.transform = `perspective(900px) rotateY(${xRatio * 0.55}deg) rotateX(${yRatio * 0.55}deg)`;
      });
    }

    document.querySelectorAll('.project-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. PROJECT FILTERING & INTERACTIVE PREVIEW MODAL
     ------------------------------------------------------------------------ */
  const PROJECT_DATA = {
    hospital: {
      eyebrow: 'FEATURED SYSTEM ARCHITECTURE',
      title: 'Smart Hospital Management System',
      desc: 'An integrated healthcare management solution unifying patient records, doctor schedules, appointment booking, diagnostics, and pharmacy workflows.',
      highlights: [
        'Manages patient records and real-time doctor availability in a single centralized system.',
        'Supports online appointment booking and direct patient access to online lab reports.',
        'Includes online pharmacy medicine booking for end-to-end care coordination.',
      ],
      demoType: null,
    },
    calculator: {
      eyebrow: 'CODEALPHA INTERNSHIP · LIVE INTERACTIVE DEMO',
      title: 'Calculator (JavaScript)',
      desc: 'A responsive JavaScript calculator built during the CodeAlpha frontend internship, featuring clean expression evaluation and tactile dark controls.',
      highlights: [
        'Built as an official CodeAlpha Virtual Internship deliverable using HTML, CSS, and JavaScript.',
        'Supports chained arithmetic operations, decimal precision, clear/backspace, and instant evaluation.',
      ],
      demoType: 'calculator',
    },
    music: {
      eyebrow: 'MEDIA INTERFACE · LIVE INTERACTIVE DEMO',
      title: 'Music Player (HTML)',
      desc: 'An HTML-based music player interface featuring custom track switching, timeline scrubbing, and a dark audio console.',
      highlights: [
        'Built with semantic HTML5 and styled CSS controls for seamless playback ergonomics.',
        'Try the live Web Audio synthesizer preview below to test track switching and playback.',
      ],
      demoType: 'music',
    },
    gallery: {
      eyebrow: 'CODEALPHA INTERNSHIP · LIVE INTERACTIVE DEMO',
      title: 'Image Gallery (HTML)',
      desc: 'A responsive HTML & CSS visual gallery crafted during the CodeAlpha internship with clean grid alignment and interactive preview.',
      highlights: [
        'Delivered as part of the CodeAlpha Frontend Developer internship curriculum.',
        'Click any visual tile below to inspect its preview card.',
      ],
      demoType: 'gallery',
    },
    portfolio: {
      eyebrow: 'CODEALPHA & THIRANEX · WEB DESIGN',
      title: 'Personal Portfolio (HTML)',
      desc: 'Designed and built personal portfolio websites across both the CodeAlpha and Thiranex virtual internships, culminating in this Black, Green & Red cyber edition.',
      highlights: [
        'CodeAlpha (Jun–Jul 2026): Built portfolio website alongside calculator and image gallery tasks.',
        'Thiranex (Sep–Oct 2026): Designed and engineered a portfolio site to strict specifications.',
      ],
      demoType: null,
    },
    dsa: {
      eyebrow: 'COMPETITIVE CODING · PROBLEM SOLVING',
      title: 'DSA & CodeVita Problem Vault',
      desc: 'Consistent algorithmic problem solving across data structures, recursion, dynamic programming, graphs, and competitive contests.',
      highlights: [
        'Solved 200+ coding problems on LeetCode using C++, Java, and Python.',
        'Participated in TCS CodeVita Season 13.',
        'Certified in Data Structures & Algorithms (Simplilearn) and Python.',
      ],
      demoType: null,
    },
  };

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

    const result = parseExpr();
    if (!Number.isFinite(result)) throw new Error('Overflow');
    return Math.round(result * 1e8) / 1e8;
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
    let current = '';

    container.querySelectorAll('.demo-calc__btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        if (key === 'C') {
          current = '';
          display.textContent = '0';
          return;
        }
        if (key === 'DEL') {
          current = current.slice(0, -1);
          display.textContent = current || '0';
          return;
        }
        if (key === '=') {
          try {
            const result = evaluateMathExpression(current || '0');
            current = String(result);
            display.textContent = current;
          } catch {
            current = '';
            display.textContent = 'Error';
          }
          return;
        }
        current += key;
        display.textContent = current;
      });
    });
  }

  function mountMusicDemo(container) {
    const tracks = [
      { title: 'Emerald Matrix', artist: 'HTML Audio Synth', freq: 220 },
      { title: 'Crimson Compile', artist: 'WebAudio Track 02', freq: 261.63 },
      { title: 'CodeVita Drive', artist: 'WebAudio Track 03', freq: 329.63 },
    ];
    let idx = 0;
    let isPlaying = false;
    let timer = null;
    let progress = 0;
    let audioCtx = null;
    let osc = null;

    container.innerHTML = `
      <span class="demo-box__label">INTERACTIVE HTML MUSIC PLAYER PREVIEW</span>
      <div class="demo-player">
        <div class="demo-player__header">
          <div>
            <strong id="mp-title">${tracks[0].title}</strong>
            <div style="font-size:0.78rem;color:var(--text-secondary);" id="mp-artist">${tracks[0].artist}</div>
          </div>
          <span class="date-pill date-pill--green" id="mp-status">PAUSED</span>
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
      if (osc) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore
        }
        osc = null;
      }
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      isPlaying = false;
      playBtn.innerHTML = '&#9654; PLAY';
      statusEl.textContent = 'PAUSED';
    }

    function startSound() {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx && AudioContextClass) audioCtx = new AudioContextClass();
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
      } catch {
        // Fallback visual playback
      }

      isPlaying = true;
      playBtn.innerHTML = '&#10074;&#10074; PAUSE';
      statusEl.textContent = 'PLAYING';
      timer = setInterval(() => {
        progress = (progress + 2) % 101;
        progressEl.value = String(progress);
      }, 200);
    }

    function loadTrack(newIdx) {
      const wasPlaying = isPlaying;
      stopSound();
      idx = (newIdx + tracks.length) % tracks.length;
      progress = 0;
      progressEl.value = '0';
      titleEl.textContent = tracks[idx].title;
      artistEl.textContent = tracks[idx].artist;
      if (wasPlaying) startSound();
    }

    playBtn.addEventListener('click', () => (isPlaying ? stopSound() : startSound()));
    container.querySelector('#mp-prev').addEventListener('click', () => loadTrack(idx - 1));
    container.querySelector('#mp-next').addEventListener('click', () => loadTrack(idx + 1));
    progressEl.addEventListener('input', (e) => {
      progress = Number(e.target.value);
    });

    return stopSound;
  }

  function mountGalleryDemo(container) {
    const items = [
      { label: '01 · CRIMSON HORIZON', bg: 'linear-gradient(135deg, #ff1e2d, #2b060d)' },
      { label: '02 · EMERALD CORE', bg: 'linear-gradient(135deg, #00e676, #062b19)' },
      { label: '03 · CYBER GRID', bg: 'linear-gradient(135deg, #ff5722, #250806)' },
      { label: '04 · OBSIDIAN GLASS', bg: 'linear-gradient(135deg, #161622, #00e676)' },
      { label: '05 · MATRIX NODE', bg: 'linear-gradient(135deg, #00c853, #0f0e14)' },
      { label: '06 · DUAL PULSE', bg: 'linear-gradient(135deg, #00e676, #c90d1b)' },
    ];

    container.innerHTML = `
      <span class="demo-box__label">INTERACTIVE HTML IMAGE GALLERY</span>
      <div class="demo-gallery">
        ${items
          .map(
            (item) => `
          <button type="button" class="demo-gallery__item" style="background:${item.bg}" data-label="${item.label}">
            <span>${item.label}</span>
          </button>`
          )
          .join('')}
      </div>
      <p id="gallery-caption" style="margin-top:0.75rem;font-family:var(--font-mono);font-size:0.75rem;color:var(--text-secondary);">
        Select any tile to inspect lightbox caption.
      </p>
    `;

    const caption = container.querySelector('#gallery-caption');
    container.querySelectorAll('.demo-gallery__item').forEach((tile) => {
      tile.addEventListener('click', () => {
        caption.textContent = `Selected Preview: ${tile.dataset.label}`;
      });
    });
  }

  function initProjects() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('.project-card');
    const modal = document.getElementById('project-modal');
    const modalContent = document.getElementById('modal-content');
    let cleanupDemo = null;

    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        filterTabs.forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        const filter = tab.dataset.filter;

        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-filtered-out', !match);
        });
      });
    });

    function closeModal() {
      if (!modal) return;
      if (typeof cleanupDemo === 'function') {
        cleanupDemo();
        cleanupDemo = null;
      }
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
    }

    function openProjectModal(key) {
      const data = PROJECT_DATA[key];
      if (!data || !modal || !modalContent) return;

      modalContent.innerHTML = `
        <p class="modal__eyebrow">${data.eyebrow}</p>
        <h3 class="modal__title" id="modal-title">${data.title}</h3>
        <p class="modal__desc">${data.desc}</p>
        <ul class="modal__list">
          ${data.highlights.map((item) => `<li>${item}</li>`).join('')}
        </ul>
        <div id="modal-demo-mount"></div>
      `;

      const demoMount = modalContent.querySelector('#modal-demo-mount');
      if (data.demoType && demoMount) {
        demoMount.className = 'demo-box';
        if (data.demoType === 'calculator') mountCalculatorDemo(demoMount);
        if (data.demoType === 'music') cleanupDemo = mountMusicDemo(demoMount);
        if (data.demoType === 'gallery') mountGalleryDemo(demoMount);
      }

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
    }

    cards.forEach((card) => {
      card.addEventListener('click', () => openProjectModal(card.dataset.project));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProjectModal(card.dataset.project);
        }
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeModal);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. EXPERIENCE TABS & ACCORDION
     ------------------------------------------------------------------------ */
  function initExperience() {
    const expTabs = document.querySelectorAll('.exp-tab');
    const internshipsPanel = document.getElementById('tab-internships');
    const certsPanel = document.getElementById('tab-certifications');

    expTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        expTabs.forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        const target = tab.dataset.tab;
        if (internshipsPanel) internshipsPanel.classList.toggle('is-hidden', target !== 'internships');
        if (certsPanel) certsPanel.classList.toggle('is-hidden', target !== 'certifications');
      });
    });

    document.querySelectorAll('.accordion-item').forEach((item) => {
      const trigger = item.querySelector('.accordion-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. CONTACT FORM & COPY EMAIL
     ------------------------------------------------------------------------ */
  function initContact() {
    const copyBtn = document.getElementById('copy-email-btn');
    const copyHint = document.getElementById('copy-hint');
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const email = copyBtn.dataset.email || 'suchith047kumar@gmail.com';
        try {
          await navigator.clipboard.writeText(email);
          if (copyHint) copyHint.textContent = 'COPIED!';
          setTimeout(() => {
            if (copyHint) copyHint.textContent = 'COPY';
          }, 1800);
        } catch {
          if (copyHint) copyHint.textContent = email;
        }
      });
    }

    if (form && status) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = form.querySelector('#contact-name').value.trim();
        const email = form.querySelector('#contact-email').value.trim();
        const message = form.querySelector('#contact-message').value.trim();

        if (!name || !email || !message) {
          status.textContent = 'Please complete all fields before sending.';
          status.classList.add('is-error');
          return;
        }

        status.classList.remove('is-error');
        const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        window.location.href = `mailto:suchith047kumar@gmail.com?subject=${subject}&body=${body}`;
        status.textContent = 'Opening your email client to send message to Suchith...';
        form.reset();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateMediaBundle();
    initEmberCanvas();
    initPreloader();
    initFontSwitcher();
    initNavigation();
    initScrollAnimations();
    initTiltEffects();
    initProjects();
    initExperience();
    initContact();
  });
})();
