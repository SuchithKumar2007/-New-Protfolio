(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const MEDIA = window.__PORTFOLIO_MEDIA__ || {};
const mediaSrc = (p) => {
  const clean = p.replace(/^assets\//, '');
  return MEDIA[p] || MEDIA[clean] || (clean === 'portrait.jpg' && MEDIA.portraitDataUri) || clean;
};

document.querySelectorAll('img[src^="assets/"]').forEach((img) => {
  const k = img.getAttribute('src');
  const resolved = mediaSrc(k);
  if (resolved !== k) img.src = resolved;
});
document.querySelectorAll('a[href^="assets/"]').forEach((a) => {
  const k = a.getAttribute('href');
  const resolved = mediaSrc(k);
  if (resolved !== k) a.href = resolved;
});

const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const stageEl = $('#stage');
const canvas = $('#gl');
const comicEl = $('#comic');
const panels = $$('.comic-panel');
const goldMelt = $('#gold-melt');
const monitorEl = $('#monitor');
const monitorFrame = $('.monitor-frame');
const sfxEl = $('#sfx');
const walkStage = $('#walk-stage');
const thunderCanvas = $('#thunder-canvas');
const metalOverlay = $('#metal-overlay');
const metalDock = $('#metal-dock');
const skipBtn = $('#skip');
const replayBtn = $('#replay');
const pageEl = $('#page');

/* --------------------------------------------------------------------------
   1. Procedural Brushed-Metal & Corridor Wall Textures
   -------------------------------------------------------------------------- */
function createBrushedMetalTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#8d8d96');
  g.addColorStop(0.22, '#d5d5de');
  g.addColorStop(0.38, '#ffffff');
  g.addColorStop(0.54, '#a6a6b0');
  g.addColorStop(0.78, '#d9d9e2');
  g.addColorStop(1, '#707079');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    const y = Math.random() * size;
    const a = 0.04 + Math.random() * 0.08;
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.lineWidth = 0.6 + Math.random() * 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + (Math.random() - 0.5) * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  else tex.encoding = THREE.sRGBEncoding;
  return tex;
}

/* --------------------------------------------------------------------------
   2. Clean Geometric Block Letter Shapes (SUCHITH & PORTFOLIO)
      Each letter is defined in [0..w] x [0..1] normalized coordinates.
   -------------------------------------------------------------------------- */
function rectPath(x, y, w, h) {
  const p = new THREE.Path();
  p.moveTo(x, y);
  p.lineTo(x + w, y);
  p.lineTo(x + w, y + h);
  p.lineTo(x, y + h);
  p.closePath();
  return p;
}

function getLetterSpec(ch) {
  const t = 0.21; // stroke thickness
  const h = 1.0;
  switch (ch) {
    case 'S': {
      const w = 0.68;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, 0.58); s.lineTo(t, 0.58);
      s.lineTo(t, 0.79); s.lineTo(w, 0.79); s.lineTo(w, h); s.lineTo(0, h);
      s.lineTo(0, 0.42); s.lineTo(w - t, 0.42); s.lineTo(w - t, t); s.lineTo(0, t);
      s.closePath();
      return { w, shapes: [s] };
    }
    case 'U': {
      const w = 0.68;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(w - t, h);
      s.lineTo(w - t, t); s.lineTo(t, t); s.lineTo(t, h); s.lineTo(0, h);
      s.closePath();
      return { w, shapes: [s] };
    }
    case 'C': {
      const w = 0.66;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, t); s.lineTo(t, t);
      s.lineTo(t, h - t); s.lineTo(w, h - t); s.lineTo(w, h); s.lineTo(0, h);
      s.closePath();
      return { w, shapes: [s] };
    }
    case 'H': {
      const w = 0.70;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(t, 0); s.lineTo(t, 0.4); s.lineTo(w - t, 0.4);
      s.lineTo(w - t, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(w - t, h);
      s.lineTo(w - t, 0.6); s.lineTo(t, 0.6); s.lineTo(t, h); s.lineTo(0, h);
      s.closePath();
      return { w, shapes: [s] };
    }
    case 'I': {
      const w = 0.28;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h);
      s.closePath();
      return { w, shapes: [s] };
    }
    case 'T': {
      const w = 0.68;
      const mid = (w - t) / 2;
      const s = new THREE.Shape();
      s.moveTo(mid, 0); s.lineTo(mid + t, 0); s.lineTo(mid + t, h - t);
      s.lineTo(w, h - t); s.lineTo(w, h); s.lineTo(0, h); s.lineTo(0, h - t);
      s.lineTo(mid, h - t); s.closePath();
      return { w, shapes: [s] };
    }
    case 'P': {
      const w = 0.66;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(t, 0); s.lineTo(t, 0.44); s.lineTo(w, 0.44);
      s.lineTo(w, h); s.lineTo(0, h); s.closePath();
      s.holes.push(rectPath(t, 0.62, w - 2 * t, h - t - 0.62));
      return { w, shapes: [s] };
    }
    case 'O': {
      const w = 0.68;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
      s.holes.push(rectPath(t, t, w - 2 * t, h - 2 * t));
      return { w, shapes: [s] };
    }
    case 'R': {
      const w = 0.68;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(t, 0); s.lineTo(t, 0.44); s.lineTo(w * 0.48, 0.44);
      s.lineTo(w - t, 0); s.lineTo(w, 0); s.lineTo(w * 0.68, 0.46);
      s.lineTo(w, 0.46); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
      s.holes.push(rectPath(t, 0.62, w - 2 * t, h - t - 0.62));
      return { w, shapes: [s] };
    }
    case 'F': {
      const w = 0.62;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(t, 0); s.lineTo(t, 0.42); s.lineTo(w * 0.86, 0.42);
      s.lineTo(w * 0.86, 0.6); s.lineTo(t, 0.6); s.lineTo(t, h - t);
      s.lineTo(w, h - t); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
      return { w, shapes: [s] };
    }
    case 'L': {
      const w = 0.60;
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, t); s.lineTo(t, t);
      s.lineTo(t, h); s.lineTo(0, h); s.closePath();
      return { w, shapes: [s] };
    }
    default:
      return { w: 0.4, shapes: [] };
  }
}

/* --------------------------------------------------------------------------
   3. Three.js Scene (Corridor + Hollow SUCHITH Plate + Solid PORTFOLIO)
   -------------------------------------------------------------------------- */
function buildThreeScene() {
  if (!window.THREE || !canvas) {
    return { renderAt() {} };
  }
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  const bgBlack = new THREE.Color(0x070203);
  const bgCrimson = new THREE.Color(0xd4121a);
  scene.background = bgBlack.clone();
  scene.fog = new THREE.FogExp2(0x070203, 0.015);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 220);

  // Lights (balanced for crisp brushed metal & high legibility, zero white blowout)
  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.05);
  keyLight.position.set(8, 10, 26);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffb4a2, 0.45);
  rimLight.position.set(-12, -6, 18);
  scene.add(rimLight);

  const sweepLight = new THREE.PointLight(0xffffff, 12, 48, 1.8);
  sweepLight.position.set(-18, 3, 18);
  scene.add(sweepLight);

  const corridorGold = new THREE.PointLight(0xffd36b, 65, 55, 1.3);
  corridorGold.position.set(0, 0, -28);
  scene.add(corridorGold);

  const metalTex = createBrushedMetalTexture();
  const frontMetalMat = new THREE.MeshStandardMaterial({
    color: 0xb0b4be,
    map: metalTex,
    metalness: 0.48,
    roughness: 0.46,
  });
  const sideDarkMat = new THREE.MeshStandardMaterial({
    color: 0x160306,
    metalness: 0.12,
    roughness: 0.88,
  });
  const metalMats = [frontMetalMat, sideDarkMat];

  // Crisp high-contrast materials for PORTFOLIO letters so every letter reads clearly
  const portFrontMat = new THREE.MeshStandardMaterial({
    color: 0xf4f5f8,
    metalness: 0.15,
    roughness: 0.55,
  });
  const portSideMat = new THREE.MeshStandardMaterial({
    color: 0x1a0305,
    metalness: 0.1,
    roughness: 0.9,
  });
  const portMats = [portFrontMat, portSideMat];
  const portShadowMat = new THREE.MeshBasicMaterial({ color: 0x260205 });

  // --- Corridor Group (runs along Z from -36 to -2, strictly behind the z=0 title plate) ---
  const corridorGroup = new THREE.Group();
  scene.add(corridorGroup);

  const floorGeo = new THREE.PlaneGeometry(18, 36);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0b0507,
    metalness: 0.9,
    roughness: 0.12,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -3.2, -20);
  corridorGroup.add(floor);

  // Far golden wall at end of corridor
  const farWall = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 9),
    new THREE.MeshBasicMaterial({ color: 0xffd36b })
  );
  farWall.position.set(0, 0, -36);
  corridorGroup.add(farWall);

  // Load corridor picture panels (including Suchith's comic & real portraits)
  const texLoader = new THREE.TextureLoader();
  const wallImgs = [
    mediaSrc('comic/comic-me.jpg'),
    mediaSrc('comic/comic-eyes.jpg'),
    mediaSrc('comic/comic-hands.jpg'),
    mediaSrc('comic/comic-coffee.jpg'),
    mediaSrc('comic/comic-cables.jpg'),
    mediaSrc('portrait.jpg'),
  ];
  const wallMats = [];
  wallImgs.forEach((src, i) => {
    const tex = texLoader.load(src);
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(0x551208),
      emissiveMap: tex,
      emissiveIntensity: 0.65,
      roughness: 0.4,
      metalness: 0.15,
    });
    wallMats.push(mat);
    const side = i % 2 === 0 ? -1 : 1;
    const zPos = -4 - Math.floor(i / 2) * 10;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.2), mat);
    panel.position.set(side * 4.4, 0, zPos);
    panel.rotation.y = side * -Math.PI / 2;
    corridorGroup.add(panel);
  });

  // Metallic arched corridor ribs along Z (strictly behind z=-3 so they never overlap the title)
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x26080c,
    metalness: 0.78,
    roughness: 0.28,
  });
  for (let z = -30; z <= -4; z += 4) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.14, 8, 28, Math.PI), ribMat);
    rib.position.set(0, -1.6, z);
    corridorGroup.add(rib);
  }

  // Floating golden embers inside the 3D corridor
  const emberCount = 220;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 12;
    emberPos[i * 3 + 1] = (Math.random() - 0.5) * 7;
    emberPos[i * 3 + 2] = -34 + Math.random() * 44;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    color: 0xffd36b,
    size: 0.16,
    transparent: true,
    opacity: 0.85,
  });
  const embers = new THREE.Points(emberGeo, emberMat);
  corridorGroup.add(embers);

  // --- Title Group: Brushed-Metal SUCHITH Cutout Plate + Solid PORTFOLIO ---
  const titleGroup = new THREE.Group();
  scene.add(titleGroup);

  const scale = 3.3;
  const gap = 0.14;
  const nameStr = 'SUCHITH';
  const specs = nameStr.split('').map(getLetterSpec);
  const totalNameW = specs.reduce((acc, s) => acc + s.w, 0) + gap * (specs.length - 1);

  const padX = 0.55;
  const padY = 0.42;
  const plateW = (totalNameW + padX * 2) * scale;
  const plateH = (1.0 + padY * 2) * scale;

  const plateShape = new THREE.Shape();
  plateShape.moveTo(-plateW / 2, -plateH / 2);
  plateShape.lineTo(plateW / 2, -plateH / 2);
  plateShape.lineTo(plateW / 2, plateH / 2);
  plateShape.lineTo(-plateW / 2, plateH / 2);
  plateShape.closePath();

  // Cut letter holes through the brushed-metal plate
  let curX = -totalNameW / 2;
  specs.forEach((sp) => {
    sp.shapes.forEach((sh) => {
      const hole = new THREE.Path();
      const pts = sh.getPoints();
      pts.forEach((pt, idx) => {
        const vx = (curX + pt.x) * scale;
        const vy = (pt.y - 0.5) * scale;
        if (idx === 0) hole.moveTo(vx, vy);
        else hole.lineTo(vx, vy);
      });
      hole.closePath();
      plateShape.holes.push(hole);
    });
    curX += sp.w + gap;
  });

  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.55,
    bevelEnabled: false,
  });
  plateGeo.translate(0, 0, -0.275);
  const plateMesh = new THREE.Mesh(plateGeo, metalMats);
  plateMesh.position.set(-6.0, 0, 0);
  titleGroup.add(plateMesh);

  // Solid crisp PORTFOLIO beside the plate (generous spacing + dark drop shadow + dark 3D sides)
  const portGroup = new THREE.Group();
  const portStr = 'PORTFOLIO';
  const portScale = 1.8;
  const portGap = 0.34;
  let px = 0;
  portStr.split('').forEach((ch) => {
    const sp = getLetterSpec(ch);
    sp.shapes.forEach((sh) => {
      const g = new THREE.ExtrudeGeometry(sh, {
        depth: 0.55,
        bevelEnabled: false,
      });
      g.scale(portScale, portScale, 1);
      g.translate(px * portScale, -0.5 * portScale, -0.275);
      const m = new THREE.Mesh(g, portMats);
      portGroup.add(m);

      // Subtle dark backing shadow behind each letter for razor-sharp separation on crimson
      const sg = new THREE.ShapeGeometry(sh);
      sg.scale(portScale, portScale, 1);
      sg.translate(px * portScale + 0.14, -0.5 * portScale - 0.14, -0.35);
      portGroup.add(new THREE.Mesh(sg, portShadowMat));
    });
    px += sp.w + portGap;
  });
  portGroup.position.set(plateW / 2 - 6.0 + 1.8, 0, 0);
  titleGroup.add(portGroup);

  // Smooth single cubic-spline camera path:
  // Starts inside corridor looking forward, then pulls back & centers squarely on SUCHITH + PORTFOLIO
  const camCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.4, -22),
    new THREE.Vector3(0, -0.2, -10),
    new THREE.Vector3(0, 0.2, 4),
    new THREE.Vector3(1.2, 1.2, 20),
    new THREE.Vector3(1.6, 0.2, 33),
    new THREE.Vector3(1.6, 0.0, 36),
  ]);

  const lookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -36),
    new THREE.Vector3(0, 0, -24),
    new THREE.Vector3(0, 0, -6),
    new THREE.Vector3(1.4, 0, 0),
    new THREE.Vector3(1.6, 0, 0),
    new THREE.Vector3(1.6, 0, 0),
  ]);

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }
  window.addEventListener('resize', onResize);

  return {
    renderAt(progress3D, timeSec) {
      const t = Math.max(0, Math.min(1, progress3D));
      const pos = camCurve.getPoint(t);
      const target = lookCurve.getPoint(t);
      camera.position.copy(pos);
      camera.lookAt(target);

      // Slowly drift corridor wall textures & embers
      wallMats.forEach((m, i) => {
        if (m.map) {
          m.map.offset.x = Math.sin(timeSec * 0.25 + i) * 0.04;
        }
      });
      embers.rotation.z = timeSec * 0.06;

      // Fade corridor walls out as we rise to the title card, and turn black -> crimson (#D4121A)
      const crimsonMix = Math.max(0, Math.min(1, (t - 0.50) / 0.30));
      scene.background.copy(bgBlack).lerp(bgCrimson, crimsonMix);
      scene.fog.color.copy(scene.background);
      scene.fog.density = 0.015 * (1 - crimsonMix * 0.9);
      corridorGroup.visible = t < 0.58;

      // Light sweep across the brushed metal once landed
      const sweepT = Math.max(0, Math.min(1, (t - 0.68) / 0.32));
      sweepLight.position.x = -18 + sweepT * 38;

      renderer.render(scene, camera);
    },
  };
  } catch (err) {
    console.warn('3D scene fallback:', err);
    return { renderAt() {} };
  }
}

/* --------------------------------------------------------------------------
   4. Master Timeline Controller (18.4s Cinematic Intro)
   -------------------------------------------------------------------------- */
const threeScene = buildThreeScene();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TOTAL_MS = 18400;
let startTime = 0;
let rafId = 0;
let isLanded = false;
let lastBoltTime = 0;
let thunderBolts = [];
let thunderSparks = [];
let thunderRings = [];
let thunderFlash = 0;
let thunderSpeedAngle = 0;

function spawnBolt(w, h) {
  const startX = w * (0.08 + Math.random() * 0.84);
  const segs = [];
  let x = startX;
  let y = 0;
  const steps = 16;
  for (let i = 0; i < steps; i++) {
    const nx = x + (Math.random() - 0.5) * 145;
    const ny = y + (h / steps) * (0.85 + Math.random() * 0.3);
    segs.push([x, y, nx, ny]);
    if (Math.random() > 0.45) {
      segs.push([nx, ny, nx + (Math.random() - 0.5) * 190, ny + 65 + Math.random() * 110]);
    }
    x = nx;
    y = ny;
  }
  thunderBolts.push({ segs, life: 1.0 });
  thunderRings.push({ r: Math.min(w, h) * 0.08, life: 0.95 });
  thunderFlash = 0.88;
  const cx = w * 0.5;
  const cy = h * 0.46;
  for (let s = 0; s < 26; s++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 4 + Math.random() * 10;
    thunderSparks.push({
      x: cx + Math.cos(ang) * (40 + Math.random() * 120),
      y: cy + Math.sin(ang) * (30 + Math.random() * 90),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 2 + Math.random() * 3.5,
      life: 1.0,
    });
  }
  if (walkStage) {
    walkStage.classList.remove('is-strike');
    void walkStage.offsetWidth;
    walkStage.classList.add('is-strike');
    setTimeout(() => walkStage.classList.remove('is-strike'), 280);
  }
}

function renderThunder(now) {
  if (!thunderCanvas) return;
  const w = (thunderCanvas.width = window.innerWidth);
  const h = (thunderCanvas.height = window.innerHeight);
  const ctx = thunderCanvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.46;

  // Radial comic speed lines (makes the zoom-out feel dynamic, not a static photo)
  thunderSpeedAngle += 0.025;
  ctx.save();
  ctx.translate(cx, cy);
  const lineCount = 32;
  const innerR = Math.min(w, h) * 0.30;
  const outerR = Math.hypot(w, h) * 0.62;
  for (let i = 0; i < lineCount; i++) {
    const a = (i / lineCount) * Math.PI * 2 + Math.sin(thunderSpeedAngle + i) * 0.03;
    const alpha = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(now * 0.015 + i * 2.1));
    ctx.strokeStyle = i % 3 === 0
      ? `rgba(255, 224, 130, ${alpha.toFixed(3)})`
      : `rgba(255, 255, 255, ${(alpha * 0.65).toFixed(3)})`;
    ctx.lineWidth = i % 4 === 0 ? 2.4 : 1.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (innerR + (i % 3) * 28), Math.sin(a) * (innerR + (i % 3) * 28));
    ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
    ctx.stroke();
  }
  ctx.restore();

  if (lastBoltTime === 0 || now - lastBoltTime > 290 + Math.random() * 340) {
    lastBoltTime = now;
    spawnBolt(w, h);
  }

  if (thunderFlash > 0.01) {
    ctx.fillStyle = `rgba(255, 232, 180, ${(thunderFlash * 0.34).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    thunderFlash *= 0.84;
  }

  // Expanding electric shockwave rings radiating outward during zoom-out
  thunderRings = thunderRings.filter((rg) => rg.life > 0.04);
  thunderRings.forEach((rg) => {
    rg.r += Math.max(w, h) * 0.022;
    rg.life *= 0.91;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 211, 107, ${(rg.life * 0.65).toFixed(2)})`;
    ctx.shadowColor = '#FFD36B';
    ctx.shadowBlur = 24;
    ctx.lineWidth = 3.5 * rg.life;
    ctx.beginPath();
    ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Multi-layered branching lightning bolts (outer gold glow + crisp white core)
  thunderBolts = thunderBolts.filter((b) => b.life > 0.05);
  thunderBolts.forEach((b) => {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 211, 107, ${(b.life * 0.85).toFixed(2)})`;
    ctx.shadowColor = '#FFD36B';
    ctx.shadowBlur = 34;
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    b.segs.forEach(([x1, y1, x2, y2]) => {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    });
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 255, 240, ${b.life.toFixed(2)})`;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
    b.life *= 0.83;
  });

  // Radial flying electric sparks
  thunderSparks = thunderSparks.filter((sp) => sp.life > 0.05);
  thunderSparks.forEach((sp) => {
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.life *= 0.92;
    ctx.fillStyle = `rgba(255, 232, 148, ${sp.life.toFixed(2)})`;
    ctx.fillRect(sp.x, sp.y, sp.r, sp.r);
  });
}

function landImmediately() {
  isLanded = true;
  cancelAnimationFrame(rafId);
  document.body.classList.remove('is-intro');
  document.body.classList.add('bars-away', 'is-landed');
  if (stageEl) {
    stageEl.style.opacity = '0';
    stageEl.style.visibility = 'hidden';
    stageEl.style.display = 'none';
  }
  if (comicEl) comicEl.classList.add('is-done');
  if (monitorEl) monitorEl.classList.remove('is-visible');
  if (walkStage) walkStage.classList.remove('is-active', 'is-strike');
  if (sfxEl) sfxEl.innerHTML = '';
  if (metalOverlay) metalOverlay.style.opacity = '0';
  if (pageEl) pageEl.setAttribute('aria-hidden', 'false');
}

function updateTimeline(now) {
  if (isLanded) return;
  const elapsed = now - startTime;
  const sec = elapsed / 1000;

  // Act 1 (0ms -> 8000ms): Eyes -> Comic Suchith -> Cables -> Typing Hands (NO SFX wordings)
  if (elapsed < 8000) {
    const panelDur = 2000;
    const idx = Math.min(3, Math.floor(elapsed / panelDur));
    const local = (elapsed % panelDur) / panelDur;

    if (comicEl) comicEl.classList.remove('is-done');
    panels.forEach((p, i) => {
      if (i === idx) {
        p.style.opacity = '1';
        const zoom = 1.22 - local * 0.22;
        p.style.transform = `scale(${zoom.toFixed(3)})`;
      } else {
        p.style.opacity = '0';
      }
    });

    if (goldMelt) {
      const melt = local > 0.80 ? (local - 0.80) / 0.20 : local < 0.14 ? 1 - local / 0.14 : 0;
      goldMelt.style.opacity = (melt * 0.88).toFixed(2);
    }
  } else {
    if (comicEl && !comicEl.classList.contains('is-done')) {
      comicEl.classList.add('is-done');
    }
    if (goldMelt) goldMelt.style.opacity = '0';
  }

  // Act 2 (7800ms -> 11800ms): Animated Thunder Photo + Zoom-Out + Lightning + Shockwaves
  if (elapsed >= 7800 && elapsed < 11800) {
    if (walkStage) walkStage.classList.add('is-active');
    renderThunder(now);
  } else if (walkStage) {
    walkStage.classList.remove('is-active', 'is-strike');
  }

  // Act 3 (11600ms -> 14400ms): Over-the-shoulder Monitor Portal
  if (elapsed >= 11600 && elapsed < 14400) {
    const mProg = Math.max(0, Math.min(1, (elapsed - 11600) / 2650));
    if (monitorEl) monitorEl.classList.add('is-visible');
    if (monitorFrame) {
      const ease = mProg * mProg * (3 - 2 * mProg);
      const scale = 1 + ease * 2.7;
      monitorFrame.style.transform = `scale(${scale.toFixed(3)}) translateY(${(ease * -4).toFixed(2)}%)`;
      monitorFrame.style.opacity = mProg > 0.72 ? (1 - (mProg - 0.72) / 0.28).toFixed(2) : '1';
    }
  } else if (monitorEl) {
    monitorEl.classList.remove('is-visible');
  }

  // Act 4 (11600ms -> 18400ms): 3D Corridor + SUCHITH Metal Plate + PORTFOLIO (Shown ONCE)
  if (elapsed >= 11600) {
    if (stageEl) {
      stageEl.style.display = '';
      stageEl.style.visibility = 'visible';
      stageEl.style.opacity = '1';
    }
    const prog3D = Math.max(0, Math.min(1, (elapsed - 11600) / 6200));
    threeScene.renderAt(prog3D, sec);
  }

  // Act 5 (17600ms -> 18400ms): Widescreen bars slide away before landing on the hero
  if (elapsed >= 17600) {
    document.body.classList.add('bars-away');
  }

  if (elapsed >= TOTAL_MS) {
    landImmediately();
    return;
  }

  rafId = requestAnimationFrame(updateTimeline);
}

function startIntro() {
  window.scrollTo({ top: 0, behavior: 'instant' });
  isLanded = false;
  cancelAnimationFrame(rafId);

  document.body.classList.add('is-intro');
  document.body.classList.remove('bars-away', 'is-landed');

  if (comicEl) comicEl.classList.remove('is-done');
  if (monitorEl) monitorEl.classList.remove('is-visible');
  if (walkStage) walkStage.classList.remove('is-active', 'is-strike');
  if (stageEl) {
    stageEl.style.display = '';
    stageEl.style.visibility = 'visible';
    stageEl.style.opacity = '1';
  }
  thunderBolts = [];
  thunderSparks = [];
  thunderRings = [];
  thunderFlash = 0;
  lastBoltTime = 0;
  if (monitorFrame) {
    monitorFrame.style.transform = 'scale(1)';
    monitorFrame.style.opacity = '1';
  }
  if (sfxEl) sfxEl.innerHTML = '';
  if (metalOverlay) metalOverlay.style.opacity = '0';
  if (metalDock) metalDock.classList.remove('is-docked');
  if (pageEl) pageEl.setAttribute('aria-hidden', 'true');

  startTime = performance.now();
  threeScene.renderAt(0, 0);
  rafId = requestAnimationFrame(updateTimeline);
}

// Mouse-reactive specular lighting on the crimson backdrop & brushed-metal job title
window.addEventListener('pointermove', (e) => {
  const x = ((e.clientX / window.innerWidth) * 100).toFixed(1) + '%';
  const y = ((e.clientY / window.innerHeight) * 100).toFixed(1) + '%';
  document.documentElement.style.setProperty('--mx', x);
  document.documentElement.style.setProperty('--my', y);
});

if (skipBtn) skipBtn.addEventListener('click', landImmediately);
if (replayBtn) replayBtn.addEventListener('click', startIntro);
window.addEventListener('keydown', (e) => {
  if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
    startIntro();
  }
});

/* --------------------------------------------------------------------------
   5. Scroll Progress, Portrait Comic Toggle & 3D Tilt
   -------------------------------------------------------------------------- */
const scrollBar = $('#scroll-bar');
window.addEventListener('scroll', () => {
  if (!scrollBar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  scrollBar.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(1)}%`;
});

const portraitCard = $('#portrait-card');
const toggleComicBtn = $('#toggle-comic-avatar');
if (portraitCard && toggleComicBtn) {
  toggleComicBtn.addEventListener('click', () => {
    const isComic = portraitCard.classList.toggle('is-comic');
    toggleComicBtn.textContent = isComic ? 'Real Photo' : 'Comic Mode';
  });
  portraitCard.addEventListener('pointermove', (e) => {
    const r = portraitCard.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -10;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
    portraitCard.style.transform = `perspective(900px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
  });
  portraitCard.addEventListener('pointerleave', () => {
    portraitCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  });
}

/* --------------------------------------------------------------------------
   6. Interactive Project Live Demos Modal
   -------------------------------------------------------------------------- */
const demoModal = $('#demo-modal');
const modalBadge = $('#modal-badge');
const modalTitle = $('#modal-title');
const modalBody = $('#modal-body');
const modalClose = $('#modal-close');
let audioCtx = null;
let audioTimer = null;

function stopMusic() {
  if (audioTimer) {
    clearInterval(audioTimer);
    audioTimer = null;
  }
}

function closeDemoModal() {
  stopMusic();
  if (!demoModal) return;
  demoModal.hidden = true;
  demoModal.setAttribute('aria-hidden', 'true');
}

function openDemo(key) {
  if (key === 'portfolio') {
    closeDemoModal();
    startIntro();
    return;
  }
  if (!demoModal || !modalBody || !modalTitle || !modalBadge) return;
  stopMusic();
  demoModal.hidden = false;
  demoModal.setAttribute('aria-hidden', 'false');

  if (key === 'hospital') {
    modalBadge.textContent = 'SYSTEM PREVIEW';
    modalTitle.textContent = 'Smart Hospital Management System';
    const views = {
      patients: [
        ['Patient #1042 — Arjun K.', 'OPD · Vitals Checked'],
        ['Patient #1043 — Priya M.', 'Admitted · Ward B'],
        ['Patient #1044 — Karthik R.', 'Discharged · Summary Ready'],
      ],
      appointments: [
        ['Dr. Meenakshi (Cardiology)', 'Available · 10:30 AM'],
        ['Dr. Senthil (Orthopedics)', 'Available · 11:15 AM'],
        ['Dr. Ananya (General Med)', 'In Consultation · 12:00 PM'],
      ],
      labs: [
        ['Complete Blood Count (CBC)', 'Report Ready · Normal'],
        ['Lipid Profile Panel', 'Report Ready · Verified'],
        ['Digital X-Ray Chest', 'Uploaded · PACS Linked'],
      ],
      pharmacy: [
        ['Paracetamol 500mg (Strip)', 'In Stock · Online Order Ready'],
        ['Amoxicillin 250mg', 'In Stock · Prescription Verified'],
        ['Vitamin D3 60K', 'In Stock · Express Dispatch'],
      ],
    };
    modalBody.innerHTML = `
      <div class="hosp-tabs">
        <button type="button" class="hosp-tab is-active" data-htab="patients">Patient Records</button>
        <button type="button" class="hosp-tab" data-htab="appointments">Appointments</button>
        <button type="button" class="hosp-tab" data-htab="labs">Lab Reports</button>
        <button type="button" class="hosp-tab" data-htab="pharmacy">Pharmacy</button>
      </div>
      <div class="hosp-box" id="hosp-box"></div>
    `;
    const renderTab = (t) => {
      const box = $('#hosp-box');
      if (!box) return;
      box.innerHTML = views[t]
        .map(([a, b]) => `<div class="hosp-row"><span>${a}</span><span class="hosp-status">${b}</span></div>`)
        .join('');
    };
    renderTab('patients');
    modalBody.querySelectorAll('.hosp-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalBody.querySelectorAll('.hosp-tab').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderTab(btn.dataset.htab);
      });
    });
  } else if (key === 'calculator') {
    modalBadge.textContent = 'LIVE APP';
    modalTitle.textContent = 'Calculator (JavaScript)';
    const keys = ['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='];
    modalBody.innerHTML = `
      <div class="calc-wrap">
        <div class="calc-screen" id="calc-screen">0</div>
        <div class="calc-grid">
          ${keys
            .map((k) => {
              const cls = k === '=' ? 'calc-btn calc-btn--eq' : /[/*\-+C()]/.test(k) ? 'calc-btn calc-btn--op' : 'calc-btn';
              return `<button type="button" class="${cls}" data-ck="${k}">${k}</button>`;
            })
            .join('')}
        </div>
      </div>
    `;
    let expr = '';
    const scr = $('#calc-screen');
    modalBody.querySelectorAll('[data-ck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = btn.dataset.ck;
        if (v === 'C') expr = '';
        else if (v === '=') {
          try {
            if (/^[0-9+\-*/().\s]+$/.test(expr)) expr = String(Function(`"use strict";return (${expr})`)());
          } catch {
            expr = 'Error';
          }
        } else {
          if (expr === 'Error') expr = '';
          expr += v;
        }
        if (scr) scr.textContent = expr || '0';
      });
    });
  } else if (key === 'music') {
    modalBadge.textContent = 'AUDIO PLAYER';
    modalTitle.textContent = 'Music Player (HTML + Web Audio)';
    const tracks = [
      { title: 'Crimson Intro Theme', notes: [220, 261.63, 329.63, 392, 329.63] },
      { title: 'Midnight Code Session', notes: [196, 246.94, 293.66, 392, 293.66] },
      { title: 'Golden Horizon', notes: [261.63, 329.63, 392, 523.25, 392] },
    ];
    let tIdx = 0;
    let playing = false;
    modalBody.innerHTML = `
      <div class="music-box" id="music-box">
        <div class="music-bars">${'<span></span>'.repeat(10)}</div>
        <h4 id="track-name">${tracks[0].title}</h4>
        <div class="music-controls">
          <button type="button" class="btn ghost" id="m-prev">Prev</button>
          <button type="button" class="btn primary" id="m-play">Play</button>
          <button type="button" class="btn ghost" id="m-next">Next</button>
        </div>
      </div>
    `;
    const box = $('#music-box');
    const nameEl = $('#track-name');
    const playBtn = $('#m-play');
    const playLoop = () => {
      stopMusic();
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      let step = 0;
      const tick = () => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        const seq = tracks[tIdx].notes;
        osc.frequency.value = seq[step % seq.length];
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.32);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.34);
        step++;
      };
      tick();
      audioTimer = setInterval(tick, 380);
    };
    playBtn.addEventListener('click', () => {
      playing = !playing;
      box.classList.toggle('is-playing', playing);
      playBtn.textContent = playing ? 'Pause' : 'Play';
      if (playing) playLoop();
      else stopMusic();
    });
    $('#m-prev').addEventListener('click', () => {
      tIdx = (tIdx + tracks.length - 1) % tracks.length;
      nameEl.textContent = tracks[tIdx].title;
      if (playing) playLoop();
    });
    $('#m-next').addEventListener('click', () => {
      tIdx = (tIdx + 1) % tracks.length;
      nameEl.textContent = tracks[tIdx].title;
      if (playing) playLoop();
    });
  } else if (key === 'gallery') {
    modalBadge.textContent = 'VISUAL GALLERY';
    modalTitle.textContent = 'Image Gallery (HTML)';
  const imgs = [
      [mediaSrc('portrait.jpg'), 'Studio Portrait'],
      [mediaSrc('comic/suchith-thunder.jpg'), 'Suchith · Thunder Edition'],
      [mediaSrc('comic/comic-me.jpg'), 'Comic Portrait'],
      [mediaSrc('comic/comic-eyes.jpg'), 'Panel 01 · Focus'],
      [mediaSrc('comic/comic-hands.jpg'), 'Panel 04 · Coding'],
      [mediaSrc('comic/comic-coffee.jpg'), 'Panel 03 · Coffee'],
      [mediaSrc('comic/comic-monitor.jpg'), 'Monitor Portal'],
    ];
    modalBody.innerHTML = `
      <div class="gallery-grid">
        ${imgs.map(([s, lbl]) => `<div class="gallery-item"><img src="${s}" alt="${lbl}" /><span>${lbl}</span></div>`).join('')}
      </div>
    `;
  }
}

$$('[data-demo]').forEach((el) => {
  if (el.classList.contains('card-launch')) {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openDemo(el.dataset.demo);
    });
  }
});
if (modalClose) modalClose.addEventListener('click', closeDemoModal);
$$('[data-close-modal]').forEach((el) => el.addEventListener('click', closeDemoModal));

/* --------------------------------------------------------------------------
   7. Command Palette (Ctrl + K)
   -------------------------------------------------------------------------- */
const cmdModal = $('#cmd-modal');
const cmdOpen = $('#cmd-open');
const cmdInput = $('#cmd-input');
const cmdList = $('#cmd-list');

const COMMANDS = [
  { label: 'Go to About & Education', hint: '#about', run: () => $('#about')?.scrollIntoView({ behavior: 'smooth' }) },
  { label: 'Go to Projects', hint: '#work', run: () => $('#work')?.scrollIntoView({ behavior: 'smooth' }) },
  { label: 'Go to Internships', hint: '#experience', run: () => $('#experience')?.scrollIntoView({ behavior: 'smooth' }) },
  { label: 'Go to Technical Skills', hint: '#skills', run: () => $('#skills')?.scrollIntoView({ behavior: 'smooth' }) },
  { label: 'Go to Certifications & LinkedIn Credentials', hint: '#certificates', run: () => $('#certificates')?.scrollIntoView({ behavior: 'smooth' }) },
  { label: 'Go to Contact', hint: '#contact', run: () => $('#contact')?.scrollIntoView({ behavior: 'smooth' }) },
  { label: 'Toggle Comic / Real Portrait', hint: 'Hero', run: () => toggleComicBtn?.click() },
  { label: 'Launch Smart Hospital Demo', hint: 'Demo', run: () => openDemo('hospital') },
  { label: 'Launch JS Calculator', hint: 'Live App', run: () => openDemo('calculator') },
  { label: 'Launch HTML Music Player', hint: 'Audio', run: () => openDemo('music') },
  { label: 'Replay Cinematic Film Intro', hint: 'Key R', run: () => startIntro() },
];

function renderCmds(q = '') {
  if (!cmdList) return;
  const term = q.trim().toLowerCase();
  const matches = COMMANDS.filter((c) => c.label.toLowerCase().includes(term) || c.hint.toLowerCase().includes(term));
  cmdList.innerHTML = '';
  matches.forEach((c) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `${c.label}<span>${c.hint}</span>`;
    b.addEventListener('click', () => {
      closeCmd();
      c.run();
    });
    li.appendChild(b);
    cmdList.appendChild(li);
  });
}

function openCmd() {
  if (!cmdModal) return;
  cmdModal.hidden = false;
  cmdModal.setAttribute('aria-hidden', 'false');
  renderCmds('');
  if (cmdInput) {
    cmdInput.value = '';
    cmdInput.focus();
  }
}

function closeCmd() {
  if (!cmdModal) return;
  cmdModal.hidden = true;
  cmdModal.setAttribute('aria-hidden', 'true');
}

if (cmdOpen) cmdOpen.addEventListener('click', openCmd);
$$('[data-close-cmd]').forEach((el) => el.addEventListener('click', closeCmd));
if (cmdInput) cmdInput.addEventListener('input', () => renderCmds(cmdInput.value));

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdModal?.hidden) openCmd();
    else closeCmd();
  } else if (e.key === 'Escape') {
    closeCmd();
    closeDemoModal();
  }
});

/* --------------------------------------------------------------------------
   8. Living Cinematic Ember & Light-Beam Background (#bg-fx)
   -------------------------------------------------------------------------- */
(function initLivingBackground() {
  const bg = $('#bg-fx');
  if (!bg) return;
  const ctx = bg.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let embers = [];
  const ptr = { x: -9999, y: -9999 };

  function makeEmber() {
    const big = Math.random() > 0.78;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: big ? 2.4 + Math.random() * 3.2 : 0.8 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.38,
      vy: -(0.22 + Math.random() * 0.65),
      gold: Math.random() > 0.48,
      a: 0.2 + Math.random() * 0.45,
    };
  }

  function resize() {
    w = bg.width = window.innerWidth;
    h = bg.height = window.innerHeight;
    embers = Array.from({ length: 75 }, makeEmber);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    ptr.x = e.clientX;
    ptr.y = e.clientY;
  });
  resize();

  function tick() {
    if (isLanded) {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];
        p.x += p.vx;
        p.y += p.vy;

        const dx = p.x - ptr.x;
        const dy = p.y - ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14000 && d2 > 1) {
          const f = (14000 - d2) / 14000;
          p.x += (dx / Math.sqrt(d2)) * f * 1.8;
          p.y += (dy / Math.sqrt(d2)) * f * 1.8;
        }

        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(255, 211, 107, ${p.a})`
          : `rgba(212, 18, 26, ${p.a * 1.25})`;
        ctx.shadowBlur = p.r * 3.5;
        ctx.shadowColor = p.gold ? '#FFD36B' : '#D4121A';
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* --------------------------------------------------------------------------
   9. Hero Role Typewriter, Card Spotlight & Scroll Reveals
   -------------------------------------------------------------------------- */
(function initRoleTicker() {
  const el = $('#role-ticker');
  if (!el) return;
  const roles = [
    'Software & Web Developer',
    'DSA Problem Solver · 200+ LeetCode',
    'B.E. CSE @ SRM Easwari, Chennai',
    'Frontend & Full-Stack Learner',
  ];
  let rIdx = 0;
  let cIdx = roles[0].length;
  let deleting = true;

  function step() {
    const word = roles[rIdx];
    if (deleting) {
      cIdx--;
      el.textContent = word.slice(0, cIdx);
      if (cIdx <= 0) {
        deleting = false;
        rIdx = (rIdx + 1) % roles.length;
        setTimeout(step, 340);
        return;
      }
      setTimeout(step, 34);
    } else {
      cIdx++;
      el.textContent = word.slice(0, cIdx);
      if (cIdx >= word.length) {
        deleting = true;
        setTimeout(step, 1900);
        return;
      }
      setTimeout(step, 58);
    }
  }
  setTimeout(step, 2200);
})();

$$('.card, .cert-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--cx', `${(e.clientX - r.left).toFixed(0)}px`);
    card.style.setProperty('--cy', `${(e.clientY - r.top).toFixed(0)}px`);
  });
});

(function initReveals() {
  const targets = $$('.card, .cert-card, .timeline-item, .skill-block');
  if (!('IntersectionObserver' in window) || reducedMotion) {
    targets.forEach((t) => t.classList.add('is-revealed'));
    return;
  }
  targets.forEach((t) => t.classList.add('reveal'));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((ent) => {
        if (ent.isIntersecting) {
          ent.target.classList.add('is-revealed');
          io.unobserve(ent.target);
        }
      });
    },
    { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
  );
  targets.forEach((t) => io.observe(t));
})();

if (reducedMotion) {
  landImmediately();
} else {
  startIntro();
}

/* --------------------------------------------------------------------------
   10. Contact Phone Copy Pill & Live Email Form (FormSubmit.co + fallback)
   -------------------------------------------------------------------------- */
(function initContactSection() {
  const copyBtn = $('#copy-phone');
  const copyLabel = $('#copy-phone-label');
  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', async () => {
      const val = copyBtn.dataset.copy || '+91 9566266017';
      try {
        await navigator.clipboard.writeText(val);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = val;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      copyLabel.textContent = 'Copied! +91 9566266017';
      setTimeout(() => {
        copyLabel.textContent = '+91 9566266017 (COPY)';
      }, 2200);
    });
  }

  const form = $('#contact-form');
  const statusEl = $('#cf-status');
  const submitBtn = form ? form.querySelector('.btn-send') : null;
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = ($('#cf-name')?.value || '').trim();
      const email = ($('#cf-email')?.value || '').trim();
      const msg = ($('#cf-msg')?.value || '').trim();
      if (!name || !email || !msg) return;

      const subject = `Portfolio Inquiry from ${name}`;
      const mailtoFallback = `mailto:suchith047kumar@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`)}`;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      if (statusEl) {
        statusEl.style.color = '#FFD36B';
        statusEl.textContent = 'Sending your message...';
      }

      try {
        const res = await fetch('https://formsubmit.co/ajax/suchith047kumar@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            message: msg,
            _subject: subject,
            _replyto: email,
            _template: 'table',
            _captcha: 'false',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && (data.success === 'true' || data.success === true || !data.error)) {
          if (statusEl) {
            statusEl.style.color = '#4ade80';
            statusEl.textContent = 'Message sent successfully! Thank you for reaching out.';
          }
          form.reset();
        } else {
          throw new Error(data.message || 'Unable to send right now.');
        }
      } catch (err) {
        if (statusEl) {
          statusEl.style.color = '#ffb4a2';
          statusEl.innerHTML = `Could not send directly. <a href="${mailtoFallback}" style="color:#FFD36B;text-decoration:underline;">Open Email App instead</a>`;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Send Message &rarr;';
        }
      }
    });
  }
})();
})();