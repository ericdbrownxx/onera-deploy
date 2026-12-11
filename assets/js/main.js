/* ==========================================================================
   ONERA — site interactions
   ========================================================================== */

/**
 * Per-site settings. The build (build.mjs) writes them into the page from
 * sites/<site>.json as window.ONERA_SITE, so onera.ma and onerastudio.com
 * share this file.
 *  - formEndpoint: the n8n webhook (workflow: n8n/onera-intake-workflow.json).
 *    Empty = the form only validates and logs to the console.
 *  - recaptchaSiteKey: the PUBLIC reCAPTCHA v2 key. The secret key lives only
 *    in n8n, which verifies every submission with Google.
 */
const SITE = window.ONERA_SITE || {};
const FORM_ENDPOINT = SITE.formEndpoint || '';
const WHATSAPP_NUMBER = SITE.whatsapp || '447426409852';
const RECAPTCHA_SITE_KEY = SITE.recaptchaSiteKey || '';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* --------------------------------------------------------------------------
   Header: scrolled state, scroll-spy, mobile menu, sticky mobile CTA
   -------------------------------------------------------------------------- */
function initHeader() {
  const header = $('#siteHeader');
  const mobileCta = $('#mobileCta');
  const contact = $('#contact');
  const darkSections = ['#top', '#automation'].map((s) => $(s)).filter(Boolean);
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    // clear at the very top, then dark over the dark sections and white over the rest
    const line = header.offsetHeight / 2;
    const dark = darkSections.some((s) => { const b = s.getBoundingClientRect(); return b.top <= line && b.bottom > line; });
    const menuOpen = $('#mobileMenu').classList.contains('is-open'); // the menu is white
    header.classList.toggle('is-scrolled', !dark || menuOpen);
    header.classList.toggle('is-dark', dark && y > 10 && !menuOpen);
    const r = contact.getBoundingClientRect();
    const contactInView = r.top < window.innerHeight * 0.75; // and the footer below it
    mobileCta.classList.toggle('is-visible', y > window.innerHeight * 0.8 && !contactInView);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();

  // Scroll-spy
  const links = $$('.nav-link');
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.remove('is-active'));
      // the websites showcase is part of "Our Work"
      byId.get(e.target.id === 'websites' ? 'work' : e.target.id)?.classList.add('is-active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => spy.observe(s));

  // Mobile menu
  const burger = $('#burger');
  const menu = $('#mobileMenu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    update();
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });
}

/* --------------------------------------------------------------------------
   Reveal on scroll
   -------------------------------------------------------------------------- */
function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal], .work-card, .stack-card').forEach((el) => io.observe(el));
}

/* --------------------------------------------------------------------------
   "How We Work": the line fills, and each step lights up, as you scroll
   -------------------------------------------------------------------------- */
function initSteps() {
  const ol = $('[data-hw]');
  if (!ol || reduceMotion) return;
  ol.classList.add('is-live');
  const steps = $$('li', ol);
  const update = () => {
    const r = ol.getBoundingClientRect();
    const vh = window.innerHeight;
    const tall = r.height > vh; // phones: steps are stacked
    const p = tall ? (vh * 0.72 - r.top) / r.height : (vh * 0.92 - r.top) / (vh * 0.6);
    const q = Math.max(0, Math.min(1, p));
    ol.style.setProperty('--p', q);
    steps.forEach((li, i) => li.classList.toggle('is-on', q > (i + 0.1) / steps.length));
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* --------------------------------------------------------------------------
   "Why ONERA": looping notification feeds over the two founder photos.
   Chaos side: fast, unread counter climbs. Calm side: slow, tidy updates.
   Runs only while the card is on screen; static under reduced motion.
   -------------------------------------------------------------------------- */
function initWhy() {
  const cards = $$('[data-why]');
  if (!cards.length || reduceMotion) return;
  cards.forEach((card) => {
    const feed = $('[data-why-feed]', card);
    if (!feed) return;
    const chaos = card.dataset.why === 'chaos';
    const counter = $('[data-why-count]', card);
    let n = counter ? Number(counter.textContent) : 0;
    let timer = null;
    const tick = () => {
      const next = feed.lastElementChild;
      if (!next) return;
      $$('.is-new', feed).forEach((x) => x.classList.remove('is-new'));
      feed.prepend(next);
      void next.offsetWidth;
      next.classList.add('is-new');
      if (counter) {
        n += 1 + Math.floor(Math.random() * 3);
        counter.textContent = n > 99 ? '99+' : String(n);
        const pill = counter.parentElement;
        pill.classList.remove('bump');
        void pill.offsetWidth;
        pill.classList.add('bump');
      }
    };
    const start = () => { if (!timer) timer = setInterval(tick, chaos ? 1900 : 3400); };
    const stop = () => { clearInterval(timer); timer = null; };
    new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()), { threshold: 0.25 }).observe(card);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  });
}

/* --------------------------------------------------------------------------
   Cursor spotlight on cards
   -------------------------------------------------------------------------- */
function initSpotlight() {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.spot');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   Segmented controls (sliding thumb)
   -------------------------------------------------------------------------- */
function placeThumb(seg) {
  const thumb = $('.seg-thumb', seg);
  const active = $('button[aria-pressed="true"], button[aria-selected="true"]', seg);
  if (!thumb || !active) return;
  thumb.style.width = `${active.offsetWidth}px`;
  thumb.style.transform = `translateX(${active.offsetLeft - 4}px)`;
}
function refreshThumbs() { $$('.seg').forEach(placeThumb); }

/* --------------------------------------------------------------------------
   Hero safety net: if the 3D puzzle (assets/js/hero3d.js) never starts —
   module blocked, old browser, opened via file:// — show the static mark
   -------------------------------------------------------------------------- */
function initHeroFallback() {
  const canvas = $('#puzzleCanvas');
  const fb = $('#puzzleFallback');
  if (!canvas || !fb) return;
  window.addEventListener('load', () => setTimeout(() => {
    if (canvas.classList.contains('is-ready') || !fb.hidden) return;
    fb.innerHTML = '<img src="assets/img/onera-mark.svg" alt="ONERA" width="300" height="307" class="h-[70%] max-h-[380px] w-auto">';
    fb.hidden = false;
    $('#puzzleKeyWrap').hidden = true;
  }, 2500));
}

/* --------------------------------------------------------------------------
   Everything else: Product + 4 pieces — "Doing it alone" vs "With ONERA"
   -------------------------------------------------------------------------- */
function jigsawEdge(p0, p1, sign) {
  if (!sign) return [p0, p1];
  // Knob profile along the edge (x: 0→1 along, y: outward), as cubic segments
  const segs = [
    [[0.40, 0], [0.42, 0.03], [0.40, 0.08]],
    [[0.37, 0.15], [0.42, 0.22], [0.50, 0.22]],
    [[0.58, 0.22], [0.63, 0.15], [0.60, 0.08]],
    [[0.58, 0.03], [0.60, 0], [0.64, 0]],
  ];
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const nx = -uy * sign, ny = ux * sign;
  const map = ([a, b]) => [p0[0] + ux * a * L + nx * b * L, p0[1] + uy * a * L + ny * b * L];
  const pts = [p0, map([0.36, 0])];
  let prev = [0.36, 0];
  for (const [c1, c2, end] of segs) {
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, mt = 1 - t;
      const x = mt ** 3 * prev[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t ** 3 * end[0];
      const y = mt ** 3 * prev[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t ** 3 * end[1];
      pts.push(map([x, y]));
    }
    prev = end;
  }
  pts.push(p1);
  return pts;
}

function initJigsaw() {
  const svg = $('#jigsaw');
  if (!svg) return;
  const card = $('#jigCard');
  // Plus layout: Product in the center, one piece on each side (140-unit cells)
  const S = 140, A = S, B = 2 * S, C = 3 * S;
  const eTop = jigsawEdge([A, A], [B, A], -1);    // Product knob up into Brand
  const eRight = jigsawEdge([B, A], [B, B], 1);   // Website knob into Product
  const eBot = jigsawEdge([A, B], [B, B], 1);     // Product knob down into Systems
  const eLeft = jigsawEdge([A, A], [A, B], -1);   // Marketing knob into Product
  const rev = (a) => [...a].reverse();
  const line = (a, b) => [a, b];
  const toPath = (...edges) => 'M' + edges.flat().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';

  const pieces = [
    { id: 'product', lines: ['Product'], sub: 'You built this', cx: 210, cy: 210,
      d: toPath(eTop, eRight, rev(eBot), rev(eLeft)) },
    { id: 'brand', lines: ['Brand', 'Identity'], cx: 210, cy: 68,
      d: toPath(line([A, 0], [B, 0]), line([B, 0], [B, A]), rev(eTop), line([A, A], [A, 0])) },
    { id: 'web', lines: ['Website &', 'Digital', 'Infrastructure'], cx: 352, cy: 210,
      d: toPath(line([B, A], [C, A]), line([C, A], [C, B]), line([C, B], [B, B]), rev(eRight)) },
    { id: 'systems', lines: ['Systems &', 'AI Automation'], cx: 210, cy: 352,
      d: toPath(eBot, line([B, B], [B, C]), line([B, C], [A, C]), line([A, C], [A, B])) },
    { id: 'marketing', lines: ['Digital', 'Marketing'], cx: 68, cy: 210,
      d: toPath(line([0, A], [A, A]), eLeft, line([A, B], [0, B]), line([0, B], [0, A])) },
  ];

  $('#jigPieces').innerHTML = pieces.map((p) => {
    const mine = p.id === 'product';
    const lh = 19;
    const y0 = p.cy - ((p.lines.length - 1) * lh) / 2 - (mine ? 8 : 0);
    const tspans = p.lines.map((t, i) => `<tspan x="${p.cx}" y="${(y0 + i * lh).toFixed(1)}">${t.replace('&', '&amp;')}</tspan>`).join('');
    return `<g class="jp ${mine ? '' : 'is-missing'}" data-p="${p.id}">
      <path d="${p.d}" fill="${mine ? '#f4f4f5' : 'url(#jigBlue)'}" stroke="#0b0b0b" stroke-width="3.5" stroke-linejoin="round"/>
      <text text-anchor="middle" dominant-baseline="middle" font-size="16" font-weight="600" fill="${mine ? '#0a0a0a' : '#fff'}">${tspans}</text>
      ${mine ? `<text x="${p.cx}" y="${p.cy + 16}" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="#52525b">${p.sub}</text>` : ''}
    </g>`;
  }).join('');

  const toggle = $('#jigToggle');
  const status = $('#jigStatus'), note = $('#jigNote'), dot = $('#jigDot');
  const setMode = (mode) => {
    svg.dataset.mode = mode;
    card.dataset.mode = mode;
    $$('button', toggle).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    placeThumb(toggle);
    $$('.jig-row', card).forEach((row) => { $('.jig-line', row).textContent = row.dataset[mode]; });
    const onera = mode === 'onera';
    status.textContent = onera ? 'Every piece handled' : '4 pieces missing';
    note.textContent = onera ? 'Founder focused on product' : 'Founder doing everything';
    dot.className = onera
      ? 'h-2 w-2 rounded-full bg-[#22c55e] shadow-[0_0_10px_#22c55e]'
      : 'h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]';
  };
  let touched = false;
  toggle.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    touched = true;
    setMode(b.dataset.mode);
  });

  // Tell the story once: show the gaps, then click the pieces in
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    setTimeout(() => { if (!touched) setMode('onera'); }, reduceMotion ? 0 : 1800);
  }, { threshold: 0.55 });
  io.observe(svg);
}

/* --------------------------------------------------------------------------
   Services: stacked cards — earlier cards shrink and dim as the next one
   slides over them (desktop, where the cards are sticky)
   -------------------------------------------------------------------------- */
function initServiceStack() {
  const cards = $$('#serviceStack .stack-card');
  if (!cards.length) return;
  const sticky = window.matchMedia('(min-width: 1024px) and (min-height: 800px)');
  let ticking = false;

  const update = () => {
    ticking = false;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!sticky.matches || !next || reduceMotion) {
        card.style.transform = '';
        card.style.setProperty('--dim', 0);
        return;
      }
      // how far the next card has travelled over this one (0 → 1)
      const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, 1 - gap / (window.innerHeight * 0.7)));
      card.style.transform = `scale(${(1 - p * 0.05).toFixed(4)})`;
      card.style.setProperty('--dim', (p * 0.55).toFixed(3));
    });
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* Showcases (Brand Identity + Website cards): cycle through real client work */
function initShowcases() {
  $$('[data-showcase]').forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const sets = $$('.brand-set', root);
    const MS = 5000;
    root.style.setProperty('--brand-ms', `${MS}ms`);
    let current = 0, timer = null, inView = false, hovering = false;

    const stop = () => { clearTimeout(timer); root.classList.remove('is-playing'); };
    const restart = () => {
      stop();
      if (reduceMotion || !inView || hovering) return;
      void root.offsetWidth; // restart the progress bar animation
      root.classList.add('is-playing');
      timer = setTimeout(() => show(current + 1), MS);
    };
    const show = (i, focus = false) => {
      current = (i + sets.length) % sets.length;
      tabs.forEach((t, k) => {
        const on = k === current;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        sets[k].classList.toggle('is-active', on);
        sets[k].setAttribute('aria-hidden', String(!on));
      });
      if (focus) tabs[current].focus();
      restart();
    };

    tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1, true); }
    });
    root.addEventListener('pointerenter', () => { hovering = true; stop(); });
    root.addEventListener('pointerleave', () => { hovering = false; restart(); });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; restart(); }, { threshold: 0.3 }).observe(root);
  });
}

/* --------------------------------------------------------------------------
   Selected work: case study galleries
   -------------------------------------------------------------------------- */
/* Brand guidelines: every slide of the PDF in brands case studies/, rendered
   by tools/extract-brands.py into assets/img/brands/<slug>/NN.webp (+ t/ thumbs) */
/* Slide order for a visitor with little time: the finished look first (brand
   summary, applications, corporate assets, visual elements, photography),
   then the system behind it (cover, overview, logo, colours, type), thank-you
   last. The moved sections' divider slides are left out. [first, last] are
   1-based slide numbers in the PDF (same structure in every deck). */
const BRANDS = {
  taakit: { title: 'Taakit Cosmetics', sector: 'Brand identity · Natural skincare', slides: 52,
    summary: 51, apps: [36, 50], corp: [26, 31], visual: [23, 24], photo: [33, 34], drop: [22, 25, 32, 35] },
  arxion: { title: 'Arxion Logistics', sector: 'Concept · Freight & delivery', slides: 55,
    summary: 54, apps: [36, 53], corp: [26, 31], visual: [23, 24], photo: [33, 34], drop: [22, 25, 32, 35] },
  etala: { title: 'Etlala Store', sector: 'Concept · Women’s fashion', slides: 38,
    summary: 37, apps: [32, 36], corp: [26, 27], visual: [23, 24], photo: [29, 30], drop: [22, 25, 28, 31] },
  zenox: { title: 'Zenox Fitness Center', sector: 'Brand identity · Gym & coaching', slides: 51,
    summary: 50, apps: [35, 49], corp: [26, 31], visual: [23, 24], photo: [33, 33], drop: [22, 25, 32, 34] },
};
const slidePath = (slug, n, thumb) => `assets/img/brands/${slug}/${thumb ? 't/' : ''}${String(n).padStart(2, '0')}.webp`;
const range = ([a, b]) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const slideOrder = (b) => {
  const front = [
    [[b.summary], 'Brand summary'], [range(b.apps), 'Applications'], [range(b.corp), 'Corporate assets'],
    [range(b.visual), 'Visual elements'], [range(b.photo), 'Photography'],
  ];
  const used = new Set([...front.flatMap(([n]) => n), ...b.drop, b.slides]);
  const rest = range([1, b.slides]).filter((n) => !used.has(n));
  return [...front.flatMap(([ns, label]) => ns.map((n) => [n, label])), ...rest.map((n) => [n, 'Brand system']), [b.slides, 'Thank you']];
};
const CASES = Object.fromEntries(Object.entries(BRANDS).map(([slug, b]) => [slug, {
  title: b.title, sector: b.sector,
  images: slideOrder(b).map(([n, label]) => [slidePath(slug, n), slidePath(slug, n, true), label]),
}]));

function initCaseGallery() {
  const dlg = $('#caseDialog');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const img = $('#caseImg'), cap = $('#caseCaption'), count = $('#caseCount'), thumbs = $('#caseThumbs');
  let data = null, i = 0;

  const render = () => {
    const [file, , text] = data.images[i];
    img.src = file;
    img.alt = `${data.title}: ${text}`;
    cap.textContent = text;
    count.textContent = `${i + 1} / ${data.images.length}`;
    $$('button', thumbs).forEach((t, k) => t.setAttribute('aria-current', String(k === i)));
    thumbs.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  const go = (d) => { i = (i + d + data.images.length) % data.images.length; render(); };

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-case]');
    if (!trigger) return;
    data = CASES[trigger.dataset.case];
    if (!data) return;
    i = 0;
    $('#caseTitle').textContent = data.title;
    $('#caseSector').textContent = data.sector;
    thumbs.innerHTML = data.images.map(([, thumb, text], k) =>
      `<button type="button" class="case-thumb" data-k="${k}" aria-label="${text}"><img src="${thumb}" alt="" loading="lazy"></button>`).join('');
    render();
    dlg.showModal();
    document.body.style.overflow = 'hidden';
  });
  thumbs.addEventListener('click', (e) => {
    const t = e.target.closest('[data-k]');
    if (t) { i = Number(t.dataset.k); render(); }
  });
  $$('.case-nav', dlg).forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.dir))));
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });
  // swipe on touch screens
  let sx = null;
  img.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  img.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    sx = null;
  });
  $('[data-close]', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // click on the backdrop
  dlg.addEventListener('close', () => { document.body.style.overflow = ''; });
}

/* --------------------------------------------------------------------------
   Work stages (01 Brand identity #work, 02 Websites #websites): tabs switch
   static panels; the stage takes the panel's theme (data-theme = CSS vars).
   Arrow keys, swipe, #<section>/<slug> links, click a swatch to copy its hex.
   Picking a brand in one stage moves the other stages to it too, and the
   choice is kept in sessionStorage. Each switch fires 'bx:change' on the root.
   -------------------------------------------------------------------------- */
function initBrandStage() {
  $$('[data-bx]').forEach(initStage);
}
function initStage(root) {
  const sectionId = root.closest('section').id;
  const stage = $('[data-bx-stage]', root);
  const tabs = $$('[data-bx-tab]', root);
  const panels = $$('[data-bx-panel]', root);
  const dots = $$('.bx-dots span', root);
  const slugs = tabs.map((t) => t.dataset.bxTab);
  let cur = 0;

  let auto = !reduceMotion; // rotate through the brands until the visitor takes over
  const markNext = () => tabs.forEach((t, j) => t.classList.toggle('is-next', auto && j === (cur + 1) % slugs.length));
  const stopAuto = () => { auto = false; root.classList.remove('is-playing', 'is-paused'); markNext(); };

  const show = (k, { focus = false, user = true } = {}) => {
    if (user) stopAuto();
    k = (k + slugs.length) % slugs.length;
    if (k === cur && !panels[k].hidden) return;
    const prev = panels[cur], next = panels[k];
    prev.hidden = true;
    prev.classList.remove('is-active', 'is-entering');
    next.hidden = false;
    next.classList.add('is-active');
    if (!reduceMotion) {
      next.classList.remove('is-entering');
      void next.offsetWidth; // restart the animation
      next.classList.add('is-entering');
    }
    stage.setAttribute('style', next.dataset.theme);
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === k)); t.tabIndex = j === k ? 0 : -1; });
    dots.forEach((d, j) => d.classList.toggle('is-on', j === k));
    if (focus) tabs[k].focus();
    cur = k;
    markNext();
    root.dispatchEvent(new CustomEvent('bx:change', { detail: { slug: slugs[k], panel: next } }));
    if (!user) return;
    try { sessionStorage.setItem('onera-brand', slugs[k]); } catch {}
    history.replaceState(null, '', `#${sectionId}/${slugs[k]}`);
    document.dispatchEvent(new CustomEvent('onera:brand', { detail: { slug: slugs[k], from: root } }));
  };

  // a brand picked in another stage: follow it quietly
  document.addEventListener('onera:brand', (e) => {
    if (e.detail.from === root) return;
    const k = slugs.indexOf(e.detail.slug);
    if (k < 0) return;
    stopAuto();
    show(k, { user: false });
  });
  // in-page links like #work/zenox ("See its brand"); handled here too because
  // the hash may already be the same (no hashchange then)
  document.addEventListener('click', (e) => {
    const a = e.target.closest(`a[href^="#${sectionId}/"]`);
    if (!a) return;
    const k = slugs.indexOf(a.getAttribute('href').split('/')[1]);
    if (k < 0) return;
    e.preventDefault();
    show(k);
    $(`#${sectionId}`).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  window.addEventListener('hashchange', () => {
    const slug = location.hash.match(new RegExp(`^#${sectionId}/([\\w-]+)`))?.[1];
    const k = slugs.indexOf(slug);
    if (k < 0) return;
    show(k);
    $(`#${sectionId}`).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // autoplay: the selected tab's bar fills (CSS), its animationend moves on.
  // Runs only while the stage is on screen; any click/key/swipe stops it.
  tabs.forEach((t) => $('.bx-tab-bar', t).addEventListener('animationend', () => {
    if (auto && root.classList.contains('is-playing') && t.getAttribute('aria-selected') === 'true') show(cur + 1, { user: false });
  }));
  if (auto) {
    new IntersectionObserver(([e]) => { if (auto) root.classList.toggle('is-playing', e.isIntersecting); }, { threshold: 0.35 }).observe(stage);
    stage.addEventListener('click', stopAuto);
    stage.addEventListener('focusin', stopAuto);
    markNext();
  }

  // preload the other brands' hero images once the section is near
  new IntersectionObserver((entries, io) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    panels.forEach((p) => $$('img[loading="lazy"]', p).forEach((img) => { new Image().src = img.currentSrc || img.src; }));
  }, { rootMargin: '400px' }).observe(root);

  tabs.forEach((t, j) => t.addEventListener('click', () => show(j)));
  $('[role="tablist"]', root).addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); show(cur + d, { focus: true }); }
    if (e.key === 'Home') { e.preventDefault(); show(0, { focus: true }); }
    if (e.key === 'End') { e.preventDefault(); show(slugs.length - 1, { focus: true }); }
  });

  // swipe on touch screens
  let sx = null, sy = null;
  stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });

  // click a swatch: copy its hex
  root.addEventListener('click', async (e) => {
    const sw = e.target.closest('[data-copy]');
    if (!sw) return;
    const out = $('.bx-copied', sw.closest('.bx-pal'));
    try { await navigator.clipboard.writeText(sw.dataset.copy); out.textContent = `· ${sw.dataset.copy} copied`; }
    catch { out.textContent = `· ${sw.dataset.copy}`; }
    clearTimeout(out._t);
    out._t = setTimeout(() => { out.textContent = ''; }, 1800);
  });

  // deep link #<section>/<slug>, else the last brand viewed this session
  const fromHash = location.hash.match(new RegExp(`^#${sectionId}/([\\w-]+)`))?.[1];
  let saved = null;
  try { saved = sessionStorage.getItem('onera-brand'); } catch {}
  const start = slugs.indexOf(fromHash || saved);
  if (start > 0) show(start, { user: false });
  if (fromHash) {
    stopAuto();
    if (start >= 0) document.dispatchEvent(new CustomEvent('onera:brand', { detail: { slug: slugs[start], from: root } }));
  }
  if (fromHash) requestAnimationFrame(() => $(`#${sectionId}`).scrollIntoView());
}

/* --------------------------------------------------------------------------
   02 Websites: the browser frame. A full-page screenshot scrolls itself while
   the stage is on screen; clicking it lets the visitor scroll (not on hover: a
   frame this big would trap the page scroll);
   page buttons jump to a section (data-at-d/-m = 0–1 of the page height);
   "Try" swaps in a screenshot of the site in use; desktop/phone toggle.
   Screenshots and positions come from tools/shot-demos.mjs.
   -------------------------------------------------------------------------- */
function initWebsites() {
  const root = $('[data-bx="websites"]');
  if (!root) return;
  let mode = window.matchMedia('(max-width: 639px)').matches ? 'm' : 'd';
  let panel = $('.bx-panel:not([hidden])', root);
  let onScreen = false, live = false, pauseUntil = 0, pos = 0, holdUntil = 0, last = 0;
  const SPEED = { d: 60, m: 70 }; // px per second, in screenshot pixels as displayed

  const els = () => ({
    frame: $('[data-wb-frame]', panel), view: $('[data-wb-view]', panel), shot: $('.wb-shot', panel),
    act: $('.wb-act', panel), pages: $$('.wb-page:not([data-act])', panel), tryBtn: $('[data-act]', panel),
  });
  const actOpen = () => !els().act.hidden;
  const setAct = (on) => {
    const { act, tryBtn } = els();
    if (on) act.src = act.dataset[mode];
    act.hidden = !on;
    tryBtn.classList.toggle('is-on', on);
    tryBtn.setAttribute('aria-pressed', String(on));
    markPage();
  };
  const markPage = () => {
    const { view, pages } = els();
    if (actOpen()) { pages.forEach((b) => b.classList.remove('is-on')); return; }
    const y = view.scrollTop + 12;
    let on = 0;
    pages.forEach((b, k) => { if (Number(b.dataset[`at${mode.toUpperCase()}`]) * view.scrollHeight <= y) on = k; });
    pages.forEach((b, k) => b.classList.toggle('is-on', k === on));
  };
  const apply = () => {
    const { frame, view, shot } = els();
    frame.classList.toggle('is-m', mode === 'm');
    $$('[data-wb-dev]', frame).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.wbDev === mode)));
    if (shot.getAttribute('src') !== shot.dataset[mode]) { shot.loading = 'eager'; shot.src = shot.dataset[mode]; }
    setAct(false);
    view.scrollTop = 0; pos = 0; holdUntil = performance.now() + 1500;
    markPage();
  };

  root.addEventListener('bx:change', (e) => { setAct(false); panel = e.detail.panel; apply(); });
  root.addEventListener('click', (e) => {
    const dev = e.target.closest('[data-wb-dev]');
    if (dev) { mode = dev.dataset.wbDev; $$('[data-wb-frame]', root).forEach((f) => f.classList.toggle('is-m', mode === 'm')); apply(); return; }
    const tryBtn = e.target.closest('[data-act]');
    if (tryBtn) { setAct(!actOpen()); return; }
    const page = e.target.closest('.wb-page');
    if (page) {
      const { view } = els();
      setAct(false);
      pauseUntil = performance.now() + 6000;
      view.scrollTo({ top: Number(page.dataset[`at${mode.toUpperCase()}`]) * view.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });
  $$('[data-wb-view]', root).forEach((view) => {
    view.addEventListener('scroll', () => { if (view === els().view) markPage(); }, { passive: true });
    // click / tap / Tab onto it = the visitor scrolls; leaving hands it back
    const setLive = (on) => { live = on; view.classList.toggle('is-live', on); pauseUntil = performance.now() + 1200; };
    view.addEventListener('focus', () => setLive(true));
    view.addEventListener('blur', () => setLive(false));
    view.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') view.blur(); });
    view.addEventListener('keydown', (e) => { if (e.key === 'Escape') view.blur(); });
  });

  // auto-scroll loop
  const tick = (now) => {
    const dt = Math.min(now - last, 64) / 1000; last = now;
    const { view } = els();
    if (onScreen && !live && !actOpen() && now > pauseUntil && now > holdUntil && view.scrollHeight > view.clientHeight) {
      if (Math.abs(view.scrollTop - pos) > 2) pos = view.scrollTop; // visitor scrolled: continue from there
      const max = view.scrollHeight - view.clientHeight;
      pos = Math.min(max, pos + SPEED[mode] * dt);
      view.scrollTop = pos;
      if (pos >= max - 1) { // bottom: pause, glide back up, pause
        holdUntil = now + 1800;
        setTimeout(() => { view.scrollTo({ top: 0, behavior: 'smooth' }); pos = 0; holdUntil = performance.now() + 2200; }, 1600);
      }
    }
    requestAnimationFrame(tick);
  };
  if (!reduceMotion) {
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) holdUntil = performance.now() + 900; }, { threshold: 0.2 }).observe($('[data-bx-stage]', root));
    requestAnimationFrame((t) => { last = t; tick(t); });
  }
  if (mode === 'm') apply(); else markPage();
}

/* --------------------------------------------------------------------------
   Pathways: bottleneck picker
   -------------------------------------------------------------------------- */
function initBottlenecks() {
  const group = $('#bottlenecks');
  if (!group) return;
  const result = $('#bneckResult');
  const cta = $('#bneckCta');
  group.addEventListener('click', (e) => {
    const b = e.target.closest('.bneck');
    if (!b) return;
    $$('.bneck', group).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const points = b.dataset.points.split('|').map((p) => `<li>${p}</li>`).join('');
    result.classList.add('is-set');
    result.innerHTML = `<div class="svc-panel p-4">
        <div class="flex items-center gap-3">
          <span class="icon-tile !h-10 !w-10"><svg class="h-5 w-5"><use href="#${b.dataset.icon}"/></svg></span>
          <div class="min-w-0">
            <p class="font-mono text-[11px] uppercase tracking-[.12em] text-glow">Plug in · ${b.dataset.module}</p>
            <p class="truncate font-medium text-white">${b.dataset.name}</p>
          </div>
        </div>
        <p class="mt-3 text-sm text-[#9cc5ff]">${b.dataset.promise}</p>
        <ul class="check-list mt-3 grid gap-1.5 text-sm text-zinc-200">${points}</ul>
      </div>`;
    cta.className = 'btn btn-primary w-full sm:w-auto';
    cta.dataset.need = b.dataset.need;
    cta.innerHTML = `Plug in piece ${b.dataset.module} <svg class="arrow h-4 w-4"><use href="#i-arrow"/></svg>`;
  });
}

/* --------------------------------------------------------------------------
   Intake form
   -------------------------------------------------------------------------- */
const pills = () => $$('#needPills .need-pill');
const FULL = 'Full Launchpad';

function syncPills() {
  const full = pills().find((p) => p.dataset.value === FULL);
  const fullOn = full.getAttribute('aria-pressed') === 'true';
  pills().forEach((p) => {
    if (p === full || 'addon' in p.dataset) return; // Care & Growth is monthly, not part of the Launchpad
    p.classList.toggle('is-included', fullOn);
    if (fullOn) p.setAttribute('aria-pressed', 'false');
  });
  $('#needHint').textContent = fullOn
    ? 'The Full Launchpad includes all four services.'
    : 'Select all that apply.';
}

function selectNeed(value) {
  const pill = pills().find((p) => p.dataset.value === value);
  if (!pill) return;
  if (value === FULL) pills().forEach((p) => p.setAttribute('aria-pressed', 'false'));
  else pills().find((p) => p.dataset.value === FULL).setAttribute('aria-pressed', 'false');
  pill.setAttribute('aria-pressed', 'true');
  syncPills();
}

/**
 * Sends the intake form.
 * Payload: { name, business, phone, email, needs: string[], details, lang, website, captcha, submittedAt, page }
 * (`website` is a hidden honeypot: humans leave it empty, spam bots fill it in)
 */
async function submitProject(payload) {
  if (!FORM_ENDPOINT) {
    await sleep(900);
    console.info('[ONERA] Intake form is not connected yet (set FORM_ENDPOINT in assets/js/main.js). Payload:', payload);
    return;
  }
  const res = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = new Error(`Request failed: ${res.status}`);
    err.status = res.status;
    throw err;
  }
}

/* reCAPTCHA: loaded only when the visitor gets near the form (keeps the first
   load fast), rendered in the page's current language and dark theme. */
const captcha = {
  id: null,
  loading: false,
  load(el) {
    if (this.loading || !RECAPTCHA_SITE_KEY) return;
    this.loading = true;
    window.oneraCaptchaReady = () => {
      this.id = window.grecaptcha.render(el, {
        sitekey: RECAPTCHA_SITE_KEY,
        theme: 'light',
        callback: () => el.dispatchEvent(new Event('captcha-change', { bubbles: true })),
        'expired-callback': () => el.dispatchEvent(new Event('captcha-change', { bubbles: true })),
      });
    };
    const s = document.createElement('script');
    const hl = document.documentElement.lang === 'fr' ? 'fr' : 'en';
    s.src = `https://www.google.com/recaptcha/api.js?onload=oneraCaptchaReady&render=explicit&hl=${hl}`;
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
  },
  token() { return this.id !== null && window.grecaptcha ? window.grecaptcha.getResponse(this.id) : ''; },
  reset() { if (this.id !== null && window.grecaptcha) window.grecaptcha.reset(this.id); },
};

function initForm() {
  const form = $('#intakeForm');
  if (!form) return;
  const success = $('#formSuccess');
  const btn = $('#submitBtn');
  const details = $('#f-details');
  const field = (n) => form.elements.namedItem(n);
  let attempted = false;

  const captchaEl = $('#captchaBox');
  if (captchaEl && RECAPTCHA_SITE_KEY) {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { captcha.load(captchaEl); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(form);
    form.addEventListener('focusin', () => captcha.load(captchaEl), { once: true });
    captchaEl.addEventListener('captcha-change', () => { if (attempted) validate(); });
  }

  $('#needPills').addEventListener('click', (e) => {
    const p = e.target.closest('.need-pill');
    if (!p) return;
    const v = p.dataset.value;
    if (p.classList.contains('is-included')) {
      selectNeed(v); // switching from the full bundle to a single module
    } else {
      p.setAttribute('aria-pressed', String(p.getAttribute('aria-pressed') !== 'true'));
      syncPills();
    }
    if (attempted) validate();
  });

  // Links elsewhere on the page that pre-select a need
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-need]');
    if (a) selectNeed(a.dataset.need);
  });

  const times = $$('#timePills button');
  times.forEach((t) => t.addEventListener('click', () => {
    const on = t.getAttribute('aria-pressed') === 'true';
    times.forEach((x) => x.setAttribute('aria-pressed', String(x === t && !on)));
  }));
  const bestTime = () => times.find((t) => t.getAttribute('aria-pressed') === 'true')?.dataset.value || '';

  const setError = (field, id, msg) => {
    const el = $('#' + id);
    el.textContent = msg || '';
    el.hidden = !msg;
    if (field) {
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) field.setAttribute('aria-describedby', id); else field.removeAttribute('aria-describedby');
    }
    return !msg;
  };

  const validate = () => {
    const name = field('name').value.trim();
    const business = field('business').value.trim();
    const phone = field('phone').value.trim();
    const email = field('email').value.trim();
    const phoneOk = /^\+?[\d\s().-]{7,20}$/.test(phone);
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    const needs = pills().filter((p) => p.getAttribute('aria-pressed') === 'true');

    const ok = [
      setError(field('name'), 'e-name', name.length < 2 ? 'Please enter your name.' : ''),
      setError(field('business'), 'e-business', !business ? 'Tell us your business name or idea.' : ''),
      setError(field('phone'), 'e-phone',
        phone && !phoneOk ? 'That number doesn\'t look right.' :
        !phone && !email ? 'Add a WhatsApp number or an email so we can reply.' : ''),
      setError(field('email'), 'e-email', email && !emailOk ? 'That email doesn\'t look right.' : ''),
      setError(null, 'e-needs', needs.length ? '' : 'Pick at least one option.'),
      setError(null, 'e-captcha', RECAPTCHA_SITE_KEY && !captcha.token() ? 'Please confirm you’re not a robot.' : ''),
    ].every(Boolean);
    return ok;
  };

  form.addEventListener('input', () => { if (attempted) validate(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    attempted = true;
    setError(null, 'e-submit', '');
    if (!validate()) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const payload = {
      name: field('name').value.trim(),
      business: field('business').value.trim(),
      phone: field('phone').value.trim(),
      email: field('email').value.trim(),
      needs: pills().filter((p) => p.getAttribute('aria-pressed') === 'true').map((p) => p.dataset.value),
      // sent inside the details, so the email and WhatsApp message show it too
      details: [bestTime() && `Best time to call: ${bestTime()}`, details.value.trim()].filter(Boolean).join('\n\n'),
      lang: document.documentElement.lang || 'en',
      website: field('website').value,
      captcha: captcha.token(),
      submittedAt: new Date().toISOString(),
      page: location.href,
    };

    btn.disabled = true;
    $('[data-label]', btn).textContent = 'Sending…';
    $('[data-icon]', btn).outerHTML = '<span class="spinner" data-icon></span>';

    try {
      await submitProject(payload);
      showSuccess(payload);
    } catch (err) {
      console.error(err);
      setError(null, 'e-submit', err.status === 403
        ? 'We couldn’t verify the robot check. Please tick the box again and resend.'
        : 'Something went wrong sending your details. Please try again, or message us on WhatsApp.');
    } finally {
      captcha.reset(); // a reCAPTCHA token can only be used once
      btn.disabled = false;
      $('[data-label]', btn).textContent = 'Book My Free Call';
      $('[data-icon]', btn).outerHTML = '<svg class="arrow h-4 w-4" data-icon><use href="#i-arrow"/></svg>';
    }
  });

  const showSuccess = (p) => {
    const first = p.name.split(/\s+/)[0];
    $('#successTitle').textContent = `Thanks, ${first}. Talk soon!`;
    $('#successText').textContent = `We'll contact you on ${p.phone || p.email} to set up your call.`;
    const msg = [
      'Hi ONERA, I just booked a free call:',
      `• Name: ${p.name}`,
      `• Business: ${p.business}`,
      `• Needs: ${p.needs.join(', ')}`,
      p.details ? `• Details: ${p.details}` : '',
    ].filter(Boolean).join('\n');
    $('#successWa').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    form.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  };

  $('#formReset').addEventListener('click', () => {
    form.reset();
    attempted = false;
    pills().forEach((p) => p.setAttribute('aria-pressed', 'false'));
    syncPills();
    times.forEach((t) => t.setAttribute('aria-pressed', 'false'));
    $$('.field-error', form).forEach((el) => { el.hidden = true; });
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    captcha.reset();
    success.hidden = true;
    form.hidden = false;
    field('name').focus();
  });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
function init() {
  initHeader();
  initHeroFallback();
  initReveal();
  initSpotlight();
  initSteps();
  initWhy();
  initJigsaw();
  initServiceStack();
  initShowcases();
  initCaseGallery();
  initBrandStage();
  initWebsites();
  initBottlenecks();
  initForm();
  $('#year').textContent = new Date().getFullYear();

  refreshThumbs();
  window.addEventListener('resize', refreshThumbs);
  document.fonts?.ready.then(refreshThumbs);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
