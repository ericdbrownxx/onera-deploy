/* ==========================================================================
   ONERA hero — interactive 3D puzzle ring
   Five business areas float apart, unconnected. The visitor presses the key
   under the puzzle: the blue ONERA piece rises out of it, links every piece
   with light, and the ring snaps together. Remove ONERA (key, tap or drag)
   and the business falls apart again.
   ========================================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const section = document.getElementById('top');
const canvas = document.getElementById('puzzleCanvas');
const stageEl = document.getElementById('puzzleStage');
const labelsEl = document.getElementById('puzzleLabels');
const keyWrap = document.getElementById('puzzleKeyWrap');
const keyBtn = document.getElementById('puzzleKey');
const statusEl = document.getElementById('puzzleStatus');
const SEEN_KEY = 'onera:assembled'; // returning visitors see it assemble on its own
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   Puzzle geometry (2D outlines, shared by the 3D build and the SVG fallback)
   -------------------------------------------------------------------------- */
const R = 2;          // outer radius
const r = 1.1;        // inner radius
const N = 6;
const SLICE = (Math.PI * 2) / N;
const ONERA = 0;      // piece 0 sits at the upper right, like the gap in the logo
const OFFSET = Math.PI / 6; // rotate the ring so no piece sits directly above or below the text

const AREAS = [
  'ONERA',                            // upper right
  'Product',                          // upper left
  'Brand Identity',                   // left
  'Digital Marketing',                // lower left
  'Website & Digital Infrastructure', // lower right
  'Systems & AI Automation',          // right
];
// shorter names for small screens, where labels sit on the pieces
const AREAS_SHORT = ['ONERA', 'Product', 'Brand', 'Marketing', 'Web', 'AI Systems'];

// What each piece means (shown when a piece or its label is clicked)
const INSIGHTS = [
  { text: 'The piece that connects all the others. One team, one plan, everything working together.', miss: 'Five good pieces that never talk to each other.', link: 'Book a Free Call', href: '#contact' },
  { text: 'What you make, and what you’re best at. This piece is yours. We build everything around it.', miss: 'There’s nothing to sell. Luckily, you have this one.', link: 'How We Work', href: '#pathways' },
  { text: 'How people recognise and remember you: your name, logo, colours and packaging.', miss: 'You look like everyone else, so people compare prices.', link: 'See our brands', href: '#work' },
  { text: 'How new customers hear about you: social media, ads and Google.', miss: 'You have a great business that nobody knows about.', link: 'Ask us about it', href: '#contact', need: 'Digital Marketing' },
  { text: 'Your shop window, open day and night. People find you, trust you and buy.', miss: 'People look you up, find nothing, and buy elsewhere.', link: 'See the websites', href: '#websites' },
  { text: 'The help that never sleeps. It answers calls, takes orders and follows up for you.', miss: 'You do it all by hand, and customers slip away.', link: 'Try it live', href: '#automation' },
];

// Knob profile along an edge (x: 0→1 along the edge, y: sideways), cubic segments
const KNOB = [
  [[0.375, 0], [0.40, 0.036], [0.375, 0.096]],
  [[0.3375, 0.18], [0.40, 0.264], [0.50, 0.264]],
  [[0.60, 0.264], [0.6625, 0.18], [0.625, 0.096]],
  [[0.60, 0.036], [0.625, 0], [0.675, 0]],
];

/** Radial edge k (at angle k·SLICE), sampled from the inner to the outer radius. */
function radialEdge(k) {
  const a = OFFSET + k * SLICE;
  const sign = k % 2 ? 1 : -1; // knob direction alternates around the ring
  const L = R - r;
  const map = (x, y) => {
    const rho = r + x * L;
    const off = y * L * sign;
    return [Math.cos(a) * rho - Math.sin(a) * off, Math.sin(a) * rho + Math.cos(a) * off];
  };
  const pts = [map(0, 0), map(0.325, 0)];
  let prev = [0.325, 0];
  for (const [c1, c2, end] of KNOB) {
    for (let i = 1; i <= 12; i++) {
      const t = i / 12, mt = 1 - t;
      const x = mt ** 3 * prev[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t ** 3 * end[0];
      const y = mt ** 3 * prev[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t ** 3 * end[1];
      pts.push(map(x, y));
    }
    prev = end;
  }
  pts.push(map(1, 0));
  return pts;
}

function arc(radius, a0, a1, steps = 40) {
  const pts = [];
  for (let i = 1; i < steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push([Math.cos(a) * radius, Math.sin(a) * radius]);
  }
  return pts;
}

function pieceOutline(k) {
  const a0 = OFFSET + k * SLICE, a1 = a0 + SLICE;
  return [
    ...radialEdge(k),                       // inner → outer at a0
    ...arc(R, a0, a1),                      // outer arc, counter-clockwise
    ...radialEdge((k + 1) % N).reverse(),   // outer → inner at a1
    ...arc(r, a1, a0),                      // inner arc back
  ];
}

function centroid(pts) {
  let A = 0, cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    const f = x0 * y1 - x1 * y0;
    A += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f;
  }
  return [cx / (3 * A), cy / (3 * A)];
}

const OUTLINES = Array.from({ length: N }, (_, k) => pieceOutline(k));

/* --------------------------------------------------------------------------
   Fallback: static SVG ring when WebGL is unavailable
   -------------------------------------------------------------------------- */
function renderFallback() {
  const fb = document.getElementById('puzzleFallback');
  if (!fb) return;
  const paths = OUTLINES.map((pts, k) => {
    const d = 'M' + pts.map(([x, y]) => `${x.toFixed(3)} ${(-y).toFixed(3)}`).join('L') + 'Z';
    return `<path d="${d}" fill="${k === ONERA ? '#0066FF' : '#f4f4f5'}" stroke="#050505" stroke-width=".05"/>`;
  }).join('');
  fb.innerHTML = `<svg viewBox="-2.2 -2.2 4.4 4.4" class="h-full max-h-[440px] w-auto" role="img" aria-label="The ONERA puzzle: five business areas completed by the blue ONERA piece">${paths}</svg>`;
  fb.hidden = false;
  if (keyWrap) keyWrap.hidden = true;
}

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOutBack = (t) => { const c = 1.35; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const rand = (a, b) => a + Math.random() * (b - a);
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const SPEED = reduceMotion ? 0.35 : 1; // scales every duration

const tweens = new Set();
function tween(dur, update, { delay = 0, ease = easeOutCubic } = {}) {
  return new Promise((resolve) => {
    tweens.add({ start: performance.now() + delay * SPEED, dur: Math.max(1, dur * SPEED), update, ease, resolve });
  });
}
function runTweens(now) {
  for (const tw of tweens) {
    if (now < tw.start) continue;
    const t = Math.min(1, (now - tw.start) / tw.dur);
    tw.update(tw.ease(t), t);
    if (t >= 1) { tweens.delete(tw); tw.resolve(); }
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms * SPEED));

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */
function init() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    renderFallback();
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505); // matches the page; additive glow needs an opaque canvas
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(3, 5, 8);
  scene.add(key);
  const rim = new THREE.PointLight(0x2f7bff, 10, 30, 1.6);
  rim.position.set(-5, -3, 4);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.2));

  // Groups: root (screen placement + scale) → tilt (user rotation + idle wobble)
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  root.add(tilt);
  scene.add(root);

  // Soft halo behind the ring
  const haloTex = (() => {
    // smooth exponential falloff, drawn per pixel with a little noise so the dark
    // gradient doesn't band into visible rings
    const N = 512, c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    const img = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - N / 2 + 0.5, y - N / 2 + 0.5) / (N / 2);
      const fall = d >= 1 ? 0 : Math.exp(-d * d * 4.2) * (1 - d * d); // gaussian, forced to 0 at the edge
      const a = Math.max(0, Math.min(255, fall * 95 + (Math.random() - 0.5) * 3));
      const i = (y * N + x) * 4;
      img.data[i] = 20; img.data[i + 1] = 110; img.data[i + 2] = 235; img.data[i + 3] = a;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  // a sprite always faces the camera, so the glow stays round when the ring is turned
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35 }));
  halo.scale.setScalar(R * 5.2);
  halo.position.z = -1.2;
  root.add(halo);


  /* ---- pieces ---- */
  const DEPTH = 0.34;
  const extrude = { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.035, bevelOffset: -0.075, bevelSegments: 4, curveSegments: 1 };
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xe9e9ed, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.45, emissive: 0x3a8dff, emissiveIntensity: 0 });
  const blueMat = new THREE.MeshPhysicalMaterial({ color: 0x0058f0, roughness: 0.42, envMapIntensity: 0.3, clearcoat: 0.25, clearcoatRoughness: 0.4, emissive: 0x0040e0, emissiveIntensity: 0.25 });

  const pieces = OUTLINES.map((pts, k) => {
    const [cx, cy] = centroid(pts);
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x - cx, y - cy)));
    const geo = new THREE.ExtrudeGeometry(shape, extrude);
    geo.translate(0, 0, -DEPTH / 2);
    const isOnera = k === ONERA;
    const mesh = new THREE.Mesh(geo, isOnera ? blueMat : whiteMat.clone());
    const angle = OFFSET + (k + 0.5) * SLICE;
    const home = new THREE.Vector3(cx, cy, 0);
    mesh.position.copy(home);
    tilt.add(mesh);

    const label = document.createElement('button');
    label.type = 'button';
    label.setAttribute('aria-expanded', 'false');
    label.className = 'pz-label' + (isOnera ? ' pz-label-onera' : '');
    label.innerHTML = `<i></i><span class="pz-full">${AREAS[k].replace('&', '&amp;')}</span><span class="pz-short">${AREAS_SHORT[k]}</span>`;
    labelsEl.appendChild(label);
    label.addEventListener('click', () => select(selected?.k === k ? null : pieces[k]));
    new ResizeObserver(() => { pieces[k].labelW = label.offsetWidth; }).observe(label);

    return {
      labelW: 0, base: mesh.material.color.clone(),
      k, mesh, isOnera, home, angle, label,
      dir: new THREE.Vector2(Math.cos(angle), Math.sin(angle)),
      target: home.clone(),
      targetQ: new THREE.Quaternion(),
      follow: 3,          // damping factor while following a target
      mode: 'follow',     // 'follow' | 'tween' | 'drag'
      bob: 0,             // bob amplitude (0 when locked in place)
      phase: Math.random() * Math.PI * 2,
      glow: 0,
    };
  });
  const onera = pieces[ONERA];
  const others = pieces.filter((p) => !p.isOnera);

  /* ---- insight card: what the clicked piece means ---- */
  const card = document.createElement('div');
  card.className = 'pz-card';
  card.setAttribute('role', 'status');
  labelsEl.appendChild(card);
  let selected = null;
  function select(p) {
    if (p && state === 'linking') return;
    selected?.label.setAttribute('aria-expanded', 'false');
    selected = p;
    card.classList.remove('is-open');
    if (!p) return;
    const t = INSIGHTS[p.k];
    const esc = (s) => s.replace(/&/g, '&amp;');
    card.innerHTML = `<button type="button" class="pz-card-x" aria-label="Close">✕</button>
      <p class="pz-card-t">${esc(AREAS[p.k])}</p><p>${esc(t.text)}</p>
      <p class="pz-card-m"><b>Without it</b><span>${esc(t.miss)}</span></p>
      <a href="${t.href}"${t.need ? ` data-need="${t.need}"` : ''}>${esc(t.link)}</a>`;
    card.querySelector('button').addEventListener('click', () => { select(null); p.label.focus({ preventScroll: true }); });
    card.querySelector('a').addEventListener('click', () => select(null));
    card.classList.toggle('is-onera', p.isOnera);
    void card.offsetWidth; // restart the entrance
    card.classList.add('is-open');
    p.label.setAttribute('aria-expanded', 'true');
    p.glow = 0.9;
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && selected) select(null);
  });

  // Ghost outline of the empty ONERA slot
  const slotShape = new THREE.Shape(OUTLINES[ONERA].map(([x, y]) => new THREE.Vector2(x, y)));
  const slot = new THREE.Mesh(
    new THREE.ShapeGeometry(slotShape),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3f8cff).multiplyScalar(1.4), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
  );
  slot.position.z = -0.05;
  tilt.add(slot);
  const slotEdge = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(OUTLINES[ONERA].map(([x, y]) => new THREE.Vector3(x, y, 0))),
    new THREE.LineBasicMaterial({ color: new THREE.Color(0x7cc8ff).multiplyScalar(5), transparent: true, opacity: 0, toneMapped: false })
  );
  slotEdge.position.z = 0.02;
  tilt.add(slotEdge);

  /* ---- post-processing (bloom for the light links) ---- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.45, 1.25);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---- layout: place the ring inside #puzzleStage ---- */
  const bounds = { x: 4, top: 3, bottom: 3 };
  const stageBox = { top: 0, bottom: 0 }; // px, inside the hero
  const keyLocal = new THREE.Vector3(0, -3, 1);
  let compact = false; // small screens: labels sit on the pieces
  let W = 1, H = 1;
  let ready = false;
  function layout() {
    const sr = section.getBoundingClientRect();
    W = sr.width; H = sr.height;
    renderer.setSize(W, H, false);
    composer.setSize(W, H);
    bloom.resolution.set(W / 2, H / 2);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();

    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const ppu = H / visH; // pixels per world unit at z = 0
    const st = stageEl.getBoundingClientRect();
    stageBox.top = st.top - sr.top;
    stageBox.bottom = st.bottom - sr.top;
    const cx = st.left - sr.left + st.width / 2;
    const cy = st.top - sr.top + st.height / 2;
    const diameterPx = Math.min(st.height * 0.9, W * (W < 640 ? 0.62 : 0.42));
    const s = diameterPx / ppu / (2 * R);
    root.position.set((cx - W / 2) / ppu, (H / 2 - cy) / ppu, 0);
    root.scale.setScalar(s);

    // how far pieces may scatter (in ring units): stay inside the stage,
    // clear of the headline above and the key below
    compact = W < 640;
    bounds.x = (W / 2 / ppu / s) * (compact ? 0.82 : 0.6) - 0.8;
    bounds.top = ((cy - (st.top - sr.top)) / ppu) / s - 0.55;
    bounds.bottom = ((st.bottom - sr.top - cy) / ppu) / s - (compact ? 0.95 : 0.55);

    // where the key button sits, in ring units (ONERA rises out of it)
    const kr = keyBtn.getBoundingClientRect();
    const kx = kr.left - sr.left + kr.width / 2, ky = kr.top - sr.top + kr.height / 2;
    keyLocal.set((kx - cx) / ppu / s, (cy - ky) / ppu / s, 1.2);
    if (ready && (state === 'waiting' || state === 'detached')) scatterTargets(false); // stay on screen after a resize
  }
  new ResizeObserver(layout).observe(section);
  layout();

  /* ---- light links between ONERA and each piece ---- */
  // thin filament, brightest at the travelling head and fading back toward ONERA (vertex colours)
  const linkMat = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7cc4ff).multiplyScalar(2.6), vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const TUBE_SEG = 48, TUBE_RAD = 5;
  const pulseGeo = new THREE.SphereGeometry(0.038, 16, 12);
  const links = new Set();
  function makeLink(piece) {
    const link = {
      piece, progress: 0, opacity: 1,
      tube: new THREE.Mesh(new THREE.BufferGeometry(), linkMat()),
      pulse: new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xe6f4ff).multiplyScalar(4.5), toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })),
    };
    tilt.add(link.tube, link.pulse);
    links.add(link);
    return link;
  }
  function updateLink(link) {
    const a = onera.mesh.position, b = link.piece.mesh.position;
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.z += 0.9 + a.distanceTo(b) * 0.12;
    // sample the visible part of the arc (ONERA → head of the light)
    const arc = new THREE.QuadraticBezierCurve3(a, mid, b);
    const upto = Math.max(0.02, link.progress);
    const pts = Array.from({ length: 13 }, (_, i) => arc.getPoint((i / 12) * upto));
    link.tube.geometry.dispose();
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), TUBE_SEG, 0.0085, TUBE_RAD, false);
    const col = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i <= TUBE_SEG; i++) {
      const v = 0.06 + 0.94 * Math.pow(i / TUBE_SEG, 2.2); // dim tail → bright head
      for (let j = 0; j <= TUBE_RAD; j++) col.set([v, v, v], (i * (TUBE_RAD + 1) + j) * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    link.tube.geometry = geo;
    link.tube.material.opacity = link.opacity;
    link.pulse.position.copy(pts[12]);
    link.pulse.material.opacity = link.opacity;
    link.pulse.visible = link.progress < 1 && link.opacity > 0;
  }
  function removeLink(link) {
    tilt.remove(link.tube, link.pulse);
    link.tube.geometry.dispose();
    link.tube.material.dispose();
    link.pulse.material.dispose();
    links.delete(link);
  }

  /* ---- states ---- */
  // waiting: ONERA is stowed in the key, pieces float apart
  // linking: ONERA is connecting the pieces
  // complete: the ring is whole
  // detached: ONERA was dragged out and is floating somewhere
  let state = 'waiting';
  let slotGlow = 0;
  let connected = 0;

  function setUI() {
    const total = others.length;
    const ui = {
      waiting: [`${total} pieces · 0 connected`, 'Add the missing piece'],
      detached: [`${total} pieces · 0 connected`, 'Put ONERA back'],
      linking: [`Connecting… ${connected} of ${total}`, 'Connecting…'],
      complete: [`${total} of ${total} connected · business running`, 'Remove ONERA'],
    }[state];
    statusEl.querySelector('[data-text]').textContent = ui[0];
    keyBtn.querySelector('[data-label]').textContent = ui[1];
    keyBtn.disabled = state === 'linking';
    keyWrap.dataset.state = state;
  }

  function scatterTargets(strong) {
    others.forEach((p) => {
      // phones have little room: spread evenly around the ring with less jitter
      const a = p.angle + (compact ? rand(-0.12, 0.12) : rand(-0.4, 0.4));
      const d = R * (compact ? rand(1.25, 1.45) : rand(1.45, 2.1));
      p.target.set(
        THREE.MathUtils.clamp(Math.cos(a) * d * (compact ? 1 : 1.35), -bounds.x, bounds.x),
        THREE.MathUtils.clamp(Math.sin(a) * d, -bounds.bottom, bounds.top),
        rand(-1.4, 0.8)
      );
      p.targetQ.setFromEuler(new THREE.Euler(rand(-0.9, 0.9), rand(-0.9, 0.9), rand(-0.8, 0.8)));
      p.mode = 'follow';
      p.follow = strong ? 4.2 : 2.4;
      p.bob = 0.12;
    });
  }

  const STOWED = 0.3; // ONERA's scale while it sits in the key

  /** ONERA leaves: dragged out (it floats) or sent back into the key. */
  async function detach(byDrag = false) {
    if (state !== 'complete') return;
    scatterTargets(true);
    if (byDrag) {
      state = 'detached';
      setUI();
      return;
    }
    state = 'waiting';
    setUI();
    onera.mode = 'tween';
    const p0 = onera.mesh.position.clone(), q0 = onera.mesh.quaternion.clone();
    const qEnd = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.6, -0.5, 0.3));
    await tween(750, (e) => {
      onera.mesh.position.lerpVectors(p0, keyLocal, e);
      onera.mesh.quaternion.slerpQuaternions(q0, qEnd, e);
      onera.mesh.scale.setScalar(1 - (1 - STOWED) * e);
    }, { ease: easeInOutCubic });
    if (state === 'waiting') onera.mesh.visible = false;
  }

  async function attach() {
    if (state !== 'detached' && state !== 'waiting') return;
    const fromKey = !onera.mesh.visible;
    state = 'linking';
    connected = 0;
    setUI();

    // ONERA rises out of the key (or flies from wherever it was dropped) into its slot
    onera.mode = 'tween';
    onera.bob = 0;
    if (fromKey) {
      onera.mesh.position.copy(keyLocal);
      onera.mesh.quaternion.setFromEuler(new THREE.Euler(0.6, -0.5, 0.3));
      onera.mesh.scale.setScalar(STOWED);
      onera.mesh.visible = true;
    }
    const p0 = onera.mesh.position.clone(), q0 = onera.mesh.quaternion.clone(), s0 = onera.mesh.scale.x;
    await tween(fromKey ? 1000 : 700, (e) => {
      onera.mesh.position.lerpVectors(p0, onera.home, e);
      onera.mesh.position.z += Math.sin(Math.min(1, e) * Math.PI) * 1.2; // arc toward the viewer
      onera.mesh.quaternion.slerpQuaternions(q0, new THREE.Quaternion(), Math.min(1, e));
      onera.mesh.scale.setScalar(s0 + (1 - s0) * Math.min(1, e));
    }, { ease: easeOutBack });
    onera.target.copy(onera.home);
    onera.targetQ.identity();
    onera.glow = 1.6;

    // light travels from ONERA to each piece, then each piece is pulled home
    const arrivals = others.map(async (p, i) => {
      const link = makeLink(p);
      await tween(560, (e) => { link.progress = e; }, { delay: 120 + i * 130, ease: easeInOutCubic });
      p.glow = 1.2;
      connected++; // the light reached this piece
      setUI();
      p.mode = 'tween';
      p.bob = 0;
      const from = p.mesh.position.clone(), fq = p.mesh.quaternion.clone();
      await tween(950, (e) => {
        p.mesh.position.lerpVectors(from, p.home, e);
        p.mesh.quaternion.slerpQuaternions(fq, new THREE.Quaternion(), Math.min(1, e));
      }, { delay: 140, ease: easeOutBack });
      p.target.copy(p.home);
      p.targetQ.identity();
      p.mode = 'follow';
      p.follow = 10;
      await tween(320, (e) => { link.opacity = 1 - e; }, { ease: (t) => t });
      removeLink(link);
    });
    await Promise.all(arrivals);
    complete();
  }

  function complete() {
    state = 'complete';
    onera.mode = 'follow';
    onera.follow = 10;
    pieces.forEach((p) => { p.glow = Math.max(p.glow, 0.5); });
    // a soft wave of light runs once around the ring, starting at ONERA
    pieces.forEach((p) => {
      const step = (p.k - ONERA + pieces.length) % pieces.length;
      setTimeout(() => { p.glow = Math.max(p.glow, 0.95); }, reduceMotion ? 0 : 140 + step * 110);
    });
    setUI();
    try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* storage unavailable */ }
  }

  /* ---- intro ---- */
  // Start apart: five pieces drifting, ONERA stowed in the key
  scatterTargets(false);
  others.forEach((p) => {
    p.mesh.position.copy(p.target);
    if (!reduceMotion) p.mesh.position.z -= 2;
    p.mesh.quaternion.copy(p.targetQ);
  });
  onera.mode = 'tween';
  onera.mesh.visible = false;
  setUI();
  keyBtn.addEventListener('click', () => {
    select(null);
    if (state === 'complete') detach();
    else attach();
  });
  let seen = false;
  try { seen = localStorage.getItem(SEEN_KEY) === '1'; } catch (e) { /* storage unavailable */ }
  // it connects by itself; first-time visitors get a moment to see the pieces apart
  wait(seen ? 1200 : 2400).then(() => { if (state === 'waiting') attach(); });
  ready = true;
  requestAnimationFrame(() => canvas.classList.add('is-ready'));

  /* ---- pointer interaction ---- */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane();
  const tmp = new THREE.Vector3();
  const userQ = new THREE.Quaternion();
  const vel = { x: 0, y: 0 };
  let drag = null; // { kind: 'rotate' | 'piece', x, y, sx, sy, moved, t }

  function setNdc(e) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
  }
  const hitPiece = () => {
    const hit = raycaster.intersectObjects(pieces.filter((p) => p.mesh.visible).map((p) => p.mesh), false)[0];
    return hit ? pieces.find((p) => p.mesh === hit.object) : null;
  };
  function pointerToLocal() {
    tilt.getWorldPosition(tmp);
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), tmp);
    const hit = raycaster.ray.intersectPlane(plane, new THREE.Vector3());
    return hit ? tilt.worldToLocal(hit) : null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    setNdc(e);
    const onPiece = hitPiece() === onera && (state === 'complete' || state === 'detached');
    drag = { kind: onPiece ? 'piece' : 'rotate', x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, t: performance.now() };
    vel.x = vel.y = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });

  canvas.addEventListener('pointermove', (e) => {
    setNdc(e);
    if (!drag) {
      canvas.style.cursor = hitPiece() && state !== 'linking' ? 'pointer' : 'grab';
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) {
      drag.moved = true;
      if (drag.kind === 'piece') {
        select(null);
        if (state === 'complete') detach(true);
        onera.mode = 'drag';
        onera.bob = 0;
        onera.targetQ.setFromEuler(new THREE.Euler(0.15, -0.2, 0.1));
      }
    }
    if (!drag.moved) return;
    if (drag.kind === 'rotate') {
      const k = 0.0065;
      vel.x = dx * k; vel.y = dy * k;
      rotateBy(vel.x, vel.y);
    } else {
      const p = pointerToLocal();
      if (p) { p.z = 0.6; onera.target.copy(p); }
    }
  });

  function endDrag(e) {
    if (!drag) return;
    const d = drag;
    drag = null;
    canvas.style.cursor = 'grab';
    if (canvas.hasPointerCapture?.(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    if (!d.moved) {
      // tap / click: show what the piece means (or put a loose ONERA back)
      if (e.type !== 'pointerup') return;
      setNdc(e);
      const p = hitPiece();
      if (p === onera && state === 'detached') attach();
      else select(p && p !== selected ? p : null);
      return;
    }
    if (d.kind !== 'piece') return;
    // dropped: snap back in if close to the slot, otherwise leave it floating
    const dist = Math.hypot(onera.target.x - onera.home.x, onera.target.y - onera.home.y);
    if (dist < 0.85) attach();
    else { onera.mode = 'follow'; onera.follow = 6; onera.bob = 0.08; }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);


  const qTmp = new THREE.Quaternion();
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0);
  function rotateBy(yaw, pitch) {
    userQ.premultiply(qTmp.setFromAxisAngle(AY, yaw));
    userQ.premultiply(qTmp.setFromAxisAngle(AX, pitch));
    userQ.normalize();
  }

  /* ---- render loop (paused while the hero is off-screen) ---- */
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.01 }).observe(section);

  const timer = new THREE.Timer();
  const wobble = new THREE.Quaternion();
  const identity = new THREE.Quaternion();
  const labelPos = new THREE.Vector3();
  const dimmed = new THREE.Color();
  const normal = new THREE.Vector3();
  const camDir = new THREE.Vector3();

  function frame(now) {
    requestAnimationFrame(frame);
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.05);
    if (!visible) return;
    const t = timer.getElapsed();
    runTweens(now);

    // rotation: inertia after a drag, then ease back to facing the viewer
    if (!drag || drag.kind !== 'rotate') {
      if (Math.abs(vel.x) + Math.abs(vel.y) > 0.0001) {
        rotateBy(vel.x, vel.y);
        const f = Math.exp(-3.2 * dt);
        vel.x *= f; vel.y *= f;
      }
      userQ.slerp(identity, damp(0.9, dt));
    }
    if (reduceMotion) wobble.identity();
    else wobble.setFromEuler(new THREE.Euler(Math.sin(t * 0.45) * 0.09, Math.sin(t * 0.32) * 0.16, 0));
    tilt.quaternion.copy(userQ).multiply(wobble);

    // pieces
    for (const p of pieces) {
      if (p.mode === 'follow' || p.mode === 'drag') {
        const k = p.mode === 'drag' ? 16 : p.follow;
        tmp.copy(p.target);
        if (p === selected) { tmp.x += p.dir.x * 0.16; tmp.y += p.dir.y * 0.16; tmp.z += 0.55; } // steps forward
        if (p.bob && !reduceMotion) {
          tmp.y += Math.sin(t * 0.9 + p.phase) * p.bob;
          tmp.x += Math.cos(t * 0.7 + p.phase) * p.bob * 0.6;
        }
        p.mesh.position.lerp(tmp, damp(k, dt));
        p.mesh.quaternion.slerp(p.targetQ, damp(k * 0.6, dt));
      }
      p.glow *= Math.exp(-2.2 * dt);
      const base = p.isOnera ? 0.25 + (state === 'complete' ? Math.sin(t * 2.2) * 0.1 : 0.12) : 0;
      if (p === selected) p.glow = Math.max(p.glow, p.isOnera ? 0.4 : 0.2);
      // the other pieces dim so the chosen one stands out
      p.mesh.material.color.lerp(selected && p !== selected ? dimmed.copy(p.base).multiplyScalar(0.3) : p.base, damp(7, dt));
      p.mesh.material.emissiveIntensity = base + p.glow * (p.isOnera ? 0.7 : 0.55);
    }

    // empty slot glows while ONERA is out, brighter as it gets close
    const out = state === 'detached' || state === 'waiting';
    const near = out ? THREE.MathUtils.clamp(1 - Math.hypot(onera.mesh.position.x - onera.home.x, onera.mesh.position.y - onera.home.y) / 2.5, 0, 1) : 0;
    slotGlow += ((out ? 0.18 + near * 0.5 + Math.sin(t * 3) * 0.06 : 0) - slotGlow) * damp(6, dt);
    slot.material.opacity = slotGlow * 0.16;
    slotEdge.material.opacity = slotGlow * 1.6;

    halo.material.opacity += ((state === 'complete' ? 0.32 : 0.16) - halo.material.opacity) * damp(2, dt);
    links.forEach(updateLink);

    // HTML labels follow their pieces
    camera.getWorldDirection(camDir);
    for (const p of pieces) {
      // desktop: labels sit beside the ring (left or right); mobile: on the piece
      const side = Math.sign(p.dir.x) || 1;
      const off = compact ? 0 : 1.05;
      labelPos.set(p.mesh.position.x + side * off, p.mesh.position.y + p.dir.y * (compact ? 0 : 0.25), p.mesh.position.z + 0.2);
      tilt.localToWorld(labelPos);
      normal.set(0, 0, 1).applyQuaternion(p.mesh.getWorldQuaternion(qTmp));
      const facing = -normal.dot(camDir);
      labelPos.project(camera);
      let x = (labelPos.x * 0.5 + 0.5) * W;
      if (!compact) x = side > 0 ? Math.min(x, W - p.labelW - 10) : Math.max(x, p.labelW + 10); // keep it on screen
      const y = (-labelPos.y * 0.5 + 0.5) * H;
      const tx = compact ? -50 : side > 0 ? 0 : -100;
      const ty = -50;
      p.label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(${tx.toFixed(1)}%, ${ty.toFixed(1)}%)`;
      const shown = p.mesh.visible && !(p.isOnera && state === 'waiting');
      const alpha = !shown || (p === selected && !compact) ? 0 : THREE.MathUtils.clamp((facing - 0.15) * 2.5, 0, 1) * (selected ? 0.45 : 1);
      p.label.style.opacity = alpha.toFixed(2);
      p.label.style.visibility = alpha > 0.05 ? 'visible' : 'hidden';

      // the insight card takes the label's place (on phones: below the ring, on screen)
      if (p === selected) {
        const cw = card.offsetWidth, ch = card.offsetHeight;
        const cx = compact ? (W - cw) / 2 : THREE.MathUtils.clamp(side > 0 ? x : x - cw, 12, W - cw - 12);
        const cy = compact
          ? Math.max(stageBox.top, Math.min(stageBox.bottom - 18, window.innerHeight - section.getBoundingClientRect().top - ch - 14))
          : THREE.MathUtils.clamp(y - ch / 2, stageBox.top, Math.max(stageBox.top, stageBox.bottom - ch + 40));
        card.style.left = `${cx.toFixed(1)}px`;
        card.style.top = `${cy.toFixed(1)}px`;
      }
    }

    composer.render(dt);
  }
  requestAnimationFrame(frame);
}

init();
