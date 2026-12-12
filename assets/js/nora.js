/* ==========================================================================
   Nora, the live AI receptionist (#nora). Voice call in the browser.
   - POST <noraEndpoint>nora-call  → { token, setup, callId }: a single-use token;
     the real key never leaves the automation server.
   - POST <noraEndpoint>nora-lead  → sends the notes to the team (only if the
     visitor gave an email).
   On localhost it talks to `node tools/voice-test/server.mjs` instead.
   ========================================================================== */
(() => {
  const root = document.getElementById('nora');
  if (!root) return;
  const API = location.hostname === 'localhost' ? 'http://localhost:5630/' : (window.ONERA_SITE || {}).noraEndpoint;
  const WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=';
  const LIMIT = 180; // seconds (the server's pass also expires soon after)
  const RING = 1200; // shortest ring before she picks up (about one double ring), so it still feels like a call
  // Cloudflare Turnstile (off while turnstileSiteKey is empty): an invisible check that the caller is a person
  const HUMAN_KEY = location.hostname === 'localhost' ? '' : (window.ONERA_SITE || {}).turnstileSiteKey;
  let tsLoad = null, tsBox = null, tsId = null;
  const loadHuman = () => tsLoad || (tsLoad = new Promise((ok, no) => {
    window.oneraHuman = ok;
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=oneraHuman&render=explicit';
    s.async = true;
    s.onerror = () => { tsLoad = null; no(new Error('human')); };
    document.head.appendChild(s);
  }));
  async function human() {
    if (!HUMAN_KEY) return '';
    await loadHuman();
    if (!tsBox) { tsBox = document.createElement('div'); tsBox.className = 'nr-human'; stage.parentNode.appendChild(tsBox); }
    if (tsId !== null) window.turnstile.remove(tsId);
    return new Promise((ok, no) => {
      const fail = () => no(Object.assign(new Error('human'), { human: true }));
      const t = setTimeout(fail, 60000);
      tsId = window.turnstile.render(tsBox, {
        sitekey: HUMAN_KEY, action: 'nora_call', appearance: 'interaction-only', language: pageLang(),
        callback: (v) => { clearTimeout(t); ok(v); }, 'error-callback': () => { clearTimeout(t); fail(); return true; }, 'timeout-callback': fail,
      });
    });
  }
  const EMAIL = /[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}/i;
  const $ = (id) => document.getElementById(id);
  const stage = $('nrCall'), after = $('nrAfter'), stateEl = $('nrState');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const notes = {};
  let call = null, lastId = null, lang = null;

  /* ---------- small UI helpers ---------- */
  let shown = '';
  const state = (s) => { if (s !== shown) { shown = s; stateEl.textContent = s; } };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const bars = Array.from({ length: 27 }, () => $('nrWave').appendChild(document.createElement('i')));

  /* ---------- dotted wires: you → Nora → your system ---------- */
  const box = $('nrStage'), svg = $('nrWires'), pad = $('nrPad'), card = stage.parentNode;
  const rows = [...root.querySelectorAll('[data-note]')];
  const path = (cls) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('class', cls);
    if (cls === 'p') p.setAttribute('pathLength', 1);
    return svg.appendChild(p);
  };
  const says = [...root.querySelectorAll('.nr-say')].map((el) => ({ el, w: path('w in') }));
  const feeds = rows.map((el) => ({ el, w: path('w out'), p: path('p') }));
  function wires() {
    const o = box.getBoundingClientRect(), wide = matchMedia('(min-width: 1024px)').matches;
    const at = (el) => {
      const r = el.getBoundingClientRect(), x = r.left - o.left, y = r.top - o.top;
      return { l: x, r: x + r.width, t: y, b: y + r.height, cx: x + r.width / 2, cy: y + r.height / 2 };
    };
    const c = at(card), panel = at(pad.querySelector('.nr-panel'));
    const set = (els, x1, y1, x2, y2) => {
      const d = wide ? `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}` : `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;
      for (const e of els) e.setAttribute('d', d);
    };
    says.forEach(({ el, w }, i) => {
      w.style.display = wide ? '' : 'none';
      const r = at(el);
      if (wide) set([w], r.r + 8, r.t + el.offsetHeight / 2, c.l - 8, c.t + 190 + i * 22);
    });
    const n = feeds.length;
    feeds.forEach(({ el, w, p }, i) => {
      if (wide) set([w, p], c.r + 8, c.cy + (i - (n - 1) / 2) * 20, panel.l - 8, at(el).cy);
      else set([w, p], c.cx + (i - (n - 1) / 2) * 22, c.b + 10, panel.l + (panel.r - panel.l) * (i + 0.5) / n, at(pad).t - 8);
    });
  }
  new ResizeObserver(wires).observe(box);
  for (const el of [pad, ...says.map((s) => s.el)]) new ResizeObserver(wires).observe(el);

  // a spark runs down the wire, then the line fills in
  function land(el, v, still) {
    const { p } = feeds.find((f) => f.el === el);
    p.classList.remove('go');
    void p.getBoundingClientRect();
    p.classList.add('go');
    setTimeout(() => {
      if (!still()) return;
      el.querySelector('dd').textContent = v;
      el.classList.add('is-on');
      el.classList.remove('is-new');
      void el.offsetWidth;
      el.classList.add('is-new');
    }, calm ? 0 : 620);
  }
  const feed = (t) => { $('nrFeed').textContent = t; };
  function note(k, v) {
    const el = root.querySelector(`[data-note="${k}"]`);
    v = String(v || '').trim().slice(0, 200);
    if (!el || !v || notes[k] === v || /^(not (provided|given|specified|mentioned)|unknown|none|n\/a)\b/i.test(v)) return;
    notes[k] = v;
    land(el, v, () => notes[k] === v);
  }
  function clearNotes() {
    for (const el of rows) {
      delete notes[el.dataset.note];
      el.classList.remove('is-on', 'is-new');
      el.querySelector('dd').textContent = '…';
    }
  }

  /* ---------- waiting for a call: an example plays in the panel ---------- */
  const SAMPLE = { name: 'Sarah', business: 'Flower shop', problem: 'Missed calls on weekends', best_fit: 'AI receptionist', email: 'sarah@example.com', time: 'Tomorrow morning' };
  let seen = false, demoT = 0, demoI = 0;
  const waiting = () => seen && stage.dataset.mode === 'idle';
  function demo() {
    clearTimeout(demoT);
    if (!waiting()) return;
    if (demoI === rows.length) { clearNotes(); demoI = 0; demoT = setTimeout(demo, 900); return; }
    const el = rows[demoI++];
    land(el, SAMPLE[el.dataset.note], waiting);
    demoT = setTimeout(demo, calm ? 0 : demoI === rows.length ? 5000 : 1500);
    if (calm && demoI === rows.length) clearTimeout(demoT);
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { demo(); if (HUMAN_KEY) loadHuman().catch(() => {}); } else clearTimeout(demoT); }, { threshold: 0.1 }).observe(box);

  function typing(on) {
    $('nrForm').hidden = !on;
    $('nrType').setAttribute('aria-expanded', on);
  }
  function mode(m) {
    const on = m === 'ringing' || m === 'live';
    stage.dataset.mode = m;
    stage.dataset.turn = '';
    stage.classList.remove('is-settled');
    $('nrStart').hidden = on;
    $('nrEnd').hidden = !on;
    $('nrMute').hidden = $('nrType').hidden = m !== 'live';
    $('nrClock').hidden = m === 'idle' || m === 'ringing';
    $('nrStart').querySelector('span').textContent = m === 'ended' ? 'Call again' : 'Tap to talk';
    $('nrMute').setAttribute('aria-pressed', 'false');
    for (const b of root.querySelectorAll('[data-lang]')) b.disabled = on;
    feed(m === 'idle' ? 'Example' : m === 'ended' ? 'Call ended' : m === 'live' ? 'Receiving…' : 'Waiting');
    if (m === 'idle') { clearNotes(); demoI = 0; demo(); } else clearTimeout(demoT);
    typing(false);
    if (m !== 'live') $('nrCap').textContent = '';
    else setTimeout(() => stage.dataset.mode === 'live' && stage.classList.add('is-settled'), 950);
  }

  /* ---------- language of the call ---------- */
  const pageLang = () => (document.documentElement.lang === 'fr' ? 'fr' : 'en');
  function showLang() {
    for (const b of root.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === (lang || pageLang()));
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (b) { lang = b.dataset.lang; showLang(); }
  });
  window.addEventListener('onera:lang', showLang);
  showLang();

  /* ---------- sound ---------- */
  const WORKLET = `registerProcessor('nora-mic', class extends AudioWorkletProcessor {
    constructor() { super(); this.b = new Int16Array(Math.round(sampleRate / 20)); this.n = 0; this.s = 0; }
    process(i) { const x = i[0][0]; if (x) for (const v of x) { const q = Math.max(-1, Math.min(1, v)); this.b[this.n++] = q * 32767; this.s += q * q;
      if (this.n === this.b.length) { this.port.postMessage({ pcm: this.b.slice().buffer, rms: Math.sqrt(this.s / this.n) }); this.n = 0; this.s = 0; } } return true; } });`;
  const b64 = (buf) => { let s = ''; for (const v of new Uint8Array(buf)) s += String.fromCharCode(v); return btoa(s); };
  const tx = (c, o) => { if (c.ws && c.ws.readyState === 1) c.ws.send(JSON.stringify(o)); };
  function hush(c) { for (const s of c.sources) s.stop(); c.sources.clear(); c.next = 0; }
  function play(c, data) {
    const bin = atob(data), n = bin.length >> 1, buf = c.out.createBuffer(1, n, 24000), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | bin.charCodeAt(2 * i + 1) << 8; if (v > 32767) v -= 65536; ch[i] = v / 32768; }
    const s = c.out.createBufferSource();
    s.buffer = buf;
    s.connect(c.an);
    c.next = Math.max(c.next, c.out.currentTime + 0.05);
    s.start(c.next);
    c.next += buf.duration;
    c.sources.add(s);
    s.onended = () => c.sources.delete(s);
  }
  // phone sounds: ringing while connecting, two beeps at the end
  function tone(ctx, freqs, at, len) {
    const g = ctx.createGain();
    g.connect(ctx.destination);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.05, at + 0.02);
    g.gain.setValueAtTime(0.05, at + len - 0.03);
    g.gain.linearRampToValueAtTime(0, at + len);
    return freqs.map((f) => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(g); o.start(at); o.stop(at + len); return o; });
  }
  function ring(c) {
    if (call !== c || c.t0) return;
    const t = c.out.currentTime + 0.05;
    c.ringing = [...tone(c.out, [400, 450], t, 0.4), ...tone(c.out, [400, 450], t + 0.6, 0.4)];
    c.ringT = setTimeout(() => ring(c), 2600);
  }
  function stopRing(c) {
    clearTimeout(c.ringT);
    for (const o of c.ringing || []) try { o.stop(); } catch { /* already stopped */ }
  }

  /* ---------- the call ---------- */
  async function start() {
    if (call) return;
    const c = call = { sources: new Set(), next: 0, muted: false, level: 0, pend: [], early: [], said: false, line: '' };
    lastId = null;
    after.hidden = true;
    mode('ringing');
    clearNotes();
    state('Calling…');
    $('nrEnd').focus({ preventScroll: true });
    try {
      // both created inside the click, or phones keep them silent
      c.out = new AudioContext({ sampleRate: 24000 });
      c.in = new AudioContext(navigator.userAgent.includes('Firefox') ? {} : { sampleRate: 16000 });
      c.out.resume();
      c.in.resume();
      c.an = c.out.createAnalyser();
      c.an.fftSize = 64;
      c.an.connect(c.out.destination);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (call !== c) { stream.getTracks().forEach((t) => t.stop()); return; }
      c.stream = stream;
      c.rang = Date.now();
      ring(c);
      const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
      await c.in.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);
      const proof = await human();
      if (call !== c) return;
      const r = await fetch(`${API}nora-call`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: lang || pageLang(), human: proof }),
        signal: AbortSignal.timeout(15000),
      });
      const j = await r.json().catch(() => ({}));
      if (call !== c) return;
      if (!r.ok || !j.token) throw Object.assign(new Error('no token'), { why: r.status === 429 ? j.error : '' });
      c.id = j.callId;
      c.ws = new WebSocket(WS + encodeURIComponent(j.token));
      c.ws.binaryType = 'arraybuffer';
      c.ws.onopen = () => tx(c, { setup: j.setup });
      c.ws.onmessage = (e) => { if (call === c) receive(c, JSON.parse(typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data))); };
      c.ws.onclose = () => { if (call === c) stop(c.t0 ? 'The call dropped. Please try again.' : 'Nora can’t pick up right now. Send us a message below.'); };
    } catch (e) {
      if (call !== c) return;
      stop(e.name === 'NotAllowedError' || e.name === 'NotFoundError' ? 'Please allow the microphone, then try again'
        : e.human || e.why === 'human' ? 'We couldn’t confirm you’re a person. Please try again.'
        : e.why === 'visitor' ? 'You’ve had your calls with Nora today. Send us a message below.'
        : e.why === 'wait' ? 'Please wait a few minutes before calling again.'
        : e.why ? 'Nora is busy today. Send us a message below.' : 'Nora can’t pick up right now. Send us a message below.');
    }
  }

  function pickUp(c) {
    if (call !== c || c.t0) return;
    clearTimeout(c.pickT);
    c.t0 = Date.now();
    stopRing(c);
    mode('live');
    const n = new AudioWorkletNode(c.in, 'nora-mic');
    c.in.createMediaStreamSource(c.stream).connect(n);
    n.port.onmessage = (e) => {
      // hold the mic back while she says hello, so an echo can't cut her off
      if (call !== c || c.muted || (!c.greeted && Date.now() - c.t0 < 14000)) return;
      c.level = e.data.rms;
      if (e.data.rms > 0.02 && !c.sources.size) c.lastVoice = Date.now();
      tx(c, { realtimeInput: { audio: { data: b64(e.data.pcm), mimeType: `audio/pcm;rate=${c.in.sampleRate}` } } });
    };
    for (const d of c.early.splice(0)) play(c, d);
    c.timer = setInterval(() => {
      const s = (Date.now() - c.t0) / 1000;
      $('nrClock').textContent = fmt(s);
      if (s >= LIMIT) stop('Three minutes reached');
    }, 500);
    requestAnimationFrame(draw);
  }

  function receive(c, m) {
    // ask for her hello while it still rings; she picks up when it arrives (or after 3.5 s at most)
    if (m.setupComplete) {
      tx(c, { realtimeInput: { text: '[The visitor just connected. Say your full opening line now.]' } });
      c.pickT = setTimeout(() => pickUp(c), 3500);
    }
    const s = m.serverContent;
    if (s) {
      if (s.interrupted) { hush(c); c.line = ''; c.hang = c.grace = 0; }
      for (const p of (s.modelTurn && s.modelTurn.parts) || []) {
        if (!p.inlineData) continue;
        c.said = true;
        c.lastVoice = 0;
        if (c.t0) play(c, p.inlineData.data);
        else {
          c.early.push(p.inlineData.data);
          if (c.early.length === 1) { clearTimeout(c.pickT); c.pickT = setTimeout(() => pickUp(c), Math.max(0, RING - (Date.now() - c.rang))); }
        }
      }
      if (s.outputTranscription && s.outputTranscription.text) {
        c.line += s.outputTranscription.text;
        const cap = $('nrCap');
        cap.textContent = c.line;
        cap.scrollTop = cap.scrollHeight;
        // typing an email beats spelling it out loud
        if (!notes.email && /e-?mail|courriel|إيميل|ايميل/i.test(c.line)) typing(true);
      }
      if (s.turnComplete) {
        c.line = '';
        if (c.said) c.greetDone = true;
        // Answer her notes only now. Already spoke: stay silent. Not yet: this lets her speak, once.
        const p = c.pend, quiet = c.said;
        if (c.hang) c.grace = quiet ? 900 : 3500;
        c.pend = [];
        c.said = false;
        if (p.length) {
          tx(c, { toolResponse: { functionResponses: p.map((f) => ({
            id: f.id, name: f.name, response: { result: 'ok' }, ...(quiet ? { scheduling: 'SILENT' } : {}),
          })) } });
        }
      }
    }
    if (m.toolCallCancellation) c.pend = c.pend.filter((f) => !m.toolCallCancellation.ids.includes(f.id));
    for (const f of (m.toolCall && m.toolCall.functionCalls) || []) {
      c.pend.push(f);
      if (f.name === 'end_call') c.hang = true;
      else for (const [k, v] of Object.entries(f.args || {})) if (k !== 'email' || !c.typedEmail) note(k, v);
    }
  }

  function stop(why) {
    const c = call;
    if (!c) return;
    call = null;
    clearInterval(c.timer);
    stopRing(c);
    hush(c);
    if (c.ws) c.ws.close(1000);
    if (c.stream) c.stream.getTracks().forEach((t) => t.stop());
    if (c.in) c.in.close();
    if (c.out) {
      if (c.t0) { const t = c.out.currentTime + 0.03; tone(c.out, [480], t, 0.16); tone(c.out, [480], t + 0.26, 0.16); }
      setTimeout(() => c.out.close(), 700);
    }
    stage.style.setProperty('--lv', 0);
    const focused = stage.contains(document.activeElement);
    mode(c.t0 ? 'ended' : 'idle');
    if (focused) $('nrStart').focus({ preventScroll: true });
    state(why);
    if (c.t0) { lastId = c.id; finish(); }
  }

  /* ---------- after the call: pass the lead on ---------- */
  const say = (t) => { after.querySelector('.nr-after-t').textContent = t; };
  function finish() {
    const input = after.elements.namedItem('email');
    const m = (notes.email || '').match(EMAIL);
    after.hidden = false;
    input.value = m ? m[0] : '';
    if (m) sendLead(); else say('Leave your email and our team will follow up.');
  }
  async function sendLead() {
    const input = after.elements.namedItem('email'), id = lastId;
    if (!EMAIL.test(input.value)) { say('Please check the email address.'); input.focus(); return; }
    note('email', input.value.trim());
    say('Sending…');
    try {
      const r = await fetch(`${API}nora-lead`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callId: id, notes, lang: lang || pageLang(), site: location.hostname }),
      });
      if (!r.ok) throw new Error(r.status);
      if (id === lastId) feed('Saved');
      if (id === lastId) say('Sent to our team. We’ll be in touch.');
    } catch {
      if (id === lastId) say('We couldn’t send that. Please use the form below.');
    }
  }

  /* ---------- animation, only while a call is on ---------- */
  let lv = 0;
  function draw() {
    const c = call;
    if (!c || !c.t0) return;
    requestAnimationFrame(draw);
    const talking = c.sources.size > 0, now = Date.now();
    if (c.greetDone && !talking) c.greeted = true;
    if (talking || !c.grace) c.quietAt = 0;
    else if (!c.quietAt) c.quietAt = now;
    else if (now - c.quietAt > c.grace) { stop('Call ended'); return; }
    const since = c.lastVoice ? now - c.lastVoice : 1e9;
    const you = !talking && !c.muted && since < 450;
    const turn = talking ? 'nora' : you ? 'you' : '';
    if (stage.dataset.turn !== turn) stage.dataset.turn = turn;
    state(talking ? 'Nora is talking' : c.muted ? 'You are muted' : !you && since < 5000 ? 'Thinking…' : 'Listening');
    let d = null, sum = 0;
    if (talking) {
      d = new Uint8Array(c.an.frequencyBinCount);
      c.an.getByteFrequencyData(d);
      for (let i = 0; i < 12; i++) sum += d[i] / 255 / 12;
    }
    lv += (sum - lv) * 0.3;
    if (!calm) stage.style.setProperty('--lv', lv.toFixed(3));
    bars.forEach((b, i) => {
      const k = Math.abs(i - 13);
      b.style.height = `${4 + (talking ? (d[k] / 255) ** 2 * 34 : Math.min(32, c.level * 300) * (1 - k / 15))}px`;
    });
  }

  /* ---------- buttons ---------- */
  $('nrStart').addEventListener('click', start);
  $('nrEnd').addEventListener('click', () => stop('Call ended'));
  $('nrType').addEventListener('click', () => {
    typing($('nrForm').hidden);
    if (!$('nrForm').hidden) $('nrText').focus();
  });
  $('nrMute').addEventListener('click', () => {
    const c = call;
    if (!c) return;
    c.muted = !c.muted;
    c.level = 0;
    if (c.muted) tx(c, { realtimeInput: { audioStreamEnd: true } });
    $('nrMute').setAttribute('aria-pressed', c.muted);
  });
  $('nrForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const c = call, v = $('nrText').value.trim();
    if (!c || !v) return;
    const mail = v.match(EMAIL);
    if (mail) { note('email', mail[0]); c.typedEmail = true; }
    hush(c);
    c.lastVoice = Date.now();
    tx(c, { realtimeInput: { text: v } });
    $('nrText').value = '';
    typing(false);
  });
  after.addEventListener('submit', (e) => { e.preventDefault(); sendLead(); });
  window.addEventListener('pagehide', () => stop('Call ended'));
})();
