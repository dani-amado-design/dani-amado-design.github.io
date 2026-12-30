/* One lens for the whole page.
   Each .stage holds a .surface and an .under layer of the same size. The lens
   lives in viewport coordinates, so scrolling moves content through it. */
(() => {
  const options = { radius: 170, touchRadius: 104, follow: 0.18, step: 28 };

  const lens = document.getElementById('lens');
  const handle = document.getElementById('lens-handle');
  const stages = [...document.querySelectorAll('.stage')].map((el) => ({ el, r: 0, open: false }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // 'pointer' follows the mouse, 'parked' stays put until dragged or moved by keys.
  let mode = 'parked';
  let demo = false;
  let size = 1;
  let r = 0;
  const coarse = matchMedia('(pointer: coarse)');
  // On touch screens the lens rests at the right edge, clear of the text, until dragged.
  const rest = () => ({ x: coarse.matches ? innerWidth - 28 : innerWidth * 0.3, y: innerHeight * 0.72 });
  let at = rest();
  let goal = { ...at };
  let frame = 0;
  let drag = null;
  let used = false;
  let hushed = false;
  const listeners = [];

  const fullRadius = () => size * (coarse.matches ? options.touchRadius : Math.min(options.radius, innerWidth * 0.2));
  const under = (s) => s.el.querySelector(':scope > .under');

  function moveLens(stage, x, y, radius) {
    const box = stage.el.getBoundingClientRect();
    const layer = stage.el.querySelector(':scope > .under');
    layer.style.setProperty('--x', `${x - box.left}px`);
    layer.style.setProperty('--y', `${y - box.top}px`);
    layer.style.setProperty('--r', `${radius}px`);
  }

  function draw() {
    frame = 0;
    const k = reduced.matches ? 1 : options.follow;
    at.x += (goal.x - at.x) * k;
    at.y += (goal.y - at.y) * k;

    const over = stages.find((s) => {
      const b = s.el.getBoundingClientRect();
      return at.x >= b.left && at.x <= b.right && at.y >= b.top && at.y <= b.bottom;
    });
    const active = over && !over.open;
    // data-lens scales the lens for one stage. hush() closes it while a miniature is dragged.
    const scale = Number(over?.el.dataset.lens || 1);
    const wanted = hushed ? 0 : active || (mode === 'parked' && !over) ? Math.min(fullRadius() * scale, innerWidth * 0.42) : mode === 'parked' ? 24 : 0;
    r += (wanted - r) * k;
    if (Math.abs(wanted - r) < 0.3) r = wanted;

    let moving = Math.hypot(goal.x - at.x, goal.y - at.y) > 0.2 || r !== wanted;
    for (const s of stages) {
      const b = s.el.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) {
        // Off screen there is nothing to animate: go straight to the final state.
        s.closing = false;
        s.r = s.open ? Math.hypot(b.width, b.height) * 1.05 : 0;
        moveLens(s, b.left, b.top, s.r);
        continue;
      }
      const target = s.open ? Math.hypot(b.width, b.height) * 1.05 : r;
      // Opening grows from the lens; closing returns to it.
      if (s.open || s.closing) {
        s.r += (target - s.r) * (reduced.matches ? 1 : 0.14);
        if (Math.abs(target - s.r) < 1) { s.r = target; s.closing = false; } else moving = true;
      } else s.r = r;
      moveLens(s, at.x, at.y, s.r);
    }
    lens.style.transform = `translate(${at.x}px, ${at.y}px)`;
    lens.style.setProperty('--r', `${r}px`);
    lens.style.setProperty('--ring', active ? 1 : 0);
    // With nothing left to look through, the handle gets out of the way.
    lens.classList.toggle('idle', !drag && !stages.some((s) => {
      const b = s.el.getBoundingClientRect();
      return !s.open && b.bottom > at.y - r && b.top < at.y + r;
    }));
    for (const listen of listeners) listen({ x: at.x, y: at.y, r, used, over: active ? over.el : null });
    if (moving) wake();
  }
  function wake() { if (!frame) frame = requestAnimationFrame(draw); }
  function setMode(next) { mode = next; lens.classList.toggle('parked', next === 'parked' && !demo); wake(); }
  function place(x, y) { goal = { x: clamp(x, 0, innerWidth), y: clamp(y, 0, innerHeight) }; wake(); }
  function stopDemo() { demo = false; used = true; }

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || drag) return;
    stopDemo(); setMode('pointer'); place(e.clientX, e.clientY);
  }, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && mode === 'pointer') setMode('parked'); });

  handle.addEventListener('pointerdown', (e) => {
    stopDemo(); setMode('parked');
    drag = { x: goal.x - e.clientX, y: goal.y - e.clientY };
    try { handle.setPointerCapture(e.pointerId); } catch { /* synthetic pointers cannot be captured */ }
  });
  handle.addEventListener('pointermove', (e) => { if (drag) place(e.clientX + drag.x, e.clientY + drag.y); });
  for (const type of ['pointerup', 'pointercancel']) handle.addEventListener(type, () => { drag = null; });

  handle.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) {
      e.preventDefault(); stopDemo(); setMode('parked');
      const y = goal.y + d[1] * options.step;
      // At the top or bottom edge the page scrolls and the lens stays in view.
      if (y < 100 || y > innerHeight - 100) scrollBy({ top: d[1] * options.step * 2, behavior: 'instant' });
      place(goal.x + d[0] * options.step, clamp(y, 100, innerHeight - 100));
    } else if (e.key === '+' || e.key === '=' || e.key === '-') {
      e.preventDefault(); size = clamp(size + (e.key === '-' ? -0.15 : 0.15), 0.5, 1.8); wake();
    }
  });
  handle.addEventListener('focus', () => {
    if (!handle.matches(':focus-visible')) return;
    stopDemo(); setMode('parked'); place(innerWidth / 2, innerHeight / 2);
  });

  // Each chapter's button shows the whole layer, no lens needed.
  function expose(s) {
    const layer = under(s), through = s.el.hasAttribute('data-through');
    layer.classList.toggle('open', s.open);
    layer.toggleAttribute('inert', !s.open && !through);
    layer.setAttribute('aria-hidden', String(!s.open));
    if (!through) s.el.querySelector(':scope > .surface').toggleAttribute('inert', s.open);
  }
  document.querySelectorAll('.toggle').forEach((button) => {
    const chapter = button.closest('[data-chapter]');
    const mine = stages.filter((s) => chapter.contains(s.el));
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(open));
      mine.forEach((s) => { s.open = open; s.closing = !open; expose(s); });
      wake();
    });
  });

  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { const p = coarse.matches && !used ? rest() : goal; place(p.x, p.y); wake(); });

  window.Lens = {
    options, wake, source: moveLens.toString(),
    on(listen) { listeners.push(listen); wake(); },
    hush(value) { hushed = value; wake(); },
    start() {
      stages.forEach(expose);
      lens.hidden = false;
      if (coarse.matches || reduced.matches) { setMode('parked'); return; }
      // One short demonstration across the name; the first input ends it.
      demo = true; setMode('parked');
      at = { x: innerWidth * 0.05, y: goal.y }; goal = { ...at };
      const began = performance.now();
      (function glide(now) {
        if (!demo) return;
        const t = clamp((now - began) / 2200, 0, 1), e = 1 - Math.pow(1 - t, 3);
        place(innerWidth * (0.05 + 0.45 * e), goal.y);
        if (t < 1) requestAnimationFrame(glide);
      })(began);
    },
  };
})();
