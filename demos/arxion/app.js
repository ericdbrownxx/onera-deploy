/* Arxion concept site: shipment tracking (sample data), instant quote estimate, counters. */
const $ = (s, el = document) => el.querySelector(s);

/* tracking: two sample shipments, anything else → "not found" */
const SHIPMENTS = {
  'ARX-48271-UK': { route: 'Manchester → Paris', eta: 'Arriving tomorrow, 10:00–12:00', status: 'In transit', steps: [
    ['Order received', 'Mon 09:12 · Manchester hub'], ['Picked up', 'Mon 14:40 · Driver J. Carter'],
    ['Departed UK hub', 'Mon 22:05 · Dover'], ['Crossed to France', 'Tue 06:30 · Calais'],
    ['Out for delivery', 'Expected tomorrow · Paris'], ['Delivered', '—']], at: 3 },
  'ARX-10935-FR': { route: 'Rotterdam → London', eta: 'Delivered today at 08:47', status: 'Delivered', steps: [
    ['Order received', 'Thu 11:02 · Rotterdam port'], ['Customs cleared', 'Thu 18:20 · Rotterdam'],
    ['Departed hub', 'Fri 03:15 · Hook of Holland'], ['Arrived UK hub', 'Fri 16:45 · Harwich'],
    ['Out for delivery', 'Today 06:30 · London'], ['Delivered', 'Today 08:47 · Signed by M. Patel']], at: 6 },
};
$('#track').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = $('#trackInput').value.trim().toUpperCase();
  const s = SHIPMENTS[id], out = $('#trackOut');
  out.hidden = false; out.style.animation = 'none'; void out.offsetWidth; out.style.animation = '';
  if (!s) { out.innerHTML = `<div class="track-head"><div><b>${id || 'No number'}</b>Not found</div><span class="pill warn">Check number</span></div><p class="hint">We couldn't find that shipment. Try ARX-48271-UK.</p>`; return; }
  out.innerHTML = `<div class="track-head"><div><b>${id}</b>${s.route} · ${s.eta}</div><span class="pill">${s.status}</span></div>
    <ul class="tl">${s.steps.map(([t, d], i) => `<li class="${i < s.at ? 'done' : i === s.at ? 'now' : ''}"><b>${t}</b><small>${d}</small></li>`).join('')}</ul>`;
});

/* quote: simple indicative model, distance × weight × service */
const CITY = { 'London, UK': [51.5, -0.1], 'Manchester, UK': [53.5, -2.2], 'Paris, FR': [48.9, 2.35], 'Rotterdam, NL': [51.9, 4.5],
  'Berlin, DE': [52.5, 13.4], 'Madrid, ES': [40.4, -3.7], 'Casablanca, MA': [33.6, -7.6] };
const MODE = { economy: [0.8, 1.6], standard: [1, 1], express: [1.55, 0.55] };
function km(a, b) {
  const [la1, lo1] = CITY[a], [la2, lo2] = CITY[b], r = Math.PI / 180;
  const h = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h)) * 1.25; // road factor
}
function estimate() {
  const from = $('#qFrom').value, to = $('#qTo').value;
  const kg = Math.max(1, +$('#qKg').value || 1), pal = Math.max(1, +$('#qPal').value || 1);
  const [pm, tm] = MODE[document.querySelector('[name=mode]:checked').value];
  const d = from === to ? 40 : km(from, to);
  const price = Math.round((95 + d * 0.62 + kg * 0.11 + pal * 38) * pm / 5) * 5;
  const days = Math.max(1, Math.round((d / 650 + 0.6) * tm));
  const p = $('#qPrice'), t = $('#qDays');
  p.textContent = `£${price.toLocaleString('en-GB')}`; t.textContent = `${days}–${days + 1} days`;
  [p, t].forEach((x) => { x.classList.add('flash'); setTimeout(() => x.classList.remove('flash'), 300); });
}
$('#quoteForm').addEventListener('input', estimate);
$('#quoteForm').addEventListener('submit', (e) => { e.preventDefault(); toast('Demo site: in a live build this request goes straight to the sales team and CRM.'); });
estimate();

/* counters */
const cio = new IntersectionObserver((es) => es.forEach((x) => {
  if (!x.isIntersecting) return; cio.unobserve(x.target);
  const el = x.target, end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suf || '', t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / 1400), v = end * (1 - (1 - k) ** 3);
    el.textContent = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-GB')) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: .5 });
document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }
const burger = $('#burger'), nav = $('#nav');
burger.onclick = () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
nav.onclick = (e) => e.target.closest('a') && nav.classList.remove('open');
const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && (x.target.classList.add('in'), io.unobserve(x.target))), { threshold: .12 });
document.querySelectorAll('.sec-head, .svc article, .quote-in > *, .about > *, .quotes blockquote, .cta-in').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
