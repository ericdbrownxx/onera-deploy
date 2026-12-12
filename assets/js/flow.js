/* ==========================================================================
   "Be the customer" (#flow): a pretend order that plays a whole workflow.
   While it waits for the visitor, it looks alive: names type themselves into
   the field, the queued jobs glow in turn, the customer's chat shows "typing".
   Nothing is sent anywhere. Text is written here in English and French
   (T(en, fr)), because it is built from the visitor's own name.
   ========================================================================== */
(() => {
  const root = document.getElementById('flow');
  if (!root) return;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fr = () => document.documentElement.lang === 'fr';
  const T = (e, f) => (fr() ? f : e);
  const dh = root.dataset.cur === 'DH';
  const price = (dhs, pounds) => (dh ? `${dhs} DH` : `£${pounds}`);
  const name = () => $('flName').value.replace(/[^\p{L}' -]/gu, '').trim().slice(0, 24) || shown || 'Alex';
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

  // each job: icon, title, detail, then what it makes appear
  const BIZ = {
    store: () => ({
      logo: '🌿', shop: 'Taakit', pic: '<img src="demos/taakit/img/p-serum.webp" alt="" loading="lazy">',
      item: T('Daily face serum', 'Sérum visage'), price: price(249, 24), buy: T('Place test order', 'Passer la commande test'),
      jobs: [
        ['bag', T('Order saved', 'Commande enregistrée'), T('#1042 is in the system', 'N° 1042 dans le système')],
        ['wa', T('Customer confirmed', 'Client confirmé'), T('WhatsApp sent', 'WhatsApp envoyé'), { in: (n) => T(`Hi ${n}! Your order #1042 is confirmed. Thank you 🙏`, `Bonjour ${n} ! Votre commande n° 1042 est confirmée. Merci 🙏`) }],
        ['pin', T('Courier booked', 'Livreur réservé'), T('Arrives tomorrow', 'Livraison demain'), { in: () => T('🚚 On its way. It arrives tomorrow between 10:00 and 14:00.', '🚚 C’est parti. Livraison demain entre 10h et 14h.') }],
        ['bell', T('Owner alerted', 'Patron averti'), T('Nothing to do but pack', 'Il ne reste qu’à emballer'), { own: (n, p) => [T(`New order: ${p}`, `Nouvelle commande : ${p}`), T(`${n} paid. Courier comes at 17:00.`, `${n} a commandé. Le livreur passe à 17h.`)] }],
      ],
    }),
    clinic: () => ({
      logo: '🦷', shop: T('Smile Dental', 'Smile Dentaire'), pic: '<em>🦷</em>',
      item: T('Dental check-up', 'Contrôle dentaire'), price: T('Tue 10:30', 'Mar. 10h30'), buy: T('Book test visit', 'Réserver le rendez-vous test'),
      jobs: [
        ['calendar', T('Visit booked', 'Rendez-vous pris'), T('The slot is blocked', 'Le créneau est bloqué')],
        ['wa', T('Patient confirmed', 'Patient confirmé'), T('WhatsApp sent', 'WhatsApp envoyé'), { in: (n) => T(`Hi ${n}! You’re booked for Tuesday at 10:30.`, `Bonjour ${n} ! Votre rendez-vous est mardi à 10h30.`) }],
        ['clock', T('Reminder set', 'Rappel programmé'), T('Fewer no-shows', 'Moins d’absences'), { gap: T('The day before', 'La veille'), in: (n) => T(`See you tomorrow at 10:30, ${n}. Need to move it? Just reply.`, `À demain 10h30, ${n}. Un empêchement ? Répondez ici.`) }],
        ['bell', T('Dentist alerted', 'Dentiste averti'), T('The diary is up to date', 'L’agenda est à jour'), { own: (n) => [T('New patient', 'Nouveau patient'), T(`${n}, Tuesday 10:30. File created.`, `${n}, mardi 10h30. Dossier créé.`)] }],
      ],
    }),
    food: () => ({
      logo: '🍝', shop: 'Trattoria Nonna', pic: '<em>🍝</em>',
      item: T('Table for two', 'Table pour deux'), price: T('Tonight 20:00', 'Ce soir 20h'), buy: T('Book test table', 'Réserver la table test'),
      jobs: [
        ['calendar', T('Table reserved', 'Table réservée'), T('Table 7, by the window', 'Table 7, près de la fenêtre')],
        ['wa', T('Guest confirmed', 'Client confirmé'), T('WhatsApp sent', 'WhatsApp envoyé'), { in: (n) => T(`Ciao ${n}! Table for two, tonight at 20:00. See you soon.`, `Ciao ${n} ! Table pour deux, ce soir à 20h. À bientôt.`) }],
        ['slides', T('Menu shared', 'Menu envoyé'), T('Guests arrive hungry', 'Le client arrive décidé'), { in: () => T('📖 Here’s tonight’s menu. Any allergies? Just reply.', '📖 Voici le menu du soir. Des allergies ? Répondez ici.') }],
        ['bell', T('Kitchen alerted', 'Cuisine avertie'), T('The floor plan is updated', 'Le plan de salle est à jour'), { own: (n) => [T('New table: 20:00', 'Nouvelle table : 20h'), T(`${n}, two guests, table 7.`, `${n}, deux couverts, table 7.`)] }],
      ],
    }),
  };
  const review = () => ['star', T('Review requested', 'Avis demandé'), T('Scheduled for later', 'Programmé pour plus tard'),
    { gap: T('3 days later', '3 jours plus tard'), in: (n) => T(`How was it, ${n}? Tap a star.`, `Alors ${n}, c’était comment ? Touchez une étoile.`), stars: true }];

  let biz = 'store', cfg, run = 0, shown = '';
  const NAMES = ['Sara', 'Yassine', 'Emma', 'Omar', 'Lina', 'Adam'];

  /* ---------- drawing ---------- */
  function bubble(text, out) {
    const d = document.createElement('div');
    d.className = `wa-b ${out ? 'wa-out' : 'wa-in'} fl-pop`;
    d.textContent = text;
    const t = document.createElement('span');
    t.className = 'wa-t';
    t.textContent = new Date().toTimeString().slice(0, 5);
    d.append(t);
    return add(d);
  }
  function add(el) {
    const c = $('flChat');
    c.append(el);
    c.scrollTo({ top: c.scrollHeight, behavior: calm ? 'auto' : 'smooth' });
    return el;
  }
  function gap(text) {
    const d = document.createElement('p');
    d.className = 'fl-gap fl-pop';
    d.textContent = text;
    add(d);
  }
  function alert(title, text) {
    const a = $('flAlert');
    a.classList.remove('is-on');
    void a.offsetWidth;
    a.querySelector('b').textContent = title;
    a.querySelector('p > span').textContent = text;
    a.classList.add('is-on');
  }
  function beam(id) {
    const b = $(id);
    b.classList.remove('is-go');
    void b.offsetWidth;
    b.classList.add('is-go');
  }
  const status = (text, done, total) => {
    $('flStatus').textContent = text;
    $('flCount').textContent = `${done}/${total}`;
    $('flProg').style.width = `${(done / total) * 100}%`;
  };
  function reset() {
    run++;
    root.dataset.state = 'idle';
    cfg = BIZ[biz]();
    cfg.jobs.push(review());
    for (const b of root.querySelectorAll('[data-biz]')) b.setAttribute('aria-pressed', b.dataset.biz === biz);
    $('flPic').innerHTML = cfg.pic;
    $('flItem').textContent = cfg.item;
    $('flPrice').textContent = cfg.price;
    $('flBuy').querySelector('span').textContent = cfg.buy;
    $('flBuy').disabled = false;
    $('flLogo').textContent = cfg.logo;
    $('flShop').textContent = cfg.shop;
    $('flSub').textContent = T('online', 'en ligne');
    $('flSteps').innerHTML = cfg.jobs.map(([i, t, d], k) => `<li style="--i:${k}"><i>${icon(i)}</i><p><b>${t}</b><span>${d}</span></p><span class="fl-st">${icon('check')}<time>${T('Queued', 'En attente')}</time></span></li>`).join('');
    status(T('Waiting for your order…', 'En attente de votre commande…'), 0, cfg.jobs.length);
    const empty = document.createElement('div');
    empty.className = 'fl-empty';
    empty.innerHTML = `<p>${T('Messages to the customer land here.', 'Les messages au client arrivent ici.')}</p><div class="fl-dots" aria-hidden="true"><i></i><i></i><i></i></div>`;
    $('flChat').replaceChildren(empty);
    $('flAlert').classList.remove('is-on');
    $('flEnd').hidden = true;
  }

  /* ---------- while waiting: names type themselves into the field ---------- */
  let seen = false, typer = 0;
  const input = $('flName');
  async function typeNames() {
    const me = ++typer;
    for (let k = 0; ; k = (k + 1) % NAMES.length) {
      const nm = NAMES[k];
      for (let i = 1; i <= nm.length; i++) { if (!idle(me)) return; input.placeholder = nm.slice(0, i); await wait(110); }
      shown = nm;
      await wait(1600);
      for (let i = nm.length - 1; i >= 0; i--) { if (!idle(me)) return; input.placeholder = nm.slice(0, i); await wait(55); }
      await wait(350);
    }
  }
  const idle = (me) => me === typer && seen && root.dataset.state === 'idle' && !input.value && document.activeElement !== input;
  const restType = () => { typer++; input.placeholder = shown || 'Alex'; if (seen && !calm) wait(900).then(() => { if (seen && !input.value && document.activeElement !== input) typeNames(); }); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; restType(); }, { threshold: 0.2 }).observe(root);
  input.addEventListener('focus', restType);
  input.addEventListener('blur', restType);

  /* ---------- the run ---------- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function go() {
    reset();
    const me = run, n = name(), t0 = performance.now(), secs = () => ((performance.now() - t0) / 1000).toFixed(1);
    const num = (s) => (fr() ? s.replace('.', ',') : s);
    root.dataset.state = 'run';
    $('flBuy').disabled = true;
    if (innerWidth < 1024) $('flSteps').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    $('flChat').replaceChildren();
    beam('flBeam1');
    const lis = [...$('flSteps').children], total = lis.length;
    status(T('Order received', 'Commande reçue'), 0, total);
    await wait(calm ? 0 : 450);
    for (let i = 0; i < total; i++) {
      if (me !== run) return;
      const fx = cfg.jobs[i][3] || {};
      lis[i].classList.add('is-now');
      lis[i].querySelector('time').textContent = T('Working…', 'En cours…');
      status(cfg.jobs[i][1] + '…', i, total);
      await wait(calm ? 300 : 800);
      if (me !== run) return;
      lis[i].classList.replace('is-now', 'is-done');
      lis[i].querySelector('time').textContent = `${num(secs())} s`;
      status(cfg.jobs[i][1], i + 1, total);
      if (fx.in || fx.own || fx.stars) beam('flBeam2');
      await wait(calm ? 0 : 250);
      if (me !== run) return;
      if (fx.gap) gap(fx.gap);
      if (fx.in) bubble(fx.in(n));
      if (fx.own) alert(...fx.own(n, cfg.price));
      if (fx.stars) stars(n, me);
      await wait(calm ? 0 : 150);
    }
    if (me !== run) return;
    status(T('All done. Nobody lifted a finger.', 'Terminé. Personne n’a levé le petit doigt.'), total, total);
    $('flScore').innerHTML = [[total, T('jobs done', 'tâches faites')], [0, T('people needed', 'personne requise')], [num(secs()), T('seconds', 'secondes')]]
      .map(([v, l]) => `<p><b>${v}</b><span>${l}</span></p>`).join('');
    $('flEnd').hidden = false;
    root.dataset.state = 'done';
    $('flBuy').disabled = false;
    if (innerWidth < 1024) { // one column: the messages are further down
      await wait(1200);
      if (me === run) root.querySelector('.fl-out').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function stars(n, me) {
    const d = document.createElement('div');
    d.className = 'fl-stars fl-pop';
    for (let i = 1; i <= 5; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '★';
      b.setAttribute('aria-label', T(`${i} out of 5`, `${i} sur 5`));
      b.onclick = async () => {
        if (d.dataset.done) return;
        d.dataset.done = 1;
        [...d.children].forEach((x, k) => x.classList.toggle('on', k < i));
        bubble('⭐'.repeat(i), true);
        await wait(900);
        if (me !== run) return;
        bubble(T(`Thank you, ${n}! Would you post it on Google too? It takes 10 seconds.`, `Merci ${n} ! Vous le partagez aussi sur Google ? 10 secondes suffisent.`));
        alert(T(`New review: ${i} out of 5`, `Nouvel avis : ${i} sur 5`), T(`From ${n}, just now.`, `De ${n}, à l’instant.`));
      };
      d.append(b);
    }
    add(d);
  }

  $('flForm').addEventListener('submit', (e) => { e.preventDefault(); document.activeElement.blur(); go(); });
  $('flAgain').addEventListener('click', go);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-biz]');
    if (b) { biz = b.dataset.biz; reset(); }
  });
  window.addEventListener('onera:lang', reset);
  reset();
})();
