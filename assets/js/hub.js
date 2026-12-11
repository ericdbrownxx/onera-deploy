/* ==========================================================================
   "Your whole business on one screen" (#hub): a dashboard that plays by itself,
   with the connected tools around it. Four businesses (BIZ), five stories (QUEUE).
   A story = a list of steps { cap, tools, keys, ms, fx }:
     cap   the sentence shown above, as [English, French]
     tools [[name, 'in' | 'out'], …] tools that light up
     keys  the parts of the dashboard in the spotlight (data-k)
     ms    how long the step stays (STEP if left out)
     fx    what changes
   All numbers and names are made up.
   ========================================================================== */
(() => {
  const root = document.getElementById('hub');
  if (!root) return;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fr = () => document.documentElement.lang === 'fr';
  const T = (e, f) => (fr() ? f : e);
  const dh = root.dataset.cur === 'DH';
  const num = (n) => Math.round(n).toLocaleString(fr() ? 'fr-FR' : 'en-GB');
  const money = (n) => (dh ? `${num(n * 10)} DH` : `£${num(n)}`);
  const pct = (n) => `${Math.round(n)}%`;
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const DOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 6h14M5 12h14M5 18h8"/></svg>';
  const PRICE = 129, IMG = 'assets/img/hub/bag-';
  // pace, in milliseconds
  const STEP = 1750, SPARK = 350, HOLD = 2200, START = 450;

  /* ---------- building blocks ---------- */
  let kpis = {};
  const kpi = (k, label, v, f = num) => { kpis[k] = { v, f }; return `<div class="hb-kpi" data-k="${k}"><span>${label}</span><b data-n="${k}">${f(v)}</b><em></em></div>`; };
  const panel = (k, title, ic, body, cls = '') => `<div class="hb-panel hb-${k} ${cls}" data-k="${k}"><p class="hb-h">${ic ? icon(ic) : DOC}${title}</p>${body}</div>`;
  const hero = (k, title, ic, body) => panel(k, title, ic, body, 'hb-hero');
  const bar = (name, v, p, cls = '') => `<div class="hb-row ${cls}"><p><span>${name}</span><b>${v}</b></p><i><u style="width:${p}%"></u></i></div>`;
  // a line with a coloured status: ok (green), wait (amber), or plain
  const line = (name, v, status, kind = '', cls = '') => `<div class="hb-line ${cls}"><span>${name}</span><b>${v}</b><em class="${kind}">${status}</em></div>`;
  const ship = (name, n, txt, cls = '') => `<div class="hb-ship ${cls}"><p><span>${name}</span><em>${txt}</em></p><i>${[0, 1, 2].map((x) => `<u class="${x < n ? 'on' : ''}"></u>`).join('')}</i></div>`;
  const board = (tops, panels) => `<div class="hb-day"><div class="hb-kpis">${tops.join('')}</div><div class="hb-panels">${panels.join('')}</div></div>`;
  const paid = () => T('Paid', 'Payée'), due = () => T('Due', 'À payer');

  // count from one number to another
  function tween(from, to, fn, ms = 600) {
    if (calm) { fn(to); return; }
    const id = run, t0 = performance.now();
    const f = (t) => {
      if (id !== run) return;
      const k = Math.max(0, Math.min(1, (t - t0) / ms));
      fn(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  function add(k, by, warn) {
    const o = kpis[k], el = $(`[data-n="${k}"]`), from = o.v, to = o.v = from + by;
    tween(from, to, (v) => { el.textContent = o.f(v); });
    const em = el.nextElementSibling, n = Math.abs(by);
    em.textContent = (by < 0 ? '−' : '+') + (o.f === money ? money(n) : o.f === pct ? pct(n) : n);
    em.className = `is-on${warn ? ' warn' : ''}`;
  }
  function type(el, text, ms) {
    if (calm) { el.textContent = text; return; }
    tween(0, text.length, (n) => { el.textContent = text.slice(0, Math.round(n)); }, ms);
  }
  const unfold = (k) => { $(`.hb-${k} .js-new`).classList.remove('is-in'); const o = $(`.hb-${k} .js-old`); if (o) o.classList.add('is-in'); };
  const status = (sel, text, kind) => { const e = $(sel); e.textContent = text; e.className = kind; };

  /* ---------- 1. shop ---------- */
  let series;
  const DAYS = () => T('Mon Tue Wed Thu Fri Sat Today', 'Lun Mar Mer Jeu Ven Sam Auj.').split(' ');
  function chart() {
    const W = 600, H = 140, y = (v) => H - 6 - (v / 5400) * (H - 16), x = (i) => (i / 6) * W;
    const path = (a) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('');
    $('.hb-plot .in').setAttribute('d', path(series.in));
    $('.hb-plot .ou').setAttribute('d', path(series.out));
    $('.hb-plot .ar').setAttribute('d', `${path(series.in)}L${W} ${H}L0 ${H}Z`);
    $('.hb-plot s').style.top = `${(y(series.in[6]) / H) * 100}%`;
  }
  function rise(which, by) {
    const a = series[which], last = a[6];
    tween(last, last + by, (v) => { a[6] = v; chart(); });
  }
  const dayHtml = () => board([
    kpi('revenue', T('Revenue', 'Revenus'), 4820, money), kpi('expenses', T('Expenses', 'Dépenses'), 1640, money),
    kpi('orders', T('Orders', 'Commandes'), 63), kpi('clients', 'Clients', 1208),
  ], [
    hero('chart', T('Money in and out', 'Trésorerie'), 'chart', `<p class="hb-leg"><span>${T('In', 'Entrées')}</span><span>${T('Out', 'Sorties')}</span></p>
      <div class="hb-plot"><svg viewBox="0 0 600 140" preserveAspectRatio="none"><path class="ar"/><path class="ou"/><path class="in"/></svg><s></s></div>
      <p class="hb-days">${DAYS().map((d) => `<span>${d}</span>`).join('')}</p>`),
    panel('sellers', T('Sellers', 'Vendeurs'), 'star', bar('Adam', money(1240), 72, 'js-adam') + bar('Lina', money(980), 57) + bar('Omar', money(760), 44)),
    panel('stock', 'Stock', 'layers', bar(T('Leather bag', 'Sac en cuir'), '6', 24, 'js-bag') + bar(T('Belt', 'Ceinture'), '48', 70) + bar(T('Wallet', 'Portefeuille'), '61', 88)),
    panel('invoices', T('Invoices', 'Factures'), '', line('Leila', money(PRICE), paid(), 'ok', 'js-new is-in') + line('Hotel Riad', money(840), due(), 'wait') + line('Sofia', money(95), paid(), 'ok') + line('Karim', money(210), paid(), 'ok', 'js-old')),
    panel('ships', T('Deliveries', 'Livraisons'), 'pin', ship('Leila', 1, T('Courier booked', 'Livreur réservé'), 'js-new is-in') + ship('Sofia', 2, T('On the way', 'En route')) + ship('Karim', 3, T('Delivered', 'Livré')) + ship('Nadia', 3, T('Delivered', 'Livré'), 'js-old')),
  ]).replace(/<\/div>$/, `<div class="hb-toast"><img src="${IMG}studio.webp" alt=""><p><b>${T('New order', 'Nouvelle commande')}</b><span>Leila · ${T('Leather bag', 'Sac en cuir')} · ${money(PRICE)}</span></p></div></div>`);
  const photoHtml = () => `
    <div class="hb-photo" data-view="phone">
      <div class="hb-phone"><div class="phone"><div class="phone-notch"></div><div class="phone-screen">
        <div class="hb-cam"><img src="${IMG}raw.webp" alt=""><i class="hb-frame"></i><i class="hb-shot"></i></div>
        <div class="hb-review"><img src="${IMG}studio.webp" alt=""><p><b>${T('Ready to publish?', 'On publie ?')}</b><span>${T('Leather shoulder bag', 'Sac besace en cuir')} · ${money(PRICE)}</span><em class="hb-ok">${T('Approve', 'Valider')}</em></p></div>
        <div class="hb-flash"></div>
      </div></div></div>
      <ol class="hb-jobs">
        <li>${icon('refresh')}<span>${T('Photo cleaned', 'Photo retouchée')}</span></li>
        <li>${DOC}<span>${T('Text written', 'Texte rédigé')}</span></li>
        <li>${icon('chart')}<span>${T('Price set', 'Prix proposé')}</span></li>
        <li>${icon('web')}<span>${T('Published', 'En ligne')}</span></li>
      </ol>
      <div class="hb-page">
        <p class="hb-url"><i></i><i></i><i></i><span>${T('yourshop.com', 'votreboutique.com')}</span><em>${T('Draft', 'Brouillon')}</em></p>
        <div class="hb-pbody">
          <div class="hb-shots">
            <div class="hb-big"><img src="${IMG}raw.webp" alt=""><img class="hb-clean" src="${IMG}studio.webp" alt=""><i class="hb-scan"></i></div>
            <div class="hb-thumbs"><img src="${IMG}studio.webp" alt=""><img src="${IMG}life.webp" alt=""><img class="zoom" src="${IMG}studio.webp" alt=""></div>
          </div>
          <div class="hb-txt"><p class="hb-title"></p><p class="hb-price">${money(PRICE)}</p><p class="hb-desc"></p><p class="hb-add">${T('Add to basket', 'Ajouter au panier')}</p></div>
        </div>
      </div>
    </div>`;
  const job = (i) => $$('.hb-jobs li')[i].classList.add('is-on');
  const view = (v) => { $('.hb-photo').dataset.view = v; };
  const mark = (c) => $('.hb-photo').classList.add(c);

  /* ---------- 2. restaurant ---------- */
  const stars = (n) => '★'.repeat(n);
  // [seats, guest]
  const PLAN = [[2, 'Sofia'], [4], [2, 'Omar'], [6, 'Riad'], [4, 'Hind'], [2], [4, '', 'js-seat'], [2, 'Yann'], [4, 'Dina'], [6], [2, 'Ali'], [4, 'Maya']];
  const foodHtml = () => board([
    kpi('revenue', T('Sales tonight', 'Ventes du soir'), 2180, money), kpi('tables', T('Tables booked', 'Tables réservées'), 14, (v) => `${Math.round(v)} / 20`),
    kpi('cost', T('Food cost', 'Coût matière'), 28, pct), kpi('rating', T('Rating', 'Note'), 4.7, (v) => v.toFixed(1).replace('.', fr() ? ',' : '.')),
  ], [
    hero('floor', T('Tables tonight', 'Tables ce soir'), 'table', `<div class="hb-plan">${PLAN.map(([s, g, c], i) => `<div class="s${s} ${g ? 'on' : ''} ${c || ''}"><b>${i + 1}</b><span>${g || (s > 2 ? T(`${s} seats`, `${s} places`) : '')}</span></div>`).join('')}</div>`),
    panel('kitchen', T('Kitchen', 'Cuisine'), 'bell', line(T('Table 7', 'Table 7'), '20:00', T('4 guests', '4 couverts'), 'ok', 'js-new is-in') + line('Table 3', '19:30', T('Cooking', 'En cuisson'), 'wait') + line('Table 11', '19:45', T('2 guests', '2 couverts')) + line('Table 1', '19:15', T('Served', 'Servie'), '', 'js-old')),
    panel('stock', T('Ingredients', 'Ingrédients'), 'layers', bar(T('Lamb', 'Agneau'), '9 kg', 42, 'js-lamb') + bar(T('Tomatoes', 'Tomates'), '22 kg', 78) + bar(T('Mint', 'Menthe'), '3 kg', 60)),
    panel('staff', T('Staff', 'Équipe'), 'headset', line('Adam', T('Kitchen', 'Cuisine'), T('Here', 'Présent'), 'ok') + line('Lina', T('Room', 'Salle'), T('Here', 'Présente'), 'ok') + line('Omar', T('Room', 'Salle'), '20:00', 'wait')),
    panel('reviews', T('Reviews', 'Avis'), 'star', line('Leila', stars(5), T('New', 'Nouveau'), 'ok', 'js-new is-in') + line('Hugo', stars(5), T('Replied', 'Répondu')) + line('Salma', stars(4), T('Replied', 'Répondu')) + line('Ben', stars(5), T('Replied', 'Répondu'), '', 'js-old')),
  ]);

  /* ---------- 3. clinic ---------- */
  const HOURS = ['9:00', '10:00', '11:00', '12:00', '14:00', '15:00'];
  const AGENDA = () => [
    ['Dr Amal', ['Hind', 'Karim', '', 'Dina', 'Yann', 'Ali']],
    ['Sami', ['Nadia', 'Sofia', 'Hugo', '', 'Rita', 'Omar']],
    ['Yasmine', ['Lina', '', 'Salma', 'Ines', 'Noah', '']],
  ];
  const careHtml = () => board([
    kpi('visits', T('Appointments', 'Rendez-vous'), 14), kpi('revenue', T('Revenue today', 'Revenus du jour'), 1460, money),
    kpi('noshow', T('No-shows', 'Absences'), 1), kpi('back', T('Return rate', 'Fidélité'), 72, pct),
  ], [
    hero('agenda', T('Today’s diary', 'Agenda du jour'), 'calendar', `<div class="hb-slots"><p></p>${HOURS.map((h) => `<p>${h}</p>`).join('')}${AGENDA().map(([who, list], r) => `<p>${who}</p>${list.map((n, i) => `<u class="${n ? 'on' : ''} ${r === 1 && i === 2 ? 'js-slot' : ''}">${n}</u>`).join('')}`).join('')}</div>`),
    panel('waiting', T('Waiting list', 'Liste d’attente'), 'clock', line('Leila', '11:00', T('Waiting', 'Attend'), '', 'js-wait') + line('Maya', '14:00', T('Waiting', 'Attend')) + line('Tom', '15:00', T('Waiting', 'Attend'))),
    panel('remind', T('Reminders', 'Rappels'), 'bell', line('Leila', '11:00', T('Sent', 'Envoyé'), 'ok', 'js-new is-in') + line('Rita', '14:00', T('Confirmed', 'Confirmé'), 'ok') + line('Yann', '14:00', T('Confirmed', 'Confirmé'), 'ok') + line('Ali', '15:00', T('Sent', 'Envoyé'), 'ok', 'js-old')),
    panel('file', T('Client file', 'Dossier client'), 'headset', `<div class="hb-person"><i>H</i><p><b>Hugo</b><span>${T('11:00 with Sami', '11h avec Sami')}</span></p></div>` + line(T('Visits', 'Visites'), '', '2', 'plain js-v') + line(T('Last time', 'Dernière visite'), '', T('3 May', '3 mai'), 'plain js-d')),
    panel('bills', T('Payments', 'Paiements'), '', line('Leila', money(85), paid(), 'ok', 'js-new is-in') + line('Nadia', money(60), paid(), 'ok') + line('Karim', money(140), paid(), 'ok') + line('Hind', money(45), paid(), 'ok', 'js-old')),
  ]);

  /* ---------- 4. accounting ---------- */
  const vat = () => T('VAT', 'TVA');
  const firmHtml = () => board([
    kpi('deadlines', T('Due this week', 'À rendre'), 6), kpi('missing', T('Missing papers', 'Pièces absentes'), 9),
    kpi('hours', T('Hours billed', 'Heures facturées'), 148), kpi('collect', T('Still to collect', 'À encaisser'), 4200, money),
  ], [
    hero('files', T('Client files', 'Dossiers clients'), 'layers', [
      ['Atlas Foods', `${vat()} · ${T('due Friday', 'vendredi')}`, 88, T('1 missing', '1 pièce manque'), 'wait', 'js-atlas'],
      ['Riad Hotels', `${vat()} · ${T('due Friday', 'vendredi')}`, 100, T('Ready', 'Prêt'), 'ok', ''],
      ['Studio Nord', T('Year end', 'Bilan'), 45, T('3 missing', '3 pièces manquent'), 'wait', ''],
      ['Bloom', T('Payroll', 'Paie'), 100, T('Ready', 'Prêt'), 'ok', ''],
    ].map(([n, w, p, s, k, c]) => `<div class="hb-case ${c}"><b>${n}</b><span>${w}</span><i><u style="width:${p}%"></u></i><em class="${k}">${s}</em></div>`).join('')),
    panel('doc', T('AI reading', 'Lecture IA'), 'zap', `<div class="hb-read"><div class="hb-ticket"><b>CAFÉ ATLAS</b><i></i><i></i><i></i><u></u><s></s></div><dl>${[[T('Shop', 'Magasin'), 'Café Atlas'], ['Date', T('4 June', '4 juin')], ['Total', money(48)], [vat(), money(8)]].map(([a, b]) => `<dt>${a}</dt><dd data-v="${b}"></dd>`).join('')}</dl></div>`),
    panel('inbox', T('Documents in', 'Pièces reçues'), 'mail', line('Atlas Foods', '', T('Receipt', 'Reçu'), 'ok', 'js-new is-in') + line('Bloom', '', T('Filed', 'Classé')) + line('Riad Hotels', '', T('Filed', 'Classé')) + line('Studio Nord', '', T('Filed', 'Classé'), '', 'js-old')),
    panel('team', T('Team hours', 'Heures de l’équipe'), 'clock', bar('Amal', '38 h', 90) + bar('Yassine', '34 h', 80) + bar('Claire', '29 h', 68)),
    panel('bills', T('Your invoices', 'Vos factures'), '', line('Studio Nord', money(840), T('Late', 'En retard'), 'wait', 'js-late') + line('Bloom', money(320), paid(), 'ok') + line('Riad Hotels', money(1150), paid(), 'ok')),
  ]);

  /* ---------- the businesses and their stories ---------- */
  const PAY = dh ? 'paypal' : 'stripe', BOOKS = dh ? 'odoo' : 'xero';
  const BIZ = {
    shop: {
      name: ['Shop', 'Boutique'], title: ['Your shop', 'Votre boutique'],
      left: ['shopify', PAY, 'instagram', 'googlecalendar'], right: ['dhl', 'whatsapp', 'gmail', BOOKS],
      stories: {
        day: {
          name: ['An order comes in', 'Une commande arrive'], sub: ['Today', 'Aujourd’hui'], html: dayHtml,
          init() { series = { in: [3100, 3600, 3300, 4100, 3900, 4600, 4820], out: [1500, 1300, 1750, 1500, 1900, 1600, 1640] }; chart(); },
          done: ['All done in seconds. Nobody lifted a finger.', 'Tout est fait en quelques secondes. Sans personne.'],
          steps: [
            { cap: ['A customer orders on your website.', 'Un client commande sur votre site.'], tools: [['shopify', 'in']], keys: ['orders', 'clients'], fx() { $('.hb-toast').classList.add('is-on'); add('orders', 1); add('clients', 1); } },
            { cap: ['The payment lands. The right seller gets the credit.', 'Le paiement arrive, attribué au bon vendeur.'], tools: [[PAY, 'in']], keys: ['chart', 'revenue', 'sellers'], fx() {
              add('revenue', PRICE);
              rise('in', PRICE * 3); // ×3 so the rise shows at this size
              const r = $('.js-adam');
              tween(1240, 1240 + PRICE, (v) => { r.querySelector('b').textContent = money(v); });
              r.querySelector('u').style.width = '84%';
              r.classList.add('is-hot');
            } },
            { cap: ['Stock runs low, so it reorders by itself.', 'Le stock baisse : il recommande tout seul.'], tools: [['gmail', 'out']], keys: ['stock', 'expenses'], ms: 2200, fx() {
              $('.hb-toast').classList.remove('is-on');
              const r = $('.js-bag');
              r.classList.add('is-low');
              r.querySelector('b').textContent = T('5 left', 'Reste 5');
              r.querySelector('u').style.width = '18%';
              later(850, () => { r.classList.add('is-hot'); r.querySelector('b').textContent = T('+20 ordered', '+20 en route'); add('expenses', 600); rise('out', 600); });
            } },
            { cap: ['The invoice is written, paid and filed.', 'La facture est créée, payée et classée.'], tools: [[BOOKS, 'out']], keys: ['invoices'], fx() { unfold('invoices'); } },
            { cap: ['The courier is booked and it’s in your calendar.', 'Le livreur est réservé et noté dans votre agenda.'], tools: [['dhl', 'out'], ['googlecalendar', 'out']], keys: ['ships'], fx() { unfold('ships'); } },
            { cap: ['The customer gets the delivery date on WhatsApp.', 'Le client reçoit la date de livraison sur WhatsApp.'], tools: [['whatsapp', 'out']], keys: ['ships'], fx() { const e = $('.hb-ships .js-new'); e.classList.add('is-hot'); e.querySelector('em').textContent = T('Customer told', 'Client prévenu'); } },
          ],
        },
        photo: {
          name: ['Sell something new with one photo', 'Vendre un produit avec une photo'], sub: ['New product', 'Nouveau produit'], html: photoHtml,
          done: ['One photo, one tap, and it’s on sale.', 'Une photo, un clic, et c’est en vente.'],
          steps: [
            { cap: ['You take one photo of the product.', 'Vous prenez une photo du produit.'], ms: 1500, fx() { view('phone'); later(600, () => mark('is-shot')); } },
            { cap: ['AI cleans it up and creates more photos.', 'L’IA la retouche et crée d’autres photos.'], ms: 2300, fx() { view('page'); mark('is-clean'); later(1400, () => job(0)); } },
            { cap: ['It writes the name and the description.', 'Elle écrit le nom et la description.'], ms: 2300, fx() {
              mark('is-text');
              type($('.hb-title'), T('Leather shoulder bag', 'Sac besace en cuir'), 500);
              later(500, () => type($('.hb-desc'), T('Soft tan leather, a brass buckle and room for your whole day.', 'Cuir souple couleur miel, boucle en laiton, et de la place pour toute la journée.'), 1000));
              later(1600, () => job(1));
            } },
            { cap: ['It suggests a price that leaves you a profit.', 'Elle propose un prix qui vous laisse une marge.'], ms: 1500, fx() { mark('is-price'); later(400, () => job(2)); } },
            { cap: ['You check it and tap approve.', 'Vous vérifiez et vous validez.'], ms: 1900, fx() { view('phone'); mark('is-ask'); later(950, () => { mark('is-ok'); $('.hb-ok').textContent = T('Approved', 'Validé'); }); } },
            { cap: ['It’s live in your shop and posted on Instagram.', 'C’est en ligne, et publié sur Instagram.'], tools: [['shopify', 'out'], ['instagram', 'out']], fx() { view('page'); later(250, () => { mark('is-live'); $('.hb-url em').textContent = T('Live', 'En ligne'); job(3); }); } },
          ],
        },
      },
    },
    food: {
      name: ['Restaurant', 'Restaurant'], title: ['Your restaurant', 'Votre restaurant'],
      left: ['nora', dh ? 'glovo' : 'ubereats', 'instagram', 'google'], right: ['whatsapp', 'googlecalendar', 'gmail', dh ? 'odoo' : 'square'],
      stories: { table: {
        name: ['A table gets booked', 'Une table est réservée'], sub: ['Tonight', 'Ce soir'], html: foodHtml,
        done: ['From phone call to five stars. You just cooked.', 'De l’appel aux cinq étoiles. Vous avez juste cuisiné.'],
        steps: [
          { cap: ['Nora answers the phone and books a table for four.', 'Nora décroche et réserve une table pour quatre.'], tools: [['nora', 'in'], ['googlecalendar', 'out']], keys: ['floor', 'tables'], fx() { const t = $('.js-seat'); t.classList.add('on', 'hot'); t.querySelector('span').textContent = 'Leila'; add('tables', 1); } },
          { cap: ['The kitchen knows. The guest gets the menu on WhatsApp.', 'La cuisine est prévenue. Le client reçoit le menu.'], tools: [['whatsapp', 'out']], keys: ['kitchen'], fx() { unfold('kitchen'); } },
          { cap: ['Lamb is running low, so it orders more.', 'Il reste peu d’agneau : il en commande.'], tools: [['gmail', 'out']], keys: ['stock'], fx() {
            const r = $('.js-lamb');
            r.classList.add('is-low');
            r.querySelector('b').textContent = T('4 kg left', 'Reste 4 kg');
            r.querySelector('u').style.width = '16%';
            later(750, () => { r.classList.add('is-hot'); r.querySelector('b').textContent = T('+15 kg ordered', '+15 kg en route'); });
          } },
          { cap: ['The bill is paid and lands in your sales.', 'L’addition est réglée et comptée dans vos ventes.'], tools: [[dh ? 'odoo' : 'square', 'in']], keys: ['revenue'], fx() { add('revenue', 164); } },
          { cap: ['The next day it asks for a review. Five stars.', 'Le lendemain, il demande un avis. Cinq étoiles.'], tools: [['google', 'in']], keys: ['reviews', 'rating'], fx() { unfold('reviews'); add('rating', 0.1); $('[data-n="rating"]').nextElementSibling.textContent = '★'; } },
        ],
      } },
    },
    care: {
      name: ['Clinic & beauty', 'Clinique & beauté'], title: ['Your clinic', 'Votre clinique'],
      left: ['whatsapp', 'nora', 'instagram', PAY], right: ['googlecalendar', 'gmail', 'google', BOOKS],
      stories: { slot: {
        name: ['Someone cancels', 'Quelqu’un annule'], sub: ['Today', 'Aujourd’hui'], html: careHtml,
        done: ['One cancellation, zero money lost.', 'Une annulation, zéro argent perdu.'],
        steps: [
          { cap: ['A client cancels at the last minute.', 'Un client annule à la dernière minute.'], tools: [['whatsapp', 'in']], keys: ['agenda', 'visits'], fx() { const s = $('.js-slot'); s.classList.add('bad'); add('visits', -1, true); } },
          { cap: ['The waiting list gets a message straight away.', 'La liste d’attente reçoit un message aussitôt.'], tools: [['whatsapp', 'out']], keys: ['waiting'], fx() { status('.js-wait em', T('Asked', 'Contactée'), 'wait'); later(850, () => status('.js-wait em', T('Says yes', 'Dit oui'), 'ok')); }, ms: 2000 },
          { cap: ['The empty slot is full again.', 'Le créneau est de nouveau pris.'], tools: [['googlecalendar', 'out']], keys: ['agenda', 'visits'], fx() { const s = $('.js-slot'); s.className = 'on hot js-slot'; s.textContent = 'Leila'; add('visits', 1); } },
          { cap: ['The client file is ready and a reminder is sent.', 'Le dossier est prêt et le rappel est envoyé.'], tools: [['whatsapp', 'out']], keys: ['file', 'remind'], fx() {
            const p = $('.hb-person');
            p.querySelector('i').textContent = 'L';
            p.querySelector('b').textContent = 'Leila';
            p.classList.add('is-new');
            $('.js-v').textContent = '6';
            $('.js-d').textContent = T('12 May', '12 mai');
            unfold('remind');
          } },
          { cap: ['After the visit, it’s paid and filed.', 'Après la visite, c’est payé et classé.'], tools: [[PAY, 'in'], [BOOKS, 'out']], keys: ['bills', 'revenue'], fx() { unfold('bills'); add('revenue', 85); } },
        ],
      } },
    },
    firm: {
      name: ['Accounting', 'Comptabilité'], title: ['Your firm', 'Votre cabinet'],
      left: ['whatsapp', 'gmail', 'googledrive', PAY], right: [BOOKS, 'googlecalendar', 'googlesheets', 'slack'],
      stories: { vat: {
        name: ['A client sends a receipt', 'Un client envoie un reçu'], sub: ['This week', 'Cette semaine'], html: firmHtml,
        done: ['No typing, no chasing, no missed deadline.', 'Plus de saisie, plus de relances, plus de retard.'],
        steps: [
          { cap: ['A client sends a photo of a receipt.', 'Un client envoie la photo d’un reçu.'], tools: [['whatsapp', 'in']], keys: ['inbox'], fx() { unfold('inbox'); } },
          { cap: ['AI reads it and fills in the numbers.', 'L’IA le lit et remplit les chiffres.'], keys: ['doc'], ms: 2100, fx() { $('.hb-read').classList.add('is-on'); $$('.hb-read dd').forEach((d, i) => later(300 + i * 300, () => { d.textContent = d.dataset.v; d.classList.add('on'); })); } },
          { cap: ['It’s filed in the right place, in your books.', 'C’est classé au bon endroit, dans vos comptes.'], tools: [['googledrive', 'out'], [BOOKS, 'out']], keys: ['missing', 'inbox'], fx() { status('.hb-inbox .js-new em', T('Filed', 'Classé'), 'ok'); add('missing', -1); } },
          { cap: ['That was the last one. The client’s file is ready.', 'C’était la dernière pièce. Le dossier est prêt.'], tools: [['googlecalendar', 'out'], ['slack', 'out']], keys: ['files', 'deadlines'], fx() { const r = $('.js-atlas'); r.querySelector('u').style.width = '100%'; status('.js-atlas em', T('Ready', 'Prêt'), 'ok hot'); add('deadlines', -1); } },
          { cap: ['A late invoice gets a polite nudge, and gets paid.', 'Une facture en retard est relancée, puis payée.'], tools: [['gmail', 'out'], [PAY, 'in']], keys: ['bills', 'collect'], ms: 2000, fx() { status('.js-late em', T('Nudged', 'Relancée'), 'wait'); later(800, () => { status('.js-late em', paid(), 'ok'); add('collect', -840); }); } },
        ],
      } },
    },
  };
  const QUEUE = [['shop', 'day'], ['shop', 'photo'], ['food', 'table'], ['care', 'slot'], ['firm', 'vat']];

  /* ---------- the connected tools and their wires ---------- */
  const TOOL = {
    shopify: 'Shopify', stripe: 'Stripe', paypal: 'PayPal', instagram: 'Instagram', googlecalendar: 'Google Calendar', dhl: 'DHL', gmail: 'Gmail', whatsapp: 'WhatsApp', xero: 'Xero', odoo: 'Odoo',
    nora: 'Nora', ubereats: 'Uber Eats', glovo: 'Glovo', google: 'Google', square: 'Square', googledrive: 'Google Drive', googlesheets: 'Google Sheets', slack: 'Slack',
  };
  const stage = $('.hb-stage'), svg = $('.hb-wires'), app = $('.hb-app'), card = $('.hb-card');
  let tools = [];
  function setTools(b) {
    const html = (names) => names.map((n) => `<div class="hb-tool" data-tool="${n}"><i><img src="${n === 'nora' ? 'assets/img/nora/nora.webp' : `assets/img/tools/${n}.svg`}" alt="" width="30" height="30"></i><span>${TOOL[n]}</span></div>`).join('');
    $('.hb-left').innerHTML = html(b.left);
    $('.hb-right').innerHTML = html(b.right);
    svg.replaceChildren();
    const path = (cls) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('class', cls);
      if (cls === 'p') p.setAttribute('pathLength', 1);
      return svg.appendChild(p);
    };
    tools = $$('.hb-tool').map((el) => ({ el, name: el.dataset.tool, left: !!el.closest('.hb-left'), w: path('w'), p: path('p') }));
    wires();
  }
  function wires() {
    const o = stage.getBoundingClientRect(), wide = matchMedia('(min-width: 1024px)').matches;
    const at = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top }; };
    const c = at(card);
    tools.forEach(({ el, left, w, p }, i) => {
      const t = at(el.querySelector('i'));
      let d;
      if (wide) {
        const x1 = left ? t.r + 8 : t.l - 8, y1 = (t.t + t.b) / 2, x2 = left ? c.l - 8 : c.r + 8, y2 = (c.t + c.b) / 2 + (i % 4 - 1.5) * 46, m = (x1 + x2) / 2;
        d = `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
      } else {
        const x1 = (t.l + t.r) / 2, y1 = t.b + 7, x2 = (c.l + c.r) / 2 + (i - 3.5) * 24, y2 = c.t - 8, m = (y1 + y2) / 2;
        d = `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`;
      }
      w.setAttribute('d', d);
      p.setAttribute('d', d);
    });
  }
  for (const el of [stage, card]) new ResizeObserver(wires).observe(el);

  /* ---------- playing ---------- */
  let run = 0, at = 0, shown = '', paused = false, seen = false;
  const going = () => !paused && seen && !document.hidden;
  // a wait that stops counting while paused or off screen; false = another story took over
  function wait(ms) {
    const id = run;
    return new Promise((r) => {
      let left = ms;
      const t = setInterval(() => {
        if (id !== run) { clearInterval(t); r(false); }
        else if (going() && (left -= 50) <= 0) { clearInterval(t); r(true); }
      }, 50);
    });
  }
  async function later(ms, fn) { if (calm || await wait(ms)) fn(); }

  function spot(keys = [], lit = []) {
    app.classList.toggle('is-spot', keys.length > 0);
    for (const el of $$('[data-k]')) el.classList.toggle('is-on', keys.includes(el.dataset.k));
    // phones show one panel at a time
    const p = $$('.hb-panel'), show = p.find((el) => keys.includes(el.dataset.k)) || p.find((el) => el.classList.contains('is-show')) || p[0];
    for (const el of p) el.classList.toggle('is-show', el === show);
    for (const t of tools) {
      const hit = lit.find(([n]) => n === t.name);
      t.el.classList.toggle('is-on', !!hit);
      t.w.classList.toggle('on', !!hit);
      t.p.classList.remove('go', 'back');
      if (hit) {
        void t.p.getBoundingClientRect();
        t.p.classList.add(hit[1] === 'in' ? 'go' : 'back'); // the path runs tool → dashboard
      }
    }
  }
  function caption(text, i, n) {
    const c = $('.hb-cap p');
    c.classList.remove('is-new');
    void c.offsetWidth;
    c.textContent = text;
    c.classList.add('is-new');
    $('.hb-dots').innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'on' : k === i ? 'now' : ''}"></i>`).join('');
  }
  function load() {
    run++;
    const [bk, sk] = QUEUE[at], b = BIZ[bk], s = b.stories[sk];
    if (shown !== bk) { setTools(b); shown = bk; }
    kpis = {};
    $('.hb-top b').textContent = T(...b.title);
    $('.hb-top span').textContent = T(...s.sub);
    $('.hb-top em').textContent = T('Example', 'Exemple');
    $('.hb-body').innerHTML = s.html();
    if (s.init) s.init();
    const go = (i, text, on) => `<button type="button" data-go="${i}" aria-pressed="${on}">${text}</button>`;
    const focus = root.contains(document.activeElement) ? document.activeElement.dataset.go : null;
    const inTabs = document.activeElement && document.activeElement.closest('.hb-tabs') ? '.hb-tabs' : '.hb-stories';
    $('.hb-tabs').innerHTML = Object.entries(BIZ).map(([k, x]) => go(QUEUE.findIndex(([q]) => q === k), T(...x.name), k === bk)).join('');
    $('.hb-stories > span').innerHTML = QUEUE.map(([q, st], i) => (q === bk ? go(i, T(...b.stories[st].name), st === sk) : '')).join('');
    if (focus != null) { const f = $(`${inTabs} [data-go="${focus}"]`); if (f) f.focus({ preventScroll: true }); }
    label();
    spot();
  }
  async function play(i) {
    at = i;
    load();
    const id = run, [bk, sk] = QUEUE[i], s = BIZ[bk].stories[sk], n = s.steps.length;
    if (calm) { // no motion: show how it ends
      for (const st of s.steps) st.fx();
      spot();
      caption(T(...s.done), n, n);
      return;
    }
    caption(T(...s.steps[0].cap), 0, n);
    if (!await wait(START)) return;
    for (let k = 0; k < n; k++) {
      const st = s.steps[k];
      caption(T(...st.cap), k, n);
      spot(st.keys, st.tools);
      // let the spark arrive first when something comes in
      if (st.tools && st.tools[0][1] === 'in' && !await wait(SPARK)) return;
      st.fx();
      if (!await wait(st.ms || STEP)) return;
    }
    spot();
    caption(T(...s.done), n, n);
    if (!await wait(HOLD)) return;
    if (id === run) play((i + 1) % QUEUE.length);
  }
  function label() {
    $('.hb-pause').setAttribute('aria-label', paused ? T('Play', 'Lecture') : T('Pause', 'Pause'));
    root.classList.toggle('is-paused', paused);
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) { paused = false; play(+b.dataset.go); }
    if (e.target.closest('.hb-pause')) { paused = !paused; label(); }
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; root.classList.toggle('is-seen', seen); }, { threshold: 0.15 }).observe(stage);
  window.addEventListener('onera:lang', () => play(at));
  play(0);
})();
