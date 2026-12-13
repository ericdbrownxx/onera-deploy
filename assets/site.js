/* ArtGaming redesign prototype (ONERA Studio): shared engine.
   Data: window.AG (data/products.js) = live catalogue pulled from artgaming.ma. */
(() => {
const AG = window.AG;
const WA = '212667969525';
const FREE_SHIP = 1000, SHIP_FEE = 40;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const money = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ')} MAD`;

/* ---------- catalogue ---------- */
const P = AG.products;
const byId = new Map(P.map((p) => [p.id, p]));
const NAV = AG.nav.map(([slug, name, ids, kids]) => {
  const children = (kids || []).map(([s, n, i]) => ({ slug: s, name: n, ids: i }));
  return { slug, name, ids: [...new Set([...ids, ...children.flatMap((c) => c.ids)])], children };
});
const nodes = new Map();
NAV.forEach((n) => { nodes.set(n.slug, { ...n, parent: null }); n.children.forEach((c) => nodes.set(c.slug, { ...c, parent: n })); });
const inNode = (p, slug) => { const n = nodes.get(slug); return !n || p.c.some((c) => n.ids.includes(c)); };
const nodeOf = (p) => { // most specific nav node for a product
  for (const n of NAV) for (const c of n.children) if (p.c.some((x) => c.ids.includes(x))) return c;
  return NAV.find((n) => p.c.some((x) => n.ids.includes(x))) || null;
};
const count = (slug) => P.filter((p) => inNode(p, slug)).length;
const off = (p) => (p.r ? Math.round((1 - p.p / p.r) * 100) : 0);
const url = (p) => `produit.html?id=${p.id}`;
const img = (p, i = 0) => p.img[i] || 'img/placeholder.svg';

/* ---------- storage ---------- */
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('ag-' + k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem('ag-' + k, JSON.stringify(v)),
};
let cart = store.get('cart', {});
let wish = new Set(store.get('wish', []));
const cartItems = () => Object.entries(cart).map(([id, q]) => ({ p: byId.get(+id), q })).filter((x) => x.p);
const cartTotal = () => cartItems().reduce((t, x) => t + x.p.p * x.q, 0);
const cartCount = () => cartItems().reduce((t, x) => t + x.q, 0);
const listeners = [];
const changed = () => { store.set('cart', cart); store.set('wish', [...wish]); listeners.forEach((f) => f()); };

function addToCart(id, q = 1, silent) {
  const p = byId.get(+id); if (!p || !p.s) return;
  cart[id] = (cart[id] || 0) + q; changed();
  $$('.cart-n').forEach((n) => { n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); });
  if (!silent) toast(`<img src="${img(p)}" alt=""><span>Ajouté au panier</span><a href="#" data-cart-open>Voir le panier</a>`);
}
function setQty(id, q) { if (q <= 0) delete cart[id]; else cart[id] = q; changed(); }
function toggleWish(id) {
  wish.has(id) ? wish.delete(id) : wish.add(id); changed();
  toast(wish.has(id) ? '<span>♥ Ajouté à vos favoris</span>' : '<span>Retiré des favoris</span>');
}
function clearCart() { cart = {}; changed(); }
function recent(id) {
  const r = store.get('recent', []).filter((x) => x !== id); r.unshift(id); store.set('recent', r.slice(0, 12));
}

/* ---------- icons ---------- */
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8 7.5 9 4.3-1 7.5-4.4 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
  store: '<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5V20h16V9.5M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M9.5 20v-5h5v5"/>',
  phone: '<path d="M5 4h3.5l1.5 4.5-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4.5 1.5V19a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3-6 0 0-6 3 3 8-8 1.7 1.3Z"/>',
  home: '<path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', alert: '<path d="M12 4 2.5 20h19L12 4Z"/><path d="M12 10v4.5M12 17.5v.01"/>', bolt: '<path d="M13 2.5 4.5 13.5H12L11 21.5l8.5-11H12l1-8Z"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';
const SOC = {
  instagram: ['https://www.instagram.com/artgamingfes/', '<path d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3Zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3Zm6-7.9a1.1 1.1 0 1 1-1.1-1.1 1.1 1.1 0 0 1 1.1 1.1ZM21.1 8.2c-.1-1.5-.4-2.8-1.5-3.8s-2.3-1.4-3.8-1.5c-1.5-.1-6-.1-7.5 0-1.5.1-2.8.4-3.8 1.4S3.1 6.6 3 8.1c-.1 1.5-.1 6 0 7.5.1 1.5.4 2.8 1.5 3.8s2.3 1.4 3.8 1.5c1.5.1 6 .1 7.5 0 1.5-.1 2.8-.4 3.8-1.5s1.4-2.3 1.5-3.8c.1-1.5.1-6 0-7.5Zm-2 9.1a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.4.4s-4.2.1-5.4-.4a3 3 0 0 1-1.7-1.7c-.5-1.2-.4-4-.4-5.3s-.1-4.2.4-5.4a3 3 0 0 1 1.7-1.7c1.2-.5 4-.4 5.4-.4s4.2-.1 5.4.4a3 3 0 0 1 1.7 1.7c.5 1.2.4 4 .4 5.4s.1 4.1-.4 5.3Z"/>'],
  tiktok: ['https://www.tiktok.com/@artgaming.ma', '<path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6 2.6 2.6 0 0 1 .8.1V9.7a5.8 5.8 0 1 0 5 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6Z"/>'],
  facebook: ['https://www.facebook.com/people/Art-gaming-Fes/100093467041707/', '<path d="M14 13.5h2.5l1-4H14v-2c0-1 .5-2 2.1-2h1.6V2.1A20 20 0 0 0 14.9 2C12 2 10 3.8 10 7v2.5H7v4h3V22h4v-8.5Z"/>'],
  youtube: ['https://www.youtube.com/channel/UC1GKmNcN5yMozAZOpb5P4lg', '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3Z"/>'],
};
const wa = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

/* ---------- product card ---------- */
function card(p) {
  const o = off(p);
  return `<article class="pc">
    <a class="pc-img" href="${url(p)}" aria-label="${esc(p.n)}">
      <img src="${img(p)}" alt="" loading="lazy">${p.img[1] ? `<img src="${img(p, 1)}" alt="" loading="lazy">` : ''}
    </a>
    <div class="badges">${o >= 3 ? `<span class="bdg">-${o}%</span>` : ''}${!p.s ? '<span class="bdg out">Rupture</span>' : ''}</div>
    <button class="wish ${wish.has(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Ajouter aux favoris">${ic('heart')}</button>
    <div class="pc-b">
      <span class="pc-brand">${esc(p.b)}</span>
      <a class="pc-nm" href="${url(p)}">${esc(p.n)}</a>
      <span class="stock ${p.s ? '' : 'no'}">${p.s ? 'En stock' : 'Sur commande'}</span>
      <div class="pc-f">
        <span class="price">${p.r ? `<s>${money(p.r)}</s>` : ''}${money(p.p)}</span>
        <button class="add" data-add="${p.id}" ${p.s ? '' : 'disabled'} aria-label="Ajouter au panier">${ic('cart')}</button>
      </div>
    </div>
  </article>`;
}

/* ---------- layout: header, menus, footer ---------- */
const page = document.body.dataset.page || '';
function header() {
  const navLink = (slug, label, cls = '') => {
    const n = nodes.get(slug);
    const drop = n && n.children && n.children.length ? `<div class="drop">${n.children.map((c) => `<a href="boutique.html?cat=${c.slug}">${c.name}<span>${count(c.slug)}</span></a>`).join('')}</div>` : '';
    return `<div class="nav-l"><a class="${cls}" href="boutique.html?cat=${slug}">${label}${drop ? ic('down') : ''}</a>${drop}</div>`;
  };
  const mega = NAV.filter((n) => n.children.length).map((n) => `<div><h4><a href="boutique.html?cat=${n.slug}">${n.name}</a></h4><ul>${n.children.map((c) => `<li><a href="boutique.html?cat=${c.slug}">${c.name}</a></li>`).join('')}</ul></div>`).join('')
    + `<div><h4>Plus</h4><ul>${NAV.filter((n) => !n.children.length).map((n) => `<li><a href="boutique.html?cat=${n.slug}">${n.name}</a></li>`).join('')}<li><a href="boutique.html?promo=1">Promotions</a></li></ul></div>`
    + `<a class="mega-promo" href="configurateur.html"><img src="img/gen/builder.webp" alt=""><div><span class="kicker">Nouveau</span><h3 style="margin-top:6px">Configurateur PC</h3><p class="muted" style="font-size:.85rem">Compatibilité vérifiée en direct</p></div></a>`;
  return `
  <div class="proto">Prototype de refonte <b>non officiel</b> proposé par <b>ONERA Studio</b> à ArtGaming · catalogue et prix réels repris du site actuel</div>
  <div class="topbar"><div class="wrap">
    <div class="topbar-msgs"><span>${ic('truck')}Livraison gratuite dès 1 000 MAD</span><span>${ic('cash')}Paiement à la livraison partout au Maroc</span><span>${ic('shield')}Produits 100% originaux</span></div>
    <div class="topbar-r"><a href="tel:+212667969525">06 67 96 95 25</a><a href="contact.html#faq">FAQ</a><a href="contact.html">Contact</a></div>
  </div></div>
  <header class="hdr">
    <div class="wrap hdr-main">
      <button class="ic-btn burger" data-menu aria-label="Menu">${ic('menu')}</button>
      <a class="logo" href="index.html" aria-label="ArtGaming, accueil"><img src="img/logo.png" alt="ArtGaming.ma"></a>
      <form class="search" action="boutique.html" role="search" autocomplete="off">
        <label class="search-box">${ic('search')}<input name="q" id="q" placeholder="Rechercher : RTX 5060, Ryzen 7, PS5, casque…" aria-label="Rechercher un produit"><kbd class="hide-m">/</kbd></label>
        <div class="suggest" id="suggest"></div>
      </form>
      <div class="hdr-act">
        <a class="ic-btn hide-m" href="https://wa.me/${WA}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA_SVG.replace('<svg', '<svg class="i" style="fill:currentColor;stroke:none"')}</a>
        <a class="ic-btn" href="boutique.html?fav=1" aria-label="Favoris">${ic('heart')}<span class="n wish-n"></span></a>
        <button class="cart-btn" data-cart-open aria-label="Panier"><span class="ic-btn">${ic('cart')}<span class="n cart-n"></span></span><span><small>Mon panier</small><b class="cart-t">0 MAD</b></span></button>
      </div>
    </div>
    <nav class="nav" aria-label="Catégories"><div class="wrap">
      <button class="all-cats" data-mega>${ic('grid')}Toutes les catégories</button>
      ${navLink('pc-gamer', 'PC Gamer')}${navLink('composants', 'Composants')}${navLink('peripheriques', 'Périphériques')}${navLink('consoles', 'Consoles')}${navLink('pc-portables', 'PC Portables')}
      <div class="nav-l"><a class="nav-hot" href="configurateur.html">Configurateur PC</a></div>
      <div class="nav-l nav-sp"><a href="boutique.html?promo=1" class="red">Promotions</a></div>
      <div class="nav-l"><a href="contact.html">Contact</a></div>
    </div><div class="mega" id="mega"><div class="wrap">${mega}</div></div></nav>
  </header>
  <aside class="drawer-m" id="drawerM" aria-label="Menu">
    <div class="top"><img src="img/logo.png" alt="ArtGaming"><button class="ic-btn" data-close>${ic('x')}</button></div>
    <a href="configurateur.html">Configurateur PC <span class="red">${ic('cpu')}</span></a>
    ${NAV.map((n) => n.children.length ? `<details><summary>${n.name}${ic('down')}</summary><a href="boutique.html?cat=${n.slug}">Tout voir</a>${n.children.map((c) => `<a href="boutique.html?cat=${c.slug}">${c.name}</a>`).join('')}</details>` : `<a href="boutique.html?cat=${n.slug}">${n.name}</a>`).join('')}
    <a href="boutique.html?promo=1" class="red">Promotions</a><a href="contact.html">Contact & FAQ</a>
  </aside>`;
}
function footer() {
  return `<footer class="ftr"><div class="wrap">
    <div class="ftr-top">
      <div><img src="img/logo.png" alt="ArtGaming"><p>Votre spécialiste gaming à Fès : PC Gamer montés sur mesure, composants, périphériques et consoles. 100% originaux, livrés partout au Maroc.</p>
        <div class="soc">${Object.entries(SOC).map(([k, [u, d]]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${k}"><svg viewBox="0 0 24 24">${d}</svg></a>`).join('')}</div></div>
      <div><h4>Boutique</h4>${NAV.map((n) => `<a href="boutique.html?cat=${n.slug}">${n.name}</a>`).join('')}<a href="configurateur.html">Configurateur PC</a></div>
      <div><h4>Aide</h4><a href="contact.html#faq">Livraison & délais</a><a href="contact.html#faq">Paiement à la livraison</a><a href="contact.html#faq">Retours sous 14 jours</a><a href="contact.html#faq">Garantie</a><a href="contact.html">Nous contacter</a></div>
      <div><h4>Showroom Fès</h4><div class="ftr-contact">
        <div>${ic('pin')}<span>Al Akkad, 23 Ave Mahmoud Al Aqqad<br>Fès 30050</span></div>
        <div>${ic('phone')}<span><a href="tel:+212667969525" style="display:inline;padding:0">06 67 96 95 25</a> · Fixe <a href="tel:+212535607340" style="display:inline;padding:0">05 35 60 73 40</a></span></div>
        <div>${ic('mail')}<a href="mailto:contact@artgaming.ma" style="display:inline;padding:0">contact@artgaming.ma</a></div>
      </div></div>
    </div>
    <div class="ftr-pay"><span>© ${new Date().getFullYear()} ArtGaming.ma · Prototype de refonte par ONERA Studio</span>
      <div class="pills"><span>Paiement à la livraison</span><span>Virement bancaire</span><span>Retrait en magasin</span></div></div>
  </div></footer>
  <a class="wa-float" href="https://wa.me/${WA}" target="_blank" rel="noopener" aria-label="Discuter sur WhatsApp">${WA_SVG}</a>
  <nav class="tabbar" aria-label="Navigation mobile">
    <a href="index.html" class="${page === 'home' ? 'on' : ''}">${ic('home')}Accueil</a>
    <button data-menu>${ic('grid')}Catégories</button>
    <a href="configurateur.html" class="${page === 'builder' ? 'on' : ''}">${ic('cpu')}Config PC</a>
    <button data-cart-open>${ic('cart')}<span class="n cart-n"></span>Panier</button>
    <a href="https://wa.me/${WA}" target="_blank" rel="noopener">${WA_SVG.replace('<svg', '<svg class="i" style="fill:currentColor;stroke:none"')}WhatsApp</a>
  </nav>
  <aside class="cart-d" id="cartD" aria-label="Panier"><div class="cart-d-h"><h3>Mon panier</h3><button class="ic-btn" data-close>${ic('x')}</button></div>
    <div class="ship-bar" id="shipBar"></div><div class="cart-lines" id="cartLines"></div>
    <div class="cart-d-f" id="cartF"></div></aside>
  <div class="scrim" id="scrim"></div><div class="toast" id="toast" role="status"></div>`;
}

/* ---------- cart drawer ---------- */
function shipBar(total) {
  const left = FREE_SHIP - total;
  return left > 0
    ? `Plus que <b>${money(left)}</b> pour la <b>livraison gratuite</b><i style="--p:${Math.min(100, total / FREE_SHIP * 100)}%"></i>`
    : `${ic('check')} Livraison <b>gratuite</b> débloquée<i style="--p:100%"></i>`;
}
function lineHtml({ p, q }) {
  return `<div class="line"><a href="${url(p)}"><img src="${img(p)}" alt=""></a><div><a class="nm" href="${url(p)}">${esc(p.n)}</a>
    <div><span class="qty"><button data-q="${p.id}" data-d="-1" aria-label="Moins">${ic('minus')}</button><span>${q}</span><button data-q="${p.id}" data-d="1" aria-label="Plus">${ic('plus')}</button></span><button class="rm" data-rm="${p.id}">Retirer</button></div></div>
    <span class="pr">${money(p.p * q)}</span></div>`;
}
function renderCart() {
  const items = cartItems(), total = cartTotal(), n = cartCount();
  $$('.cart-n').forEach((e) => { e.textContent = n; e.classList.toggle('on', n > 0); });
  $$('.wish-n').forEach((e) => { e.textContent = wish.size; e.classList.toggle('on', wish.size > 0); });
  $$('.cart-t').forEach((e) => { e.textContent = money(total); });
  const sb = $('#shipBar'); if (!sb) return;
  sb.innerHTML = shipBar(total); sb.classList.toggle('ok', total >= FREE_SHIP); sb.hidden = !items.length;
  $('#cartLines').innerHTML = items.length ? items.map(lineHtml).join('') : `<div class="cart-empty">${ic('cart')}<p>Votre panier est vide.</p><a class="btn btn-ghost sm" style="margin-top:16px" href="boutique.html">Découvrir la boutique</a></div>`;
  $('#cartF').innerHTML = items.length ? `<div class="tot"><span class="muted">Sous-total</span><b>${money(total)}</b></div>
    <a class="btn btn-red block" href="panier.html">Commander ${ic('right')}</a>
    <a class="btn btn-ghost block" href="${wa('Bonjour ArtGaming, je souhaite commander :\n' + items.map((x) => `• ${x.q} × ${x.p.n} (${money(x.p.p)})`).join('\n') + `\nTotal : ${money(total)}`)}" target="_blank" rel="noopener">Commander via WhatsApp</a>
    <span class="cod-note">${ic('cash')}Paiement à la livraison, vous payez à la réception</span>` : '';
}

/* ---------- search ---------- */
function search(q, limit = 8) {
  const terms = norm(q).split(/\s+/).filter(Boolean); if (!terms.length) return [];
  return P.map((p) => { const h = norm(p.n + ' ' + p.b); if (!terms.every((t) => h.includes(t))) return null;
    return [p, (p.s ? 0 : 10) + (norm(p.n).startsWith(terms[0]) ? 0 : 2) + (p.r ? -1 : 0)]; })
    .filter(Boolean).sort((a, b) => a[1] - b[1]).slice(0, limit).map((x) => x[0]);
}
function initSearch() {
  const input = $('#q'), box = $('#suggest'); if (!input) return;
  let act = -1;
  const params = new URLSearchParams(location.search); if (params.get('q')) input.value = params.get('q');
  const show = () => {
    const q = input.value.trim(); act = -1;
    if (q.length < 2) { box.classList.remove('on'); return; }
    const r = search(q);
    box.innerHTML = r.length ? r.map((p) => `<a href="${url(p)}"><img src="${img(p)}" alt=""><span class="nm">${esc(p.n)}</span><span class="pr">${money(p.p)}</span></a>`).join('')
      + `<a class="all" href="boutique.html?q=${encodeURIComponent(q)}">Voir tous les résultats pour « ${esc(q)} »</a>`
      : `<div class="none">Aucun résultat pour « ${esc(q)} ». Essayez « RTX », « Ryzen » ou « PS5 ».</div>`;
    box.classList.add('on');
  };
  input.addEventListener('input', show); input.addEventListener('focus', show);
  input.addEventListener('keydown', (e) => {
    const links = $$('a', box); if (!links.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length; links.forEach((l, i) => l.classList.toggle('act', i === act)); }
    if (e.key === 'Enter' && act >= 0) { e.preventDefault(); location.href = links[act].href; }
    if (e.key === 'Escape') box.classList.remove('on');
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.search')) box.classList.remove('on'); });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); } });
}

/* ---------- toast, panels, reveal ---------- */
let tt;
function toast(html) { const t = $('#toast'); t.innerHTML = html; const h = document.querySelector('.hdr'); if (h) document.documentElement.style.setProperty('--hdr-h', Math.max(0, h.getBoundingClientRect().bottom) + 'px'); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3000); }
function panel(el, on) {
  ['#drawerM', '#cartD'].forEach((s) => $(s) && $(s) !== el && $(s).classList.remove('on'));
  if (el) el.classList.toggle('on', on); $('#scrim').classList.toggle('on', !!on);
  document.body.style.overflow = on ? 'hidden' : '';
}
function reveal(root = document) {
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal]', root).forEach((el) => { el.classList.add('reveal'); io.observe(el); });
}
function railNav(root = document) {
  $$('[data-rail]', root).forEach((nav) => {
    const rail = $(nav.dataset.rail);
    $$('button', nav).forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: (+b.dataset.dir) * rail.clientWidth * .8, behavior: 'smooth' })));
  });
}

/* ---------- boot ---------- */
document.body.insertAdjacentHTML('afterbegin', header());
document.body.insertAdjacentHTML('beforeend', footer());
document.addEventListener('click', (e) => {
  const t = e.target;
  const add = t.closest('[data-add]');
  if (add) { e.preventDefault(); addToCart(+add.dataset.add, +(add.dataset.qty || 1));
    if (add.classList.contains('add')) { add.classList.add('ok'); add.innerHTML = ic('check'); setTimeout(() => { add.classList.remove('ok'); add.innerHTML = ic('cart'); }, 1200); }
    return; }
  const w = t.closest('[data-wish]'); if (w) { e.preventDefault(); const id = +w.dataset.wish; toggleWish(id); $$(`[data-wish="${id}"]`).forEach((b) => b.classList.toggle('on', wish.has(id))); return; }
  if (t.closest('[data-cart-open]')) { e.preventDefault(); panel($('#cartD'), true); return; }
  if (t.closest('[data-menu]')) { panel($('#drawerM'), true); return; }
  if (t.closest('[data-close]') || t.id === 'scrim') { panel(null, false); $$('#drawerM,#cartD').forEach((x) => x.classList.remove('on')); return; }
  const q = t.closest('[data-q]'); if (q) { const id = +q.dataset.q; setQty(id, (cart[id] || 0) + +q.dataset.d); return; }
  const rm = t.closest('[data-rm]'); if (rm) { setQty(+rm.dataset.rm, 0); return; }
  const mg = t.closest('[data-mega]'); if (mg) { $('#mega').classList.toggle('on'); return; }
  if (!t.closest('#mega')) $('#mega')?.classList.remove('on');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { panel(null, false); $$('#drawerM,#cartD').forEach((x) => x.classList.remove('on')); $('#mega')?.classList.remove('on'); } });
addEventListener('storage', () => { cart = store.get('cart', {}); wish = new Set(store.get('wish', [])); listeners.forEach((f) => f()); });
listeners.push(renderCart);
initSearch(); renderCart();

window.AGX = { P, byId, NAV, nodes, inNode, nodeOf, count, off, url, img, money, esc, norm, card, ic, wa, WA, WA_SVG, FREE_SHIP, SHIP_FEE,
  addToCart, setQty, toggleWish, clearCart, recent, cartItems, cartTotal, cartCount, onChange: (f) => listeners.push(f),
  get wish() { return wish; }, get cart() { return cart; }, store, search, toast, reveal, railNav, $, $$ };
// demo shopping assistant (loads after the engine so it can use window.AGX)
{ const sc = document.createElement('script'); sc.src = 'assets/chat.js?v=c3cb87bc'; document.body.appendChild(sc); }
})();
