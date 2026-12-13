/* ArtGaming prototype: demo shopping assistant (ONERA Studio).
   Runs fully in the browser on the real catalogue (window.AG): understands budget, use and product type,
   answers store FAQs, recommends products and builds a compatible PC within budget.
   In production the same UI would talk to a hosted AI model with this catalogue as its source. */
(() => {
const A = window.AGX; if (!A) return;
const { P, inNode, money, esc, img, url, wa, ic, norm, $, nodes } = A;
const SS = { get: (k, d) => { try { return JSON.parse(sessionStorage.getItem('ag-' + k)) ?? d; } catch { return d; } }, set: (k, v) => sessionStorage.setItem('ag-' + k, JSON.stringify(v)) };
let st = SS.get('chat', { open: false, msgs: [], ctx: {} });
const save = () => { st.msgs = st.msgs.slice(-60); SS.set('chat', st); };

/* ---------------- knowledge ---------------- */
const GPU = { '5090': 100, '4090': 92, '5080': 82, '4080': 76, '7900xtx': 72, '5070ti': 70, '9070xt': 68, '7900xt': 68, '4070ti': 62, '9070': 62, '5070': 58, '4070super': 56, '7800xt': 54, '4070': 50, '3080': 48, '5060ti': 46, '7700xt': 46, '4060ti': 40, '5060': 40, '3070': 40, '9060xt': 40, '7600xt': 36, '7600': 34, '4060': 34, '3060ti': 32, '3060': 28, '5050': 28, '6650xt': 27, '6600': 26, '4050': 24, '3050': 16, '2050': 10, '1650': 8 };
const gpuOf = (name) => {
  const m = norm(name).match(/\b(rtx|gtx|rx)\s*(\d{4})\s*(ti|xtx|xt|super)?/); if (!m) return null;
  const key = m[2] + (m[3] || ''); const score = GPU[key] ?? GPU[m[2]] ?? 20;
  return { score, label: `${m[1].toUpperCase()} ${m[2]}${m[3] ? ' ' + (m[3] === 'ti' ? 'Ti' : m[3].toUpperCase()) : ''}` };
};
const ramOf = (name) => { const m = norm(name).match(/\b(8|12|16|24|32|48|64)\s*(go|gb)\b/); return m ? +m[1] : 0; };
const USES = {
  esport: { label: 'jeux esport en 1080p', need: 16 },
  aaa: { label: 'jeux AAA en 1440p', need: 40 },
  '4k': { label: 'la 4K et les réglages max', need: 70 },
  creation: { label: 'le montage vidéo et la 3D', need: 34 },
  office: { label: 'la bureautique et les études', need: 0 },
  gaming: { label: 'le gaming', need: 28 },
};
const TYPES = [
  ['accessoires', /tapis de souris|tapis\b|support casque|cable/], ['pc-portables', /portable|laptop|notebook|pc gamer portable/],
  ['cartes-graphiques', /carte graphique|cartes graphiques|\bgpu\b/], ['processeurs', /processeur|\bcpu\b/], ['cartes-meres', /carte mere|cartes meres|motherboard/],
  ['memoire', /\bram\b|memoire|barrette/], ['stockage', /\bssd\b|disque dur|\bhdd\b|nvme|stockage/], ['alimentations', /alimentation|\bpsu\b|bloc d.?alim/],
  ['boitiers', /boitier|\bcase\b/], ['refroidissement', /ventirad|watercooling|water cooling|\baio\b|refroidiss/], ['ecrans', /ecran|moniteur|monitor/],
  ['claviers', /clavier|keyboard/], ['souris', /souris|\bmouse\b/], ['casques', /casque|headset|micro\b/], ['manettes', /manette|controller|joystick/],
  ['consoles', /console|\bps5\b|\bps4\b|playstation|xbox|nintendo|switch/], ['bureaux', /bureau gamer|chaise|fauteuil|\bdesk\b/],
  ['pc-gamer', /\bpc\b|ordinateur|\btour\b|unite centrale|setup|machine|config(uration)? (complete|gamer)/],
];
const NAMES = { 'pc-gamer': 'PC Gamer', 'pc-portables': 'PC portable', 'cartes-graphiques': 'carte graphique', processeurs: 'processeur', 'cartes-meres': 'carte mère', memoire: 'mémoire RAM', stockage: 'SSD', alimentations: 'alimentation', boitiers: 'boîtier', refroidissement: 'refroidissement', ecrans: 'écran', claviers: 'clavier', souris: 'souris', casques: 'casque', manettes: 'manette', consoles: 'console', bureaux: 'bureau gamer', accessoires: 'accessoire', 'stockage-externe': 'stockage externe' };
const typeName = (slug) => NAMES[slug] || (nodes.get(slug)?.name || 'produit').toLowerCase();
const isPC = (t) => t === 'pc-gamer' || t === 'pc-portables';

function parseUse(t) {
  t = t.replace(/\b(pc|ecran|bureau|clavier|casque|chaise|souris|portable) gam(er|ing)\b/g, '$1');
  if (/montage (video|photo)|premiere|davinci|after effects|\b3d\b|blender|rendu|photoshop|autocad|archi|creation|design/.test(t)) return 'creation';
  if (/\b4k\b|2160|ultime|le top|le meilleur|haut de gamme|sans compromis/.test(t)) return '4k';
  if (/1440|\b2k\b|\baaa\b|cyberpunk|call of duty|\bcod\b|elden|red dead|gta|warzone|stream/.test(t)) return 'aaa';
  if (/valorant|\bcs ?2\b|csgo|fortnite|league|\blol\b|apex|fifa|\bfc ?2\d|minecraft|roblox|esport|1080|petit budget gaming/.test(t)) return 'esport';
  if (/bureautique|etude|etudiant|ecole|fac\b|universit|travail|office|word|excel|internet|teletravail|programm|\bcode\b|\bdev\b/.test(t)) return 'office';
  if (/\bjeu|jouer|gaming|gamer|\bgame/.test(t)) return 'gaming';
  return null;
}
function parseBudget(raw) {
  let t = norm(raw).replace(/(rtx|gtx|rx|ryzen\s*\d?|core\s*(i\d|ultra)?\s*\d?|\bi[3579]|ultra\s*\d|ps\d|series)\s*-?\d{3,5}\w*/g, ' ')
    .replace(/\d{3,4}\s*(p|hz|go|gb|to|tb|w|mhz|mm)\b/g, ' ').replace(/\b[248]\s?k\b/g, ' ').replace(/\b(720|1080|1440|2160)\b/g, ' ');
  const nums = [];
  t.replace(/(\d{1,3}(?:[ . ]\d{3})+|\d+(?:[.,]\d+)?)\s*(k\b|mille\b)?/g, (_, n, k) => {
    let v = parseFloat(n.replace(/[ . ](?=\d{3})/g, '').replace(',', '.')); if (k) v *= 1000;
    if (v >= 150 && v <= 500000) nums.push(Math.round(v)); return _;
  });
  if (!nums.length) return /pas de budget|peu importe|sans limite|budget libre/.test(t) ? { min: 0, max: Infinity, any: true } : null;
  if (nums.length >= 2) return { min: Math.min(...nums), max: Math.max(...nums) };
  if (/plus de|minimum|au moins|a partir de|\bmin\b/.test(t)) return { min: nums[0], max: Infinity };
  return { min: 0, max: nums[0] };
}
const FAQ = [
  ['livraison', /livr|delai|expedi|recevoir|arrive|transport|frais de port|shipping|combien de temps/],
  ['paiement', /paiement|payer|paye|cash|espece|carte bancaire|\bcb\b|virement|credit|facilit|plusieurs fois/],
  ['retour', /retour|rembours|echang|annul|changer d.?avis/],
  ['garantie', /garantie|\bsav\b|panne|repar|defect|casse/],
  ['original', /original|authenti|contrefa|\bfaux\b|neuf/],
  ['showroom', /showroom|magasin|adresse|ou etes|ou se trouve|localis|boutique physique|passer vous voir|horaire|ouvert|ferme/],
  ['montage', /montez|montage|monter|assembl|installer windows|windows/],
  ['compat', /compatib|configurateur|composer mon|sur mesure/],
  ['contact', /contact|telephone|numero|appeler|whatsapp|mail|joindre|humain|conseiller|vendeur|quelqu.un/],
];
const ANSWERS = {
  livraison: () => ['Nous livrons partout au Maroc : en général <b>24h à Fès</b> et <b>48 à 72h</b> dans les autres villes. La livraison est <b>gratuite dès 1 000 MAD</b> d\'achat (40 MAD en dessous). Vous pouvez aussi retirer votre commande au showroom de Fès.', ['Comment payer ?', 'Retours et échanges']],
  paiement: () => ['Vous payez <b>à la livraison</b>, en espèces, après avoir vérifié votre colis : aucun paiement en ligne n\'est demandé. Le virement bancaire est aussi possible. Pour un paiement en plusieurs fois, un conseiller peut vous répondre sur WhatsApp.', ['Délais de livraison', 'Parler à un conseiller']],
  retour: () => ['Vous avez <b>14 jours</b> après réception pour retourner un produit non utilisé, dans son emballage d\'origine. Les frais de retour sont à votre charge, sauf si le produit est défectueux.', ['Garantie', 'Parler à un conseiller']],
  garantie: () => ['Tous nos produits sont <b>neufs, 100% originaux</b> et couverts par la <b>garantie constructeur</b>. En cas de panne, contactez-nous : on s\'occupe du suivi avec la marque.', ['Retours et échanges', 'Parler à un conseiller']],
  original: () => ['Oui : tout notre catalogue est <b>neuf et 100% original</b>, acheté auprès de distributeurs officiels, avec la garantie constructeur.', ['Garantie', 'Un PC Gamer']],
  showroom: () => ['Notre showroom est à <b>Al Akkad, 23 Ave Mahmoud Al Aqqad, Fès 30050</b>. Appelez le <a href="tel:+212667969525">06 67 96 95 25</a> avant de passer pour confirmer les horaires et la disponibilité du produit.<br><a class="ai-link" href="https://www.google.com/maps/search/?api=1&query=ArtGaming+23+Avenue+Mahmoud+Al+Aqqad+F%C3%A8s" target="_blank" rel="noopener">Ouvrir l\'itinéraire</a>', ['Délais de livraison', 'Un PC Gamer']],
  montage: () => ['Oui ! On <b>assemble votre PC</b>, on installe Windows et les pilotes, puis on le <b>teste en charge</b> avant de vous le livrer. Donnez-moi votre budget et votre usage, je vous propose une configuration complète.<br><a class="ai-link" href="configurateur.html">Ouvrir le configurateur</a>', ['Un PC Gamer', 'Moins de 10 000 MAD']],
  compat: () => ['Le <a class="ai-link" href="configurateur.html">configurateur PC</a> vérifie automatiquement la compatibilité (socket, mémoire, alimentation). Je peux aussi vous proposer une configuration complète : quel est votre budget ?', ['10 000 – 15 000 MAD', '15 000 – 25 000 MAD']],
  contact: () => [`Un conseiller vous répond rapidement :<br>WhatsApp / téléphone : <a href="tel:+212667969525">06 67 96 95 25</a><br>Fixe : <a href="tel:+212535607340">05 35 60 73 40</a><br>E-mail : <a href="mailto:contact@artgaming.ma">contact@artgaming.ma</a><br><a class="btn btn-wa sm ai-wa" href="${handoff()}" target="_blank" rel="noopener">Continuer sur WhatsApp</a>`, ['Un PC Gamer', 'Livraison & paiement']],
};
const handoff = () => { const c = st.ctx; const bits = [c.type && typeName(c.type), c.use && USES[c.use].label, c.budget && budgetText(c.budget)].filter(Boolean);
  return wa('Bonjour ArtGaming, je viens de l\'assistant du site.' + (bits.length ? ` Je cherche : ${bits.join(', ')}.` : '')); };
const budgetText = (b) => b.any ? 'sans budget précis' : b.max === Infinity ? `plus de ${money(b.min)}` : b.min ? `${money(b.min)} – ${money(b.max)}` : `jusqu'à ${money(b.max)}`;

/* ---------------- recommendation ---------------- */
function reason(p, c) {
  const g = gpuOf(p.n), bits = [];
  if (g && c.use && c.use !== 'office') bits.push(g.score >= USES[c.use].need ? `${g.label} : parfait pour ${USES[c.use].label}` : `${g.label} : un peu juste pour ${USES[c.use].label}`);
  if (c.use === 'office' && /gram|ultra|evo|copilot/i.test(p.n)) bits.push('léger, autonome, idéal pour travailler');
  if (c.use === 'creation' && ramOf(p.n) >= 32) bits.push(`${ramOf(p.n)} Go de RAM pour le montage`);
  if (c.budget && !c.budget.any && c.budget.max !== Infinity) { const d = c.budget.max - p.p; if (d >= 300) bits.push(`${money(d)} sous votre budget`); }
  if (A.off(p) >= 3) bits.push(`-${A.off(p)}% en ce moment`);
  return bits.slice(0, 2).join(' · ');
}
function pickProducts(c) {
  const b = c.budget || { min: 0, max: Infinity }; const pc = isPC(c.type);
  let pool = P.filter((p) => inNode(p, c.type) && p.img.length);
  if (!pool.length) return { items: [], over: false };
  const score = (p) => {
    const g = gpuOf(p.n)?.score ?? 4; let s = (p.s ? 14 : 0) + 8 * Math.min(1, p.p / (b.max === Infinity ? p.p : b.max));
    if (pc) { if (c.use === 'office') s += (/gram|ultra|evo|copilot/i.test(p.n) ? 25 : 0) + ramOf(p.n) / 4 - g / 10; else s += g + (c.use === 'creation' ? ramOf(p.n) / 2 : 0); }
    else if (c.type === 'cartes-graphiques') s += g;
    return s;
  };
  let fit = pool.filter((p) => p.p <= b.max * 1.03 && p.p >= b.min * 0.9);
  if (!pc && fit.some((p) => p.s)) fit = fit.filter((p) => p.s);
  if (fit.length) {
    if (!pc && b.any) { const s = [...fit].sort((x, y) => x.p - y.p); const at = (r) => s[Math.min(s.length - 1, Math.floor(s.length * r))]; return { items: [...new Set([at(.1), at(.5), at(.92)])], tiers: true }; }
    return { items: fit.sort((x, y) => score(y) - score(x)).slice(0, 3) };
  }
  const above = pool.filter((p) => p.p > b.max && p.p <= b.max * 1.5).sort((x, y) => (pc ? 0 : y.s - x.s) || x.p - y.p).slice(0, 3);
  if (above.length) return { items: above, over: true };
  if (b.max !== Infinity && pool.some((p) => p.p > b.max)) return { items: pool.filter((p) => p.p > b.max).sort((x, y) => (y.s - x.s) || x.p - y.p).slice(0, 3), none: true };
  return { items: pool.sort((x, y) => y.p - x.p).slice(0, 3), under: true };
}
function loadCompat() { return window.COMPAT ? Promise.resolve() : new Promise((res) => { const s = document.createElement('script'); s.src = 'assets/compat.js?v=87ea1d2e'; s.onload = res; s.onerror = res; document.head.appendChild(s); }); }
function buildWithin(c) {
  for (const k of [1, .94, .88, .82, .76, .7]) { const b = buildAt(c, k); if (b && b.total <= c.budget.max * 1.02) return b; }
  return null;
}
function buildAt(c, k) {
  const C = window.COMPAT; if (!C || !c.budget || c.budget.max === Infinity || c.budget.max < 5000) return null;
  const B = c.budget.max * k, use = c.use || 'gaming';
  const pool = (slug, f) => P.filter((p) => p.s && inNode(p, slug) && (!f || f(p))).sort((a, b) => a.p - b.p);
  const W = use === 'office' ? { gpu: 0, cpu: .3, mb: .2, ram: .14, ssd: .12, psu: .1, case: .14 } : use === 'creation' ? { gpu: .34, cpu: .24, mb: .11, ram: .11, ssd: .08, psu: .06, case: .06 } : { gpu: .44, cpu: .19, mb: .11, ram: .08, ssd: .07, psu: .06, case: .05 };
  const best = (arr, cap, f = () => true) => { const ok = arr.filter(f); const under = ok.filter((p) => p.p <= cap); return under.length ? under[under.length - 1] : ok[0]; };
  const s = {}; const mbs = pool('cartes-meres');
  if (W.gpu) { const g = pool('cartes-graphiques', (p) => gpuOf(p.n)).filter((p) => p.p <= B * W.gpu); s.gpu = g.sort((a, b) => gpuOf(b.n).score - gpuOf(a.n).score || a.p - b.p)[0] || pool('cartes-graphiques', (p) => gpuOf(p.n))[0]; }
  // choose the CPU by whole-platform cost: CPU + cheapest matching board + cheapest matching RAM
  const rams = pool('memoire', (p) => C.isDesktopRam(p.n));
  const ddrOf = (m) => C.mbDdr(m.n, C.socketMb(m.n)) || (C.socketMb(m.n) === 'AM5' ? 5 : 4);
  const ramFor = (m) => rams.filter((r) => C.ddr(r.n) === ddrOf(m));
  const boards = (cpu) => mbs.filter((m) => C.socketMb(m.n) === C.socketCpu(cpu.n) && ramFor(m).length);
  const plat = (cpu) => { const bs = boards(cpu); return bs.length ? cpu.p + Math.min(...bs.map((m) => m.p + ramFor(m)[0].p)) : Infinity; };
  const cpus = pool('processeurs', (p) => (W.gpu || C.igpu(p.n)) && plat(p) < Infinity);
  const capP = B * (W.cpu + W.mb + W.ram);
  s.cpu = best(cpus, B * W.cpu, (p) => plat(p) <= capP) || [...cpus].sort((a, b) => plat(a) - plat(b))[0];
  if (!s.cpu) return null;
  const left = capP - s.cpu.p;
  const bs = boards(s.cpu).filter((m) => m.p + ramFor(m)[0].p <= left);
  s.mb = best(bs.length ? bs : boards(s.cpu), B * W.mb);
  s.ram = best(ramFor(s.mb), Math.max(B * W.ram, left - s.mb.p));
  s.ssd = best(pool('stockage', (p) => /nvme|m\.2|ssd/i.test(p.n)), B * W.ssd);
  const need = Math.ceil((75 + C.cpuW(s.cpu.n) + (s.gpu ? C.gpuW(s.gpu.n) : 0)) * 1.4 / 50) * 50;
  s.psu = best(pool('alimentations', (p) => C.psuW(p.n) >= need), B * W.psu);
  s.case = best(pool('boitiers'), B * W.case);
  if (!C.cooler(s.cpu.n)) s.cool = pool('refroidissement', (p) => C.isCooler(p.n))[0];
  const parts = Object.values(s).filter(Boolean); const total = parts.reduce((t, p) => t + p.p, 0);
  if (parts.length < 6) return null;
  return { s, parts, total };
}

/* ---------------- rendering ---------------- */
const cardHtml = (p, why, tier) => `<div class="ai-card"><a href="${url(p)}" class="ai-ci"><img src="${img(p)}" alt=""></a><div class="ai-cb">
  ${tier ? `<span class="ai-tier">${tier}</span>` : ''}<a class="ai-cn" href="${url(p)}">${esc(p.n)}</a>${why ? `<small>${why}</small>` : ''}
  <div class="ai-cf"><b>${money(p.p)}</b>${p.s ? `<button class="ai-add" data-add="${p.id}">${ic('cart')}Ajouter</button>` : `<a class="ai-add ghost" href="${wa('Bonjour, je souhaite commander : ' + p.n)}" target="_blank" rel="noopener">Sur commande</a>`}</div></div></div>`;
const buildHtml = (b) => `<div class="ai-build"><div class="ai-bh"><span>${ic('cpu')}Configuration sur mesure</span><b>${money(b.total)}</b></div>
  <ul>${[['Processeur', b.s.cpu], ['Carte graphique', b.s.gpu], ['Carte mère', b.s.mb], ['Mémoire', b.s.ram], ['Stockage', b.s.ssd], ['Alimentation', b.s.psu], ['Boîtier', b.s.case], ['Ventirad', b.s.cool]].filter(([, p]) => p).map(([l, p]) => `<li><span>${l}</span>${esc(p.n.split(/ [–-] |\(/)[0].slice(0, 46))}</li>`).join('')}</ul>
  <small>${ic('check')}Compatibilité vérifiée · pièces en stock · montage et tests inclus sur demande</small>
  <a class="btn btn-red sm block" href="configurateur.html?c=${b.parts.map((p) => p.id).join(',')}">Ouvrir dans le configurateur</a></div>`;

function push(who, html, chips = []) { st.msgs.push({ who, html, chips }); save(); draw(); }
let busy = false;
function bot(html, chips, delay) {
  busy = true; draw(true);
  setTimeout(() => { busy = false; push('bot', html, chips); }, delay ?? Math.min(1500, 450 + html.replace(/<[^>]+>/g, '').length * 4));
}
function draw(typing) {
  const body = $('#aiBody'); if (!body) return;
  const last = st.msgs.length - 1;
  body.innerHTML = st.msgs.map((m, i) => `<div class="ai-m ${m.who}">${m.who === 'bot' ? '<span class="ai-av">AG</span>' : ''}<div class="ai-bub">${m.html}</div></div>${m.who === 'bot' && i === last && m.chips?.length && !typing ? `<div class="ai-chips">${m.chips.map((c) => `<button data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}`).join('')
    + (typing || busy ? '<div class="ai-m bot"><span class="ai-av">AG</span><div class="ai-bub ai-typing"><i></i><i></i><i></i></div></div>' : '');
  const bots = body.querySelectorAll('.ai-m.bot'), lb = bots[bots.length - 1];
  body.scrollTop = !typing && lb && lb.offsetHeight > body.clientHeight * .6 ? lb.offsetTop - 12 : body.scrollHeight;
}

/* ---------------- dialogue ---------------- */
const START = ['Un PC Gamer', 'Un PC portable', 'Une carte graphique', 'Un écran gamer', 'Livraison & paiement', 'Garantie & retours'];
const greet = () => bot(`Bonjour ! Je suis l'<b>assistant ArtGaming</b>. Dites-moi ce que vous cherchez et votre budget : je vous conseille le meilleur PC, portable ou composant de notre catalogue. Je réponds aussi à vos questions sur la livraison, le paiement ou la garantie.`, START, 500);
const askUse = () => bot(`Très bien, un <b>${typeName(st.ctx.type)}</b>. Vous allez surtout l'utiliser pour quoi ?`, ['Jeux esport (Valorant, Fortnite)', 'Jeux AAA en 1440p', '4K, le top du top', 'Montage vidéo, 3D', 'Bureautique, études']);
const askBudget = () => bot(`Et quel est votre budget${st.ctx.use ? ` pour ${USES[st.ctx.use].label}` : ''} ?`, isPC(st.ctx.type) ? ['Moins de 10 000 MAD', '10 000 – 15 000 MAD', '15 000 – 25 000 MAD', 'Plus de 25 000 MAD'] : ['Moins de 1 500 MAD', '1 500 – 4 000 MAD', '4 000 – 8 000 MAD', 'Pas de budget précis']);

async function recommend() {
  const c = st.ctx; const r = pickProducts(c);
  if (!r.items.length) return bot(`Nous n'avons pas de ${typeName(c.type)} disponible en ligne en ce moment. Un conseiller peut vérifier l'arrivage pour vous.<br><a class="btn btn-wa sm ai-wa" href="${handoff()}" target="_blank" rel="noopener">Demander sur WhatsApp</a>`, ['Nouveau besoin']);
  let head;
  if (r.tiers) head = `Voici trois options en stock, du plus abordable au haut de gamme :`;
  else if (r.over) head = `Rien ne correspond exactement à ${budgetText(c.budget)}. Voici les options les plus proches, légèrement au-dessus :`;
  else if (r.none) head = `Notre gamme commence au-dessus de ${money(c.budget.max)} pour ce besoin. Voici les options les plus abordables :`;
  else if (r.under) head = `Votre budget dépasse notre gamme actuelle : voici nos meilleures options.`;
  else head = `Pour ${c.use ? USES[c.use].label : 'votre besoin'}, ${budgetText(c.budget)}, voici ma sélection :`;
  const tiers = ['Petit budget', 'Équilibré', 'Haut de gamme'];
  let html = `${head}<div class="ai-cards">${r.items.map((p, i) => cardHtml(p, reason(p, c), r.tiers ? tiers[i] : i === 0 && !r.over ? 'Mon choix n°1' : '')).join('')}</div>`;
  if (c.type === 'pc-gamer') {
    await loadCompat(); const b = buildWithin(c);
    if (b) html += `<p style="margin-top:12px">Je peux aussi vous monter une configuration sur mesure avec nos pièces en stock :</p>${buildHtml(b)}`;
  }
  if (isPC(c.type) && r.items.some((p) => !p.s)) html += '<p class="ai-note">« Sur commande » : on confirme le délai avec vous avant de valider.</p>';
  bot(html, ['Moins cher', 'Plus puissant', c.type === 'pc-gamer' ? 'Plutôt un portable' : 'Plutôt un PC fixe', 'Parler à un conseiller'], 1300);
}
function search(text, t) {
  const q = norm(text).replace(/\b(prix|combien|coute|chhal|ch?hal|bch?hal|dispo|disponible|stock|vous|avez|est ?ce|que|qu|la|le|les|un|une|des|de|du|en|il|y|a|svp|stp|bonjour|salam|je|cherche|veux|voudrais|bghit|wach|kayn|kayna|3ndkom|ndkom|quel|quelle|est|pour|moi|me|mon|ma)\b|[?!.,']/g, ' ').replace(/\s+/g, ' ').trim();
  const SYN = { ps5: 'playstation 5', ps4: 'playstation 4', switch: 'nintendo switch', xbox: 'manette xbox' };
  const qs = [q, ...Object.entries(SYN).filter(([k]) => new RegExp('\\b' + k + '\\b').test(q)).map(([k, v]) => q.replace(k, v))];
  const hit = new Map();
  if (q.length >= 2) qs.forEach((x) => A.search(x, 14).forEach((p) => { const n = norm(p.n), i = n.indexOf(x), j = n.indexOf(x.split(' ')[0]); const sc = (i >= 0 ? i : j >= 0 ? j + 30 : 99) + (p.s ? 0 : 8); if (!hit.has(p.id) || hit.get(p.id)[1] > sc) hit.set(p.id, [p, sc]); }));
  const res = [...hit.values()].sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  if (!res.length) return false;
  const one = res.length === 1 || norm(res[0].n).includes(q);
  bot(`${/prix|combien|chhal|coute/.test(t) ? 'Voici les prix' : 'Voici ce que j\'ai trouvé'} pour « ${esc(q)} » :<div class="ai-cards">${res.slice(0, one ? 2 : 4).map((p) => cardHtml(p, p.s ? 'En stock · livré en 24–72h' : 'Sur commande', '')).join('')}</div>`, ['Un PC Gamer', 'Livraison & paiement', 'Parler à un conseiller']);
  return true;
}

function handle(text) {
  const t = norm(text); const c = st.ctx;
  if (/^(nouveau besoin|recommencer|reset)/.test(t)) { st.ctx = {}; save(); return bot('D\'accord, on repart de zéro. Que cherchez-vous ?', START); }
  if (/^moins cher/.test(t) && c.type) { const m = c.budget && c.budget.max !== Infinity ? c.budget.max : 15000; c.budget = { min: 0, max: Math.round(m * .75 / 500) * 500 }; save(); return recommend(); }
  if (/^plus puissant/.test(t) && c.type) { const m = c.budget && c.budget.max !== Infinity ? c.budget.max : 15000; c.budget = { min: Math.round(m * .95), max: Math.round(m * 1.4 / 500) * 500 }; if (c.use === 'esport') c.use = 'aaa'; save(); return recommend(); }
  if (/^plutot un portable/.test(t)) { c.type = 'pc-portables'; save(); return c.budget ? recommend() : askBudget(); }
  if (/^plutot un pc fixe/.test(t)) { c.type = 'pc-gamer'; save(); return c.budget ? recommend() : askBudget(); }
  if (/^parler a un conseiller/.test(t)) return bot(ANSWERS.contact()[0], ['Nouveau besoin']);
  if (/^livraison & paiement/.test(t)) return bot(ANSWERS.livraison()[0] + '<br><br>' + ANSWERS.paiement()[0], ['Garantie & retours', 'Un PC Gamer']);
  if (/^garantie & retours/.test(t)) return bot(ANSWERS.garantie()[0] + '<br><br>' + ANSWERS.retour()[0], ['Livraison & paiement', 'Un PC Gamer']);

  const type = (TYPES.find(([, re]) => re.test(t)) || [])[0]; const use = parseUse(t); const budget = parseBudget(text);
  const faq = (FAQ.find(([, re]) => re.test(t)) || [])[0];
  const greetOnly = /^(bonjour|bonsoir|salut|salam|slm|hello|hi|hey|coucou|ahlan|labas)\b/.test(t) && t.split(' ').length <= 3;
  if (greetOnly) return bot('Bonjour ! Que puis-je faire pour vous ? Un conseil d\'achat, une question sur une commande ?', START);
  if (/^(merci|chokran|shukran|top|parfait|super|genial)/.test(t)) return bot('Avec plaisir ! Autre chose ? Je reste là si besoin.', ['Nouveau besoin', 'Parler à un conseiller']);
  const modelish = /\b(rtx|gtx|rx|ryzen|core|i[3579]|ps[45]|xbox|switch|logitech|razer|corsair|hyperx|steelseries|asus|msi|gigabyte|lg|samsung|aoc|dell|hp|lenovo)\b/.test(t);
  if (faq && !budget && !(use === 'creation' && faq === 'montage') && (!type || /\?|comment|est.ce|combien de temps|vous/.test(t))) { const [h, ch] = ANSWERS[faq](); return bot(h, ch); }
  if (modelish && !budget && !use && search(text, t)) return;
  if (type || use || budget) {
    if (type) { if (type !== c.type) { delete c.budget; if (!isPC(type)) delete c.use; } c.type = type; }
    if (use) c.use = use; if (budget) c.budget = budget;
    if (!c.type) c.type = use === 'office' ? 'pc-portables' : 'pc-gamer';
    save();
    if (isPC(c.type) && !c.use) return askUse();
    if (!c.budget) return askBudget();
    return recommend();
  }
  if (search(text, t)) return;
  bot('Je n\'ai pas bien compris, désolé. Je peux vous conseiller un PC, un portable ou un composant selon votre budget, ou répondre à vos questions sur la livraison, le paiement et la garantie.', [...START.slice(0, 4), 'Parler à un conseiller']);
}

/* ---------------- shell ---------------- */
document.body.insertAdjacentHTML('beforeend', `
<button class="ai-fab" id="aiFab" aria-label="Ouvrir l'assistant"><span class="ai-fab-i"><svg class="i" viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M12 8.6l.8 1.7 1.8.7-1.8.7-.8 1.7-.8-1.7-1.8-.7 1.8-.7z" fill="currentColor"/></svg></span><span class="ai-fab-x">${ic('x')}</span></button>
<div class="ai-tease" id="aiTease" hidden><button class="ai-tx" aria-label="Fermer">${ic('x')}</button><b>Besoin d'aide pour choisir ?</b>Je vous conseille le bon PC selon votre budget.</div>
<section class="ai-panel" id="aiPanel" aria-label="Assistant ArtGaming" aria-hidden="true">
  <header class="ai-h"><span class="ai-av lg">AG</span><div><b>Assistant ArtGaming</b><small><i></i>En ligne · répond instantanément</small></div>
    <button class="ai-hb" id="aiReset" aria-label="Nouvelle conversation" title="Nouvelle conversation"><svg class="i" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg></button><button class="ai-hb" id="aiClose" aria-label="Fermer">${ic('x')}</button></header>
  <div class="ai-body" id="aiBody" aria-live="polite"></div>
  <form class="ai-in" id="aiForm"><input id="aiQ" autocomplete="off" placeholder="Ex. PC pour Valorant, budget 12 000 MAD" aria-label="Votre message"><button aria-label="Envoyer"><svg class="i" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
  <p class="ai-foot">Démo : conseils générés à partir du catalogue réel ArtGaming</p>
</section>`);
const panel = $('#aiPanel'), fab = $('#aiFab'), tease = $('#aiTease');
function setOpen(on) {
  st.open = on; save(); panel.classList.toggle('on', on); document.body.classList.toggle('ai-open', on); fab.classList.toggle('on', on); panel.setAttribute('aria-hidden', !on);
  document.body.classList.toggle('ai-lock', on && innerWidth <= 760);
  if (on) { tease.hidden = true; SS.set('tease', 1); if (!st.msgs.length) greet(); else draw(); setTimeout(() => innerWidth > 760 && $('#aiQ').focus(), 250); }
}
fab.addEventListener('click', () => setOpen(!st.open));
// phones: the button steps aside while a page's main buttons pass through the bottom of the screen
if ('IntersectionObserver' in window) {
  const near = new Set();
  const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target))); document.body.classList.toggle('ai-aside', near.size > 0 && innerWidth <= 760); }, { rootMargin: '-68% 0px -56px 0px' });
  document.querySelectorAll('.buy, .btn-wa, .btn-red, #toWa').forEach((el) => { if (!el.closest('.buybar, .ai-panel')) io.observe(el); });
}
$('#aiClose').addEventListener('click', () => setOpen(false));
$('#aiReset').addEventListener('click', () => { st.msgs = []; st.ctx = {}; save(); greet(); });
tease.addEventListener('click', (e) => { tease.hidden = true; SS.set('tease', 1); if (!e.target.closest('.ai-tx')) setOpen(true); });
$('#aiForm').addEventListener('submit', (e) => { e.preventDefault(); const q = $('#aiQ'); const v = q.value.trim(); if (!v || busy) return; q.value = ''; push('user', esc(v)); handle(v); });
$('#aiBody').addEventListener('click', (e) => { const b = e.target.closest('[data-chip]'); if (!b || busy) return; push('user', esc(b.dataset.chip)); handle(b.dataset.chip); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.open) setOpen(false); });
if (st.open) setOpen(true); else if (!SS.get('tease')) setTimeout(() => { if (!st.open) tease.hidden = false; }, 6000);
window.AGAI = { _build: (c, k) => buildAt(c, k), open: () => setOpen(true), ask: (q) => { setOpen(true); push('user', esc(q)); handle(q); } };
})();
