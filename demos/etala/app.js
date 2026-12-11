/* Etlala concept store: catalogue, filters, sizes, wishlist, bag (saved in localStorage). */
const PRODUCTS = [
  { id: 'blazer', name: 'Classic Pink Blazer', type: 'tailoring', note: 'Tailored fit', price: 49, img: 'blazer', badge: 'Bestseller', colors: ['#c05a86', '#221419', '#efe6dc'] },
  { id: 'dress', name: 'Satin Slip Midi Dress', type: 'dresses', note: 'Bias-cut satin', price: 59, img: 'dress', badge: 'New', colors: ['#e8d3b8', '#221419'] },
  { id: 'blouse', name: 'Silk Bow Blouse', type: 'essentials', note: 'Pure silk feel', price: 39, img: 'blouse', colors: ['#f6f1e8', '#f9dde3'] },
  { id: 'trousers', name: 'Wide-Leg Trousers', type: 'tailoring', note: 'High waisted', price: 45, img: 'trousers', colors: ['#efe6dc', '#221419'] },
  { id: 'cardigan', name: 'Pearl Button Cardigan', type: 'essentials', note: 'Chunky knit', price: 42, img: 'cardigan', badge: 'New', colors: ['#f2a7c3', '#f6f1e8'] },
  { id: 'skirt', name: 'Pleated Satin Skirt', type: 'dresses', note: 'Midi length', price: 44, img: 'skirt', colors: ['#221419', '#c05a86'] },
  { id: 'tee', name: 'Etlala Signature Tee', type: 'essentials', note: 'Organic cotton', price: 24, img: 'tee', colors: ['#221419', '#fff'] },
  { id: 'tote', name: 'Etlala Canvas Tote', type: 'essentials', note: 'One size', price: 29, img: 'tote', sizes: ['One size'], colors: ['#c05a86'] },
];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const FREE_SHIP = 60;
const $ = (s, el = document) => el.querySelector(s);
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const money = (n) => `£${n}`;
const store = (k, v) => (v === undefined ? JSON.parse(localStorage.getItem(k) || 'null') : localStorage.setItem(k, JSON.stringify(v)));
let cart = store('etlala-bag') || {};          // key "id|size" → qty
let wish = new Set(store('etlala-wish') || []);
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11Z"/></svg>';

function renderGrid(filter = 'all') {
  $('#grid').innerHTML = PRODUCTS.filter((p) => filter === 'all' || p.type === filter).map((p, i) => `
    <article class="card" style="animation-delay:${i * 60}ms">
      <div class="card-img">
        <img src="img/${p.img}.webp" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
        <button class="heart ${wish.has(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Save ${p.name}">${HEART}</button>
        <div class="quick">Quick add<div class="sizes">${(p.sizes || SIZES).map((s) => `<button data-add="${p.id}" data-size="${s}">${s === 'One size' ? 'OS' : s}</button>`).join('')}</div></div>
      </div>
      <div class="card-info"><div><h3>${p.name}</h3><small>${p.note}</small></div><span class="price">${money(p.price)}</span></div>
      <div class="swatches">${p.colors.map((c) => `<i style="background:${c}"></i>`).join('')}</div>
    </article>`).join('');
}
function setFilter(f) {
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.f === f));
  renderGrid(f);
}
$('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setFilter(b.dataset.f); });
document.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', () => setFilter(a.dataset.jump)));

function renderCart() {
  const keys = Object.keys(cart);
  const items = keys.reduce((n, k) => n + cart[k], 0);
  const total = keys.reduce((n, k) => n + cart[k] * byId[k.split('|')[0]].price, 0);
  const c = $('#cartCount'); c.textContent = items; c.classList.toggle('on', items > 0);
  const w = $('#wishCount'); w.textContent = wish.size; w.classList.toggle('on', wish.size > 0);
  $('#subtotal').textContent = money(total);
  const left = FREE_SHIP - total;
  $('#ship').innerHTML = (left > 0 ? `Add <b>${money(left)}</b> more for free delivery` : 'You\'ve unlocked <b>free delivery</b> ♡')
    + `<i style="--p:${Math.min(100, (total / FREE_SHIP) * 100)}%"></i>`;
  $('#lines').innerHTML = keys.length ? keys.map((k) => {
    const [id, size] = k.split('|'); const p = byId[id];
    return `<li><img src="img/${p.img}.webp" alt=""><div><b>${p.name}</b><small>Size ${size}</small><br>
      <span class="qty"><button data-q="${k}" data-d="-1" aria-label="Remove one">−</button>${cart[k]}<button data-q="${k}" data-d="1" aria-label="Add one">+</button></span></div>
      <span>${money(p.price * cart[k])}</span></li>`;
  }).join('') : '<li class="empty">Your bag is empty.<br>Our Classic Pink Blazer is waiting ♡</li>';
  $('#checkout').disabled = !keys.length;
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-add]');
  if (a) {
    const k = `${a.dataset.add}|${a.dataset.size}`;
    cart[k] = (cart[k] || 0) + 1; store('etlala-bag', cart); renderCart();
    const c = $('#cartCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
    toast(`${byId[a.dataset.add].name} (${a.dataset.size}) added to your bag`);
  }
  const h = e.target.closest('[data-wish]');
  if (h) {
    const id = h.dataset.wish; wish.has(id) ? wish.delete(id) : wish.add(id);
    h.classList.toggle('on', wish.has(id)); store('etlala-wish', [...wish]); renderCart();
    toast(wish.has(id) ? 'Saved to your wishlist ♡' : 'Removed from wishlist');
  }
  const q = e.target.closest('[data-q]');
  if (q) { const k = q.dataset.q; cart[k] += +q.dataset.d; if (cart[k] <= 0) delete cart[k]; store('etlala-bag', cart); renderCart(); }
});

const drawer = $('#drawer'), scrim = $('#scrim');
const openCart = (on) => { drawer.classList.toggle('open', on); scrim.classList.toggle('on', on); drawer.setAttribute('aria-hidden', !on); drawer.inert = !on; };
$('#cartOpen').onclick = () => openCart(true);
$('#cartClose').onclick = scrim.onclick = () => openCart(false);
document.addEventListener('keydown', (e) => e.key === 'Escape' && openCart(false));
$('#checkout').onclick = () => { cart = {}; store('etlala-bag', cart); renderCart(); openCart(false); toast('Demo store: no payment taken. Thanks for testing ♡'); };
$('#wishBtn').onclick = () => toast(wish.size ? `${wish.size} piece${wish.size > 1 ? 's' : ''} in your wishlist` : 'Tap ♡ on any piece to save it');

let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
$('#newsForm').onsubmit = (e) => { e.preventDefault(); e.target.reset(); toast('You\'re on the list! Check your inbox for 10% off.'); };
const burger = $('#burger'), nav = $('#nav');
burger.onclick = () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
nav.onclick = (e) => e.target.closest('a') && nav.classList.remove('open');
const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && (x.target.classList.add('in'), io.unobserve(x.target))), { threshold: .12 });
document.querySelectorAll('.cat, .sec-head, .look-copy, .perks > div, .story-in > *, .insta h2, .news-in').forEach((el) => { el.classList.add('reveal'); io.observe(el); });

renderGrid(); renderCart();
