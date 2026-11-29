// Motion for flowpilot (Features section): events flow through a workflow (webhook → dedupe → http → transform → telegram); a redelivered event with the same id is dropped at the dedupe step. Pointer position sets the event rate, a click redelivers an event twice.
(() => {
  const sec = document.querySelector('#features'); // the hero already has its own node-graph canvas (fx.js), so this lives in Features
  if (!sec) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'site-motion';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
  sec.style.position = 'relative';
  sec.style.isolation = 'isolate';
  sec.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, inside: false };
  let w = 0, h = 0, raf = 0, visible = true, cs = null, rtl = false;
  const color = (name, fb) => cs.getPropertyValue(name).trim() || fb;
  const X = f => (rtl ? 1 - f : f) * w;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = sec.clientWidth; h = sec.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frame();
  }

  // --- subject-specific state and drawing ---
  const NODES = ['webhook', 'dedupe', 'http', 'transform', 'telegram'], flash = NODES.map(() => 0);
  const events = [], seen = new Set();
  let tick = 0, n = 40, note = 0;
  const nx = i => X(0.1 + i * 0.2); // node i along the workflow, positions in "node units" 0..4
  const pos = u => X(0.1 + Math.min(u, 4) * 0.2);

  function emit(dup) {
    const id = 'evt-' + n++;
    events.push({ id, u: 0 });
    if (dup) events.push({ id, u: -0.35, dup: true }); // the provider retries: same id, a moment later
  }
  function step() {
    const fr = pointer.inside ? (rtl ? 1 - pointer.x / w : pointer.x / w) : 0.3, speed = 0.006 + 0.02 * fr;
    if (tick++ % 80 === 0) emit(n % 5 === 0);
    for (let k = events.length - 1; k >= 0; k--) {
      const e = events[k];
      if (e.dead) { if (++e.dead > 40) events.splice(k, 1); continue; }
      const before = Math.floor(e.u);
      e.u += speed;
      if (Math.floor(e.u) > before && e.u >= 0) {
        const at = Math.floor(e.u);
        if (at === 1) { if (seen.has(e.id)) { e.dead = 1; note = 60; continue; } seen.add(e.id); }
        if (at <= 4) flash[at] = 18;
      }
      if (e.u > 4.4) events.splice(k, 1);
    }
    if (seen.size > 50) seen.delete(seen.values().next().value);
    flash.forEach((f, i) => { if (f) flash[i]--; });
    if (note) note--;
  }

  function draw() {
    const a = color('--accent', '#7c3aed'), b = color('--accent2', '#cf740b'), txt = color('--text2', '#475569'), bad = '#e5484d';
    const y = Math.min(46, h * 0.09);
    ctx.font = '10px ui-monospace, Menlo, Consolas, monospace'; ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.18; ctx.strokeStyle = a;
    ctx.beginPath(); ctx.moveTo(nx(0), y); ctx.lineTo(nx(4), y); ctx.stroke();
    NODES.forEach((name, i) => {
      ctx.globalAlpha = 0.2 + flash[i] / 50; ctx.fillStyle = i === 1 ? b : a;
      ctx.beginPath(); ctx.arc(nx(i), y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.32; ctx.fillStyle = txt; ctx.fillText(name, nx(i), y + 22);
    });
    for (const e of events) {
      if (e.u < 0) continue;
      const ex = pos(e.dead ? 1 : e.u), ey = y + (e.dead ? e.dead * 0.9 : 0);
      ctx.globalAlpha = e.dead ? 0.5 * (1 - e.dead / 40) : 0.4; ctx.fillStyle = e.dead ? bad : e.dup ? b : a;
      ctx.beginPath(); ctx.arc(ex, ey, 4, 0, Math.PI * 2); ctx.fill();
      if (e.dup || e.dead || events.some(o => o.dup && o.id === e.id)) { ctx.globalAlpha *= 0.8; ctx.fillText(e.id, ex, ey - 9); }
    }
    if (note) { ctx.globalAlpha = 0.45 * note / 60; ctx.fillStyle = bad; ctx.fillText('duplicate id, skipped', nx(1), y + 36); }
  }

  function frame() {
    cs = getComputedStyle(document.documentElement); rtl = getComputedStyle(sec).direction === 'rtl';
    ctx.clearRect(0, 0, w, h); draw(); ctx.globalAlpha = 1;
  }
  function loop() {
    raf = 0;
    if (!visible || document.hidden || reduced.matches) return;
    step(); frame();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const at = e => { const r = sec.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };

  sec.addEventListener('pointermove', e => { at(e); pointer.inside = true; });
  sec.addEventListener('pointerleave', () => { pointer.inside = false; });
  sec.addEventListener('pointerdown', () => { emit(true); if (reduced.matches) { for (let i = 0; i < 150; i++) step(); frame(); } });
  new ResizeObserver(resize).observe(sec);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(sec);
  new MutationObserver(() => { if (reduced.matches) frame(); }).observe(document.documentElement, { attributes: true }); // theme / dir toggles
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => { frame(); start(); });
  for (let i = 0; i < 300; i++) step(); // warm up so the first (or reduced-motion) frame already shows events in flight
  resize(); start();
})();
