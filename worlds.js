/* Runs the miniatures: one renderer each, a wireframe pass for the lens, and
   the "inside" dialog, which borrows the same live canvas. */
import { THREE } from './worlds/kit.js';
import tennis from './worlds/tennis.js';
import trip from './worlds/trip.js';
import desk from './worlds/desk.js';
import journey from './worlds/journey.js';

const makers = { tennis, trip, desk, journey };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dialog = document.getElementById('inside');
const view = dialog.querySelector('.inside-view');
const worlds = [];
let inside = null;

class World {
  constructor(card) {
    this.card = card;
    this.spec = makers[card.dataset.world];
    this.host = card.querySelector('.diorama');
    this.canvas = this.host.querySelector('.surface');
    this.glass = this.host.querySelector('.under');
    this.actButton = card.querySelector('[data-act]');
    this.visible = false;
    this.cam = { ...this.spec.camera, target: new THREE.Vector3(...this.spec.camera.target) };
    this.want = { ...this.cam, target: this.cam.target.clone() };
    this.drift = 0;
    this.watch();
  }

  /* Build only when the card gets close to the screen. */
  watch() {
    new IntersectionObserver(([e]) => { if (e.isIntersecting) this.start(); }, { rootMargin: '500px' }).observe(this.host);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) run(); }).observe(this.host);
  }

  start() {
    if (this.renderer || this.failed) return;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    } catch {
      this.failed = true;
      this.host.hidden = true; // The text and the inside view still work without WebGL.
      return;
    }
    const { renderer } = this;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    const scene = (this.scene = new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(26, 1, 0.5, 90);
    const sky = new THREE.HemisphereLight('#ffffff', '#b9a48c', 1.7);
    const sun = new THREE.DirectionalLight('#fff1dc', 3);
    sun.position.set(6, 12, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 32 });
    scene.add(sky, sun);
    this.wire = new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.38 });
    this.live = this.spec.build({ scene, sun, sky });
    this.ready?.();
    this.live.guide?.(this.want, 0.016, true, true);
    for (const key of ['theta', 'phi', 'dist']) this.cam[key] = this.want[key];
    this.cam.target.copy(this.want.target);
    this.live.update(0.016);
    this.size();
    new ResizeObserver(() => this.size()).observe(this.canvas);
    this.input();
    this.render();
    run();
  }

  size() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.glass.width = this.canvas.width; this.glass.height = this.canvas.height;
    this.render();
  }

  input() {
    const { canvas } = this, ray = new THREE.Raycaster(), at = new THREE.Vector2();
    let from = null;
    const hit = (e) => {
      const b = canvas.getBoundingClientRect();
      at.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(at, this.camera);
      const first = ray.intersectObjects(this.scene.children, true).find((i) => i.object.visible);
      for (let o = first?.object; o; o = o.parent) if (o.userData.tap) return { kind: o.userData.tap, point: first.point };
      return null;
    };
    canvas.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, theta: this.want.theta, phi: this.want.phi, moved: false }; });
    canvas.addEventListener('pointermove', (e) => {
      if (!from) { if (e.pointerType === 'mouse') canvas.style.cursor = hit(e) ? 'pointer' : ''; return; }
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!from.moved && Math.hypot(dx, dy) < 5) return;
      if (!from.moved) { from.moved = true; Lens.hush(true); try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } }
      this.want.theta = from.theta - dx * 0.006;
      this.want.phi = THREE.MathUtils.clamp(from.phi - dy * 0.004, 0.35, 1.42);
      this.drift = -4;
      run();
    });
    const end = (e) => {
      if (from && !from.moved && e.type === 'pointerup') { const h = hit(e); if (h) { this.live.tap(h.kind, h.point); this.label(); this.nudge(); } }
      from = null; Lens.hush(false);
    };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
      if (!d) return;
      e.preventDefault();
      this.want.theta += d[0]; this.want.phi = THREE.MathUtils.clamp(this.want.phi + d[1], 0.35, 1.42); this.drift = -4; run();
    });
  }

  label() {
    if (this.live.label) this.actButton.textContent = this.live.label;
    this.backdrop();
  }
  backdrop() {
    const color = this.live?.night ? this.spec.night : this.spec.day;
    this.host.style.background = color;
    if (inside === this) view.style.background = color;
  }
  /* With reduced motion the scene stays still, except for a few seconds after a tap. */
  nudge() { this.until = performance.now() + 4500; run(); }
  look(v) {
    Object.assign(this.want, { theta: v.theta, phi: v.phi, dist: v.dist });
    // Turn the short way round.
    this.cam.theta = this.want.theta + Math.atan2(Math.sin(this.cam.theta - this.want.theta), Math.cos(this.cam.theta - this.want.theta));
    if (v.target) this.want.target.set(...v.target);
    this.drift = -4; run();
  }

  step(dt, now) {
    const animate = !reduced.matches || now < (this.until || 0);
    if (animate) this.live.update(dt);
    this.drift += dt;
    const riding = this.live.guide?.(this.want, dt, this.drift > -2.5, reduced.matches);
    const sway = animate && this.drift > 0 && inside !== this && !this.live.guide ? Math.sin(this.drift * 0.25) * 0.28 : 0;
    if (this.follow) this.follow.getWorldPosition(this.want.target);
    const k = reduced.matches ? 1 : 1 - Math.exp(-dt * 4);
    for (const key of ['theta', 'phi', 'dist']) this.cam[key] += (this.want[key] - this.cam[key]) * k;
    this.cam.target.lerp(this.want.target, k);
    this.swayNow = (this.swayNow || 0) + (sway - (this.swayNow || 0)) * k;
    this.render();
    return animate || riding || Math.abs(this.want.theta - this.cam.theta) + Math.abs(this.want.dist - this.cam.dist) > 0.002;
  }

  render() {
    const { cam, camera, renderer, scene } = this, theta = cam.theta + (this.swayNow || 0);
    const dist = cam.dist * Math.max(1, (this.spec.fit || 1.45) / camera.aspect);
    camera.position.set(cam.target.x + Math.sin(theta) * Math.sin(cam.phi) * dist, cam.target.y + Math.cos(cam.phi) * dist, cam.target.z + Math.cos(theta) * Math.sin(cam.phi) * dist);
    camera.lookAt(cam.target);
    if (this.lensOn && inside !== this) {
      scene.overrideMaterial = this.wire; renderer.shadowMap.autoUpdate = false;
      renderer.render(scene, camera);
      const c = this.glass.getContext('2d');
      c.fillStyle = '#2433ff'; c.fillRect(0, 0, this.glass.width, this.glass.height); c.drawImage(this.canvas, 0, 0);
      scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = true;
    }
    renderer.render(scene, camera);
  }
}

let frame = 0, last = 0;
function run() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } }
function loop(now) {
  frame = 0;
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
  let more = false;
  for (const w of worlds) if (w.renderer && (inside ? inside === w : w.visible)) more = w.step(dt, now) || more;
  if (more) frame = requestAnimationFrame(loop);
}
Lens.on(({ over, r }) => { for (const w of worlds) { const on = r > 1 && over === w.host; if (on !== w.lensOn) { w.lensOn = on; if (w.visible) run(); } } });

/* Inside */
const $ = (id) => document.getElementById(id);
function make(tag, text, props = {}) { return Object.assign(document.createElement(tag), { textContent: text }, props); }
function choose(world, index) {
  const { steps } = world.spec.inside, step = steps[index];
  [...$('inside-steps').children].forEach((li, i) => {
    li.querySelector('button').toggleAttribute('aria-current', i === index);
    if (i === index) li.querySelector('button').setAttribute('aria-current', 'step');
    li.querySelector('p').hidden = i !== index;
  });
  const detail = $('inside-detail');
  detail.replaceChildren();
  if (step.quote) detail.append(make('blockquote', `“${step.quote}”`));
  if (step.code) { const pre = make('pre', ''); pre.append(make('code', Lens.source.replace(/^ {2}/gm, ''))); detail.append(pre); }
  if (step.plan) {
    const list = make('div', '', { className: 'plan' });
    for (const [time, what] of step.plan) { const label = make('label', ''); const row = make('span', ''); row.append(make('time', time), `  ${what}`); label.append(make('input', '', { type: 'checkbox' }), row); list.append(label); }
    detail.append(list, make('p', world.spec.inside.note));
  }
  if (!world.live) return;
  if (world.live.setNight) world.live.setNight(false);
  step.run?.(world.live);
  world.follow = step.follow ? world.live[step.follow] : null;
  world.look(step.view); world.nudge(); world.backdrop();
}
function enter(world) {
  world.start();
  const b = world.host.getBoundingClientRect();
  for (const [name, v] of [['--ct', b.top], ['--cr', innerWidth - b.right], ['--cb', innerHeight - b.bottom], ['--cl', b.left]]) dialog.style.setProperty(name, `${Math.max(0, v)}px`);
  inside = world;
  const info = world.spec.inside;
  $('inside-title').textContent = info.title; $('inside-intro').textContent = info.intro;
  $('inside-steps').replaceChildren(...info.steps.map((s, i) => { const li = make('li', ''); const button = make('button', s.title, { type: 'button' }); button.addEventListener('click', () => choose(world, i)); li.append(button, make('p', s.text)); return li; }));
  $('inside-links').replaceChildren(...info.links.map(([text, href]) => make('a', text, { href })));
  if (!world.failed) view.append(world.canvas);
  document.documentElement.style.overflow = 'hidden';
  dialog.showModal();
  choose(world, 0);
  world.size?.call(world);
}
dialog.querySelector('[data-leave]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  const world = inside; inside = null;
  document.documentElement.style.overflow = '';
  if (!world) return;
  world.host.prepend(world.canvas);
  world.follow = null;
  if (world.live) { world.spec.inside.leave?.(world.live); world.look(world.spec.camera); world.nudge(); world.size(); world.label(); }
  world.card.querySelector('[data-enter]').focus();
});

/* Career: the row being read tells the courier where to be, and a tapped landmark finds its row. */
function ride(world) {
  const rows = [...world.card.querySelectorAll('.row')];
  const follow = () => {
    // On narrow screens the scene covers the top, so reading happens lower down.
    const stacked = innerWidth <= 900, scene = world.host.getBoundingClientRect();
    const line = stacked ? (scene.bottom + innerHeight) / 2 : innerHeight * 0.5;
    const middles = rows.map((row) => { const b = row.getBoundingClientRect(); return b.top + b.height / 2; });
    let place = middles.findIndex((m) => m > line);
    if (place === -1) place = rows.length - 1;
    else if (place > 0) { const f = (line - middles[place - 1]) / (middles[place] - middles[place - 1]); place += f * f * (3 - 2 * f) - 1; }
    rows.forEach((row, i) => row.classList.toggle('here', i === Math.round(place)));
    if (world.live) { world.live.goal = place; world.live.onStop ??= (i) => rows[i].scrollIntoView({ block: stacked ? 'end' : 'center' }); if (world.visible) run(); }
  };
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', follow);
  world.ready = follow;
  follow();
}

document.querySelectorAll('[data-world]').forEach((card) => {
  const world = new World(card);
  worlds.push(world);
  if (card.dataset.world === 'journey') { ride(world); return; }
  card.querySelector('[data-enter]').addEventListener('click', () => enter(world));
  world.actButton.addEventListener('click', () => { world.start(); if (!world.live) return; world.live.act(); world.label(); world.nudge(); });
});
window.Worlds = worlds;
