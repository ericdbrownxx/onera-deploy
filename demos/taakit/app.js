/* Taakit concept store: catalogue, filters, bag (saved in localStorage). */
const PRODUCTS = [
  { id: 'serum', name: 'Botanical Glow Serum', type: 'treat', note: 'Brightening · 30 ml', price: 34, img: 'p-serum', badge: 'Bestseller' },
  { id: 'cleanser', name: 'Gentle Foaming Cleanser', type: 'cleanse', note: 'All skin types · 150 ml', price: 22, img: 'p-cleanser' },
  { id: 'cream', name: 'Hydra Barrier Cream', type: 'moisturise', note: '72h hydration · 50 ml', price: 38, img: 'p-cream', badge: 'New' },
  { id: 'toner', name: 'Balancing Toner', type: 'cleanse', note: 'Pore refining · 200 ml', price: 24, img: 'p-toner' },
  { id: 'night', name: 'Night Repair Cream', type: 'moisturise', note: 'Overnight renewal · 50 ml', price: 42, img: 'p-cream-box' },
  { id: 'duo', name: 'The Daily Duo', type: 'sets', note: 'Cleanser + cream', price: 52, img: 'p-duo', badge: 'Save 13%' },
  { id: 'ritual', name: 'Complete Ritual Set', type: 'sets', note: 'Cleanse · treat · moisturise', price: 89, img: 'p-set' },
  { id: 'gift', name: 'The Ritual Gift Box', type: 'sets', note: 'Gift wrapped', price: 65, img: 'gift-box' },
];
const FREE_SHIP = 40;
const $ = (s, el = document) => el.querySelector(s);
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const money = (n) => `£${n.toFixed(n % 1 ? 2 : 0)}`;

let cart = JSON.parse(localStorage.getItem('taakit-bag') || '{}');
const save = () => localStorage.setItem('taakit-bag', JSON.stringify(cart));

/* catalogue */
function renderGrid(filter = 'all') {
  $('#grid').innerHTML = PRODUCTS.filter((p) => filter === 'all' || p.type === filter).map((p, i) => `
    <article class="card" style="animation-delay:${i * 60}ms">
      <div class="card-img"><img src="img/${p.img}.webp" alt="${p.name}" loading="lazy">${p.badge ? `<span class="badge">${p.badge}</span>` : ''}</div>
      <div class="card-body"><small>${p.note}</small><h3>${p.name}</h3>
        <div class="card-foot"><span class="price">${money(p.price)}</span><button class="add" data-add="${p.id}">Add to bag</button></div>
      </div>
    </article>`).join('');
}
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  $('#tabs .on').classList.remove('on'); b.classList.add('on');
  renderGrid(b.dataset.f);
});

/* bag */
function renderCart() {
  const ids = Object.keys(cart);
  const items = ids.reduce((n, id) => n + cart[id], 0);
  const total = ids.reduce((n, id) => n + cart[id] * byId[id].price, 0);
  const c = $('#cartCount'); c.textContent = items; c.classList.toggle('on', items > 0);
  $('#subtotal').textContent = money(total);
  const left = FREE_SHIP - total;
  $('#ship').innerHTML = (left > 0 ? `You're <b>${money(left)}</b> away from free delivery` : '🎉 You\'ve unlocked <b>free delivery</b>')
    + `<i style="--p:${Math.min(100, (total / FREE_SHIP) * 100)}%"></i>`;
  $('#lines').innerHTML = ids.length ? ids.map((id) => {
    const p = byId[id];
    return `<li><img src="img/${p.img}.webp" alt=""><div><b>${p.name}</b><small>${p.note}</small><br>
      <span class="qty"><button data-q="${id}" data-d="-1" aria-label="Remove one">−</button>${cart[id]}<button data-q="${id}" data-d="1" aria-label="Add one">+</button></span></div>
      <span>${money(p.price * cart[id])}</span></li>`;
  }).join('') : '<li class="empty">Your bag is empty.<br>Start with our bestselling serum.</li>';
  $('#checkout').disabled = !ids.length;
}
function add(id) {
  cart[id] = (cart[id] || 0) + 1; save(); renderCart();
  const c = $('#cartCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  toast(`${byId[id].name} added to your bag`);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-add]');
  if (a) { add(a.dataset.add); a.classList.add('done'); setTimeout(() => a.classList.remove('done'), 900); }
  const q = e.target.closest('[data-q]');
  if (q) { const id = q.dataset.q; cart[id] += +q.dataset.d; if (cart[id] <= 0) delete cart[id]; save(); renderCart(); }
});
const drawer = $('#drawer'), scrim = $('#scrim');
const openCart = (on) => { drawer.classList.toggle('open', on); scrim.classList.toggle('on', on); drawer.setAttribute('aria-hidden', !on); drawer.inert = !on; };
$('#cartOpen').onclick = () => openCart(true);
$('#cartClose').onclick = scrim.onclick = () => openCart(false);
document.addEventListener('keydown', (e) => e.key === 'Escape' && openCart(false));
$('#checkout').onclick = () => { cart = {}; save(); renderCart(); openCart(false); toast('Demo store: no payment taken. Thanks for testing!'); };

/* little things */
let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
$('#newsForm').onsubmit = (e) => { e.preventDefault(); e.target.reset(); toast('Welcome to the circle! Your 10% code is on its way.'); };
const burger = $('#burger'), nav = $('#nav');
burger.onclick = () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
nav.onclick = (e) => e.target.closest('a') && nav.classList.remove('open');
addEventListener('scroll', () => $('#hdr').classList.toggle('scrolled', scrollY > 10), { passive: true });
const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && (x.target.classList.add('in'), io.unobserve(x.target))), { threshold: .12 });
document.querySelectorAll('.sec-head, .steps article, .split > *, .quotes blockquote, .values > div, .banner-copy').forEach((el) => { el.classList.add('reveal'); io.observe(el); });

renderGrid(); renderCart();
