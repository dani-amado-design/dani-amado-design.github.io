/* Derives the "underneath" layers from their surfaces, runs the hero notes,
   the street and the snow, then starts the lens. */
(() => {
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const $ = (q, el = document) => el.querySelector(q);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* Hero: letters swell under the glass, and the extra jobs pop up only while it is on them. */
  $$('.name .word').forEach((word) => {
    word.replaceChildren(...[...word.textContent].map((c) => Object.assign(document.createElement('span'), { className: 'letter', textContent: c })));
  });
  const letters = $$('.under .letter');
  const notes = $$('.note-pin');
  const hunt = $('#hunt'), under = $('.hero-stage .under'), jobs = new Set();
  Lens.on(({ x, y, r, used, over }) => {
    if (!over?.classList.contains('hero-stage')) { for (const note of notes) note.classList.remove('on'); return; }
    if (!reduced.matches) {
      for (const el of letters) {
        const b = el.parentElement.getBoundingClientRect();
        const cx = b.left + el.offsetLeft + el.offsetWidth / 2, cy = b.top + b.height / 2;
        const near = Math.max(0, 1 - Math.hypot((cx - x), (cy - y) * 0.8) / (r * 1.25 || 1));
        el.style.transform = near ? `translateY(${-near * 9}%) rotate(${((cx - x) / (r || 1)) * near * 16}deg) scale(${1 + near * 0.28})` : '';
      }
    }
    for (const note of notes) {
      const on = Math.hypot(note.offsetLeft + note.offsetWidth / 2 + under.getBoundingClientRect().left - x, note.offsetTop + note.offsetHeight / 2 + under.getBoundingClientRect().top - y) < r * 0.72;
      note.classList.toggle('on', on);
      if (!on || !used || jobs.has(note)) continue;
      jobs.add(note);
      hunt.textContent = jobs.size === notes.length ? 'Six extra jobs, one designer. You found the unicorn.'
        : `${jobs.size} of ${notes.length} extra jobs found. Keep looking.`;
    }
  });

  /* Soy Rappi parts: the under layer mirrors the components and measures them. */
  const board = $('[data-clone=specs] .surface');
  $$('.cell', board).forEach((cell) => cell.append(Object.assign(document.createElement('span'), { className: 'spec', ariaHidden: 'true' })));
  const specs = board.cloneNode(true);
  specs.classList.replace('surface', 'under');
  $$('button,input', specs).forEach((el) => { el.tabIndex = -1; if (el.name) el.name += '-copy'; });
  board.after(specs);
  const inputs = $$('input', board), copies = $$('input', specs);
  function sync() {
    inputs.forEach((input, i) => { copies[i].value = input.value; copies[i].checked = input.checked; });
    const cells = $$('.cell', board);
    $$('.cell', specs).forEach((cell, i) => {
      const part = $('.switch span', cells[i]) || $('.cmp', cells[i]);
      const css = getComputedStyle(part), n = parseFloat;
      const text = part.matches('.range') ? 'One value, shared by every part'
        : `Corners ${n(css.borderTopLeftRadius)}, space ${n(css.paddingTop)} by ${n(css.paddingRight)}, text ${n(css.fontSize)}`;
      $('.spec', cell).textContent = text;
      $('.spec', cells[i]).textContent = text;
    });
  }
  board.addEventListener('input', (e) => {
    if (e.target.matches('[data-radius]')) {
      document.documentElement.style.setProperty('--radius', `${e.target.value}px`);
      $$('.range output').forEach((o) => { o.textContent = `${e.target.value} px`; });
    }
    sync();
  });

  /* Soy Rappi at night: the same markup with another set of colors. */
  const [[day, night]] = $$('[data-clone=dark] > .surface').map((light) => {
    const dark = light.cloneNode(true);
    dark.dataset.theme = 'dark';
    dark.classList.replace('surface', 'under');
    light.after(dark);
    return [light, dark];
  });
  $('.snow', day).remove();

  function fit(canvas) {
    const d = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    const c = canvas.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0);
    return { c, w, h };
  }

  /* Snow falls behind the phones and settles on top of them for a while. */
  const sky = $('.snow', night);
  let snow = null, flakes = [], shelves = [], last = 0, snowing = false;
  function setSnow() {
    snow = fit(sky);
    const o = sky.getBoundingClientRect();
    shelves = $$('.phone', night).filter((p) => p.offsetWidth).map((p) => {
      const b = p.getBoundingClientRect();
      return { left: b.left - o.left + 22, right: b.right - o.left - 22, top: b.top - o.top - 7 };
    });
    const count = Math.round(Math.min(1000, (snow.w * snow.h) / 950));
    flakes = Array.from({ length: count }, () => flake(Math.random() * snow.h));
    // Let it snow for a while before anyone looks, so the phones are already covered.
    for (let i = 0; i < 240; i++) moveSnow(0.06);
    paintSnow();
  }
  function flake(y = -6) {
    const depth = Math.random();
    return { x: Math.random() * snow.w, y, size: 0.8 + depth * 1.8, speed: 16 + depth * 34, sway: Math.random() * 6.28, rest: 0 };
  }
  function moveSnow(dt) {
    const { h } = snow;
    flakes.forEach((f, i) => {
      if (f.rest > 0) {
        f.rest -= dt;
        if (f.rest <= 0) { flakes[i] = flake(); return; }
      } else {
        const before = f.y;
        f.y += f.speed * dt; f.sway += dt; f.x += Math.sin(f.sway) * 9 * dt;
        if (f.y > h + 6) { flakes[i] = flake(); return; }
        const shelf = shelves.find((s) => f.x > s.left && f.x < s.right && before <= s.top && f.y >= s.top);
        if (shelf) { f.y = shelf.top - Math.random() * 2.5; f.rest = 9 + Math.random() * 16; }
      }
    });
  }
  function paintSnow() {
    const { c, w, h } = snow;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#fff';
    for (const f of flakes) {
      c.globalAlpha = (0.35 + f.size * 0.24) * Math.min(1, f.rest > 0 ? f.rest / 2 : 1);
      c.beginPath(); c.arc(f.x, f.y, f.size, 0, 6.29); c.fill();
    }
    c.globalAlpha = 1;
  }
  function tick(now) {
    if (!snowing) return;
    moveSnow(Math.min(0.05, (now - last) / 1000)); paintSnow(); last = now;
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(([e]) => {
    const go = e.isIntersecting && !reduced.matches;
    if (go && !snowing) { snowing = true; last = performance.now(); requestAnimationFrame(tick); }
    snowing = go;
  }).observe(day);

  /* The courier's moment: blurred city lights behind rain on a screen. */
  function setStreet() {
    const { c, w, h } = fit($('[data-street]'));
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    c.fillStyle = '#080a12'; c.fillRect(0, 0, w, h);
    const lights = ['#ff3d2e', '#ff3d2e', '#ff9b3d', '#ffc861', '#6fd3ff', '#3ddc84'];
    for (let i = 0; i < 46; i++) {
      const x = rnd() * w, y = h * (0.12 + rnd() * 0.72), r = 12 + rnd() * Math.min(70, w * 0.07);
      const g = c.createRadialGradient(x, y, r * 0.2, x, y, r);
      const color = lights[Math.floor(rnd() * lights.length)];
      g.addColorStop(0, color + '88'); g.addColorStop(0.86, color + '50'); g.addColorStop(1, color + '00');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
    }
    for (let i = 0; i < w / 5; i++) {
      const x = rnd() * w, y = rnd() * h, r = 1 + rnd() * rnd() * 9;
      const g = c.createRadialGradient(x - r * 0.3, y + r * 0.4, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.7, 'rgba(160,190,255,.16)'); g.addColorStop(1, 'rgba(0,0,0,.4)');
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r * 0.88, r * 1.15, 0, 0, 6.29); c.fill();
      if (r > 6) { c.fillStyle = 'rgba(190,210,255,.07)'; c.fillRect(x - r * 0.5, y - r * 9, r, r * 8.4); }
    }
  }

  function layout() { sync(); setStreet(); setSnow(); }
  addEventListener('resize', layout);
  document.fonts.ready.then(() => { layout(); Lens.wake(); });
  layout();
  Lens.start();
})();
