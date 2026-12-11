/* Zenox concept site: class timetable + booking, membership billing toggle, free-trial form. */
const $ = (s, el = document) => el.querySelector(s);

/* timetable (sample week) */
const CLASSES = [
  ['06:30', 'Sunrise HIIT', 'Coach Adam', 'All levels', 20], ['08:00', 'Strength Foundations', 'Coach Sara', 'Beginner', 12],
  ['12:15', 'Lunch Express Burn', 'Coach Malik', 'All levels', 18], ['17:30', 'Power Lifting Club', 'Coach Ryan', 'Advanced', 10],
  ['18:45', 'Spin & Sweat', 'Coach Lina', 'Intermediate', 24], ['20:00', 'Mobility & Recovery', 'Coach Sara', 'All levels', 16],
];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const booked = new Set();
// stable pseudo-random "spots taken" per day/class, so the demo looks alive but consistent
const taken = (d, i) => (d * 7 + i * 13 + 5) % CLASSES[i][4];

function renderDays(active) {
  const today = new Date(), mon = new Date(today); mon.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  $('#days').innerHTML = DAYS.map((d, i) => { const dt = new Date(mon); dt.setDate(mon.getDate() + i);
    return `<button role="tab" class="${i === active ? 'on' : ''}" data-d="${i}" aria-selected="${i === active}"><small>${d}</small><b>${dt.getDate()}</b></button>`; }).join('');
}
function renderClasses(d) {
  const list = CLASSES.filter((_, i) => !(d >= 5 && i % 2)).map((c) => CLASSES.indexOf(c)); // lighter weekend
  $('#classList').innerHTML = list.map((i, n) => {
    const [time, name, coach, lvl, cap] = CLASSES[i], key = `${d}-${i}`;
    const left = cap - taken(d, i) - (booked.has(key) ? 1 : 0);
    return `<li style="animation-delay:${n * 50}ms"><time>${time}</time><div><b>${name}</b><small>${coach} · 45 min</small></div>
      <span class="lvl">${lvl}</span>
      <span class="spots ${left <= 3 ? 'low' : ''}">${left} of ${cap} spots left<i style="--f:${((cap - left) / cap) * 100}%"></i></span>
      <button class="btn btn-lime book ${booked.has(key) ? 'done' : ''}" data-book="${key}">${booked.has(key) ? 'Booked ✓' : 'Book'}</button></li>`;
  }).join('');
}
let day = (new Date().getDay() + 6) % 7;
$('#days').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (!b) return; day = +b.dataset.d; renderDays(day); renderClasses(day); });
$('#classList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-book]'); if (!b) return;
  const k = b.dataset.book, name = CLASSES[+k.split('-')[1]][1];
  booked.has(k) ? (booked.delete(k), toast(`Booking cancelled: ${name}`)) : (booked.add(k), toast(`You're in! ${name} booked. Reminder sent 1h before.`));
  renderClasses(day);
});
renderDays(day); renderClasses(day);

/* billing toggle */
$('#billing').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#billing button').forEach((x) => x.classList.toggle('on', x === b));
  const y = b.dataset.b === 'y';
  document.querySelectorAll('.plan .price b').forEach((el) => {
    el.textContent = `£${y ? el.dataset.y : el.dataset.m}`; el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 300);
  });
  $('#fine').textContent = y ? 'Billed annually. That\'s 2 months free. No joining fee.' : 'No joining fee. Cancel anytime with 30 days\' notice.';
});

/* trial form */
$('#trialForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = e.target.name.value.trim().split(' ')[0];
  $('#trialOk').hidden = false; $('#trialOk').textContent = `✓ You're booked, ${name}! A coach will WhatsApp you within the hour to pick your start day.`;
  e.target.querySelector('button').textContent = 'Free week claimed ✓';
});
document.querySelectorAll('[data-toast]').forEach((b) => b.addEventListener('click', () => toast(b.dataset.toast)));

let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }
const burger = $('#burger'), nav = $('#nav');
burger.onclick = () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
nav.onclick = (e) => e.target.closest('a') && nav.classList.remove('open');
const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && (x.target.classList.add('in'), io.unobserve(x.target))), { threshold: .12 });
document.querySelectorAll('.sec-head, .progs article, .plan, .club-copy, .nutri > *, .trial-in > *').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
