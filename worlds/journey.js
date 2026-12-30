/* The career as a mountain road. Stop 0 is today, at the top; the last one is
   where it started. The page tells the courier where to be with `goal`. */
import { THREE, mat, mesh, box, tube, ball, cone, rod, group, prism, picture, random } from './kit.js';

const TURNS = 2.25, OUT = 8, IN = 1.95, TOP = 6.2, EDGE = 9.5, SHELF = 0.95, A0 = 0.5;
const TAU = Math.PI * 2, clamp = THREE.MathUtils.clamp, mix = THREE.MathUtils.lerp;
const radius = (t) => OUT + (IN - OUT) * t;
const level = (t) => TOP * clamp(t, 0, 1);
const angle = (t) => A0 + TURNS * TAU * t;

/* Ground height: flat shelves that follow the road, with rock between them. */
function ground(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x);
  const step = 1 / TURNS, base = ((((a - A0) / TAU) % 1) + 1) % 1 / TURNS;
  const wanted = (OUT - r) / (OUT - IN);
  const low = base + Math.floor((wanted - base) / step) * step, high = low + step;
  const f = clamp((radius(low) - SHELF - r) / (radius(low) - radius(high) - SHELF * 2), 0, 1);
  return mix(level(low), level(high), f * f * (3 - 2 * f));
}
const spot = (t, off) => { const a = angle(t), r = radius(t) + off; return new THREE.Vector3(Math.cos(a) * r, level(t), Math.sin(a) * r); };
const ROAD = 0.5;

function scooter(parent) {
  const g = group(parent), k = group(g);
  for (const x of [-0.17, 0.17]) { const w = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 18), '#17181d', x, 0.075, 0, k); w.rotation.x = Math.PI / 2; const c = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.055, 12), '#d5d8df', x, 0.075, 0, k); c.rotation.x = Math.PI / 2; }
  box(0.3, 0.05, 0.1, '#ff4a5a', 0, 0.1, 0, k, 0.02); box(0.17, 0.13, 0.12, '#ff4a5a', -0.12, 0.12, 0, k, 0.04); box(0.17, 0.035, 0.1, '#17181d', -0.1, 0.25, 0, k, 0.015);
  rod([0.17, 0.08, 0], [0.11, 0.35, 0], 0.018, '#d5d8df', k); box(0.035, 0.17, 0.11, '#ff4a5a', 0.14, 0.13, 0, k, 0.015); rod([0.11, 0.35, -0.09], [0.11, 0.35, 0.09], 0.013, '#17181d', k);
  ball(0.028, new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0.165, 0.27, 0, k, 10);
  box(0.13, 0.15, 0.11, '#2433ff', -0.05, 0.28, 0, k, 0.04); for (const s of [-1, 1]) { rod([-0.04, 0.39, 0.055 * s], [0.1, 0.35, 0.075 * s], 0.02, '#2433ff', k); rod([-0.03, 0.29, 0.045 * s], [0.06, 0.15, 0.05 * s], 0.025, '#23262e', k); }
  ball(0.07, '#ffffff', -0.04, 0.5, 0, k, 16); box(0.05, 0.04, 0.09, '#23262e', 0.015, 0.475, 0, k, 0.012);
  const bag = group(k, -0.2, 0.27, 0); box(0.17, 0.19, 0.19, '#ff7a2f', 0, 0, 0, bag, 0.025); box(0.172, 0.02, 0.192, '#ffffff', 0, 0.12, 0, bag, 0.004);
  return { root: g, body: k };
}
function shop(g, wall, stripes, w = 0.95) {
  box(w, 0.62, 0.6, wall, 0, 0, -0.12, g, 0.02); box(w + 0.08, 0.06, 0.68, '#ffffff', 0, 0.62, -0.12, g, 0.015);
  const n = 6; for (let i = 0; i < n; i++) { const a = box((w + 0.06) / n, 0.025, 0.24, i % 2 ? '#ffffff' : stripes, -(w + 0.06) / 2 + ((i + 0.5) * (w + 0.06)) / n, 0.45, 0.27, g); a.rotation.x = 0.42; }
  box(w * 0.42, 0.28, 0.02, '#8fd8ff', w * 0.2, 0.12, 0.185, g); box(w * 0.24, 0.38, 0.02, '#23262e', -w * 0.26, 0, 0.185, g);
}

/* Each landmark sits beside the road, facing out. `play` runs while the courier is there. */
const landmarks = [
  { sign: 'Now', make(g) {
    shop(g, '#fff1d6', '#ff4a5a', 1.05);
    const bags = [0, 1, 2].map((i) => { const b = group(g, 0.62 + (i % 2) * 0.17, i === 2 ? 0.17 : 0, 0.18); box(0.15, 0.16, 0.13, '#ff7a2f', 0, 0, 0, b, 0.015); box(0.152, 0.02, 0.132, '#ffffff', 0, 0.1, 0, b, 0.003); if (i === 2) b.position.x = 0.7; return b; });
    const phone = group(g, 0, 0.7, -0.12); box(0.36, 0.62, 0.07, '#17181d', 0, 0, 0, phone, 0.035);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.56), new THREE.MeshBasicMaterial({ map: picture(124, 224, (c, w, h) => { c.fillStyle = '#0b0c0f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#30333c'; c.lineWidth = 9; for (const y of [30, 78, 126]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y - 18); c.stroke(); } c.beginPath(); c.moveTo(38, 0); c.lineTo(48, 150); c.stroke(); c.strokeStyle = '#ff7550'; c.lineWidth = 7; c.beginPath(); c.moveTo(22, 118); c.lineTo(46, 114); c.lineTo(42, 64); c.lineTo(94, 56); c.stroke(); c.fillStyle = '#ff7550'; c.beginPath(); c.roundRect(12, 172, w - 24, 34, 10); c.fill(); }) })); face.position.set(0, 0.31, 0.037); phone.add(face);
    const pole = group(g, -0.62, 0, -0.35); tube(0.018, 1.5, '#ffffff', 0, 0, 0, pole); const flag = group(pole, 0, 1.24, 0); box(0.42, 0.24, 0.015, '#2433ff', 0.22, 0, 0, flag);
    return (t, on) => { phone.rotation.y = Math.sin(t * 1.4) * 0.35 * on; phone.position.y = 0.7 + Math.abs(Math.sin(t * 3)) * 0.07 * on; flag.rotation.y = Math.sin(t * 2.4) * 0.3; bags[2].position.y = 0.17 + Math.abs(Math.sin(t * 4)) * 0.12 * on; };
  } },
  { sign: '2022', make(g) {
    const card = group(g, -0.16, 0.1, -0.12); box(1, 0.63, 0.045, '#2433ff', 0, 0, 0, card, 0.022); box(0.16, 0.12, 0.05, '#ffe45c', -0.3, 0.33, 0.004, card, 0.015); for (let i = 0; i < 4; i++) box(0.15, 0.025, 0.05, '#ffffff', -0.33 + i * 0.2, 0.2, 0.004, card); box(0.32, 0.025, 0.05, '#8fd8ff', -0.245, 0.1, 0.004, card); for (const [x, c] of [[0.27, '#ff4a5a'], [0.36, '#ffe45c']]) mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.052, 24), c, x, 0.12, 0.004, card).rotation.x = Math.PI / 2;
    const coin = (x, y, z) => { const c = tube(0.13, 0.05, mat('#ffc83d', { roughness: 0.35 }), x, y, z, g, 0.13, 28); return c; };
    [[0.52, 5], [0.76, 3], [0.6, 2]].forEach(([x, n], j) => { for (let i = 0; i < n; i++) coin(x + (i % 2) * 0.012, i * 0.053, j === 2 ? 0.22 : -0.08); });
    const spin = group(g, 0.52, 0.52, -0.08); mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.045, 30), mat('#ffc83d', { roughness: 0.35 }), 0, 0, 0, spin).rotation.x = Math.PI / 2; box(0.03, 0.14, 0.055, '#c98a12', 0, -0.07, 0, spin);
    return (t, on) => { spin.rotation.y = t * (0.6 + on * 3); spin.position.y = 0.52 + Math.abs(Math.sin(t * 3.4)) * 0.2 * on; card.rotation.y = 0.18 + Math.sin(t * 1.3) * 0.28 * on; };
  } },
  { sign: '2022', make(g) {
    box(1.15, 0.78, 0.07, '#ffffff', 0, 0.2, -0.2, g, 0.025); for (const x of [-0.46, 0.46]) tube(0.03, 0.22, '#23262e', x, 0, -0.2, g); box(1.05, 0.09, 0.08, '#23262e', 0, 0.85, -0.195, g, 0.01);
    const colors = ['#ff4a5a', '#2433ff', '#ffb02e', '#58a663'], blocks = []; let n = 0;
    for (let y = 0; y < 4; y++) { ball(0.05, colors[y], -0.47, 0.75 - y * 0.15, -0.15, g, 12); for (let x = 0; x < 3; x++) { if ((x + y) % 4 === 3) continue; const w = 0.16 + ((x * 3 + y * 5) % 3) * 0.045; const b = box(w, 0.09, 0.05, colors[(y + x) % 4], -0.24 + x * 0.27, 0.705 - y * 0.15, -0.14, g, 0.02); b.userData.i = n++; blocks.push(b); } }
    const clock = group(g, 0.62, 0, 0.12); tube(0.03, 0.36, '#23262e', 0, 0, 0, clock); mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 28), '#23262e', 0, 0.5, 0, clock).rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.065, 28), '#ffffff', 0, 0.5, 0, clock).rotation.x = Math.PI / 2;
    const hands = [0.1, 0.07].map((l) => { const h = group(clock, 0, 0.5, 0.036); box(0.016, l, 0.01, '#ff4a5a', 0, 0, 0, h); return h; });
    return (t, on) => { hands[0].rotation.z = -t * (0.3 + on * 3); hands[1].rotation.z = -t * (0.03 + on * 0.25); for (const b of blocks) b.scale.x = 1 + Math.sin(t * 3 + b.userData.i * 1.7) * 0.2 * on; };
  } },
  { sign: '2021', make(g) {
    shop(g, '#d9ecf5', '#2433ff');
    const bars = [0.2, 0.32, 0.26, 0.46, 0.6].map((h, i) => { const b = box(0.12, 1, 0.12, i === 4 ? '#ff4a5a' : '#ffe45c', 0, 0, 0, group(g, -0.34 + i * 0.17, 0.68, -0.12), 0.01); b.userData.h = h; b.position.y = 0.5; return b.parent; });
    const heights = [0.2, 0.32, 0.26, 0.46, 0.6]; for (const [x, c] of [[0.6, '#ff7a2f'], [0.74, '#58a663']]) { box(0.13, 0.12, 0.2, '#a8774e', x, 0, 0.16, g, 0.01); for (let i = 0; i < 4; i++) ball(0.04, c, x - 0.03 + (i % 2) * 0.06, 0.14, 0.11 + Math.floor(i / 2) * 0.09, g, 9); }
    return (t, on) => bars.forEach((b, i) => { b.scale.y = heights[i] * (1 + Math.sin(t * 3 + i * 0.9) * 0.3 * on); });
  } },
  { sign: '2021', make(g) {
    const tent = prism(0.85, 0.62, 0.62, '#ff7a2f', -0.25, 0, -0.16, g); tent.rotation.y = 0.2; const door = prism(0.42, 0.46, 0.64, '#23262e', -0.245, 0, -0.145, g); door.rotation.y = 0.2; rod([-0.2, 0.62, 0.18], [-0.2, 0.74, 0.18], 0.012, '#ffffff', g);
    const log = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.32, 14), '#a8774e', 0.38, 0.1, -0.05, g); log.rotation.z = Math.PI / 2; const top = group(g, 0.38, 0.2, -0.03); box(0.28, 0.018, 0.2, '#d5d8df', 0, 0, 0, top, 0.006); const lid = group(top, 0, 0.018, -0.1); lid.rotation.x = -0.25; box(0.28, 0.19, 0.014, '#d5d8df', 0, 0, 0, lid, 0.005); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.16), new THREE.MeshBasicMaterial({ color: '#2433ff' })); scr.position.set(0, 0.095, 0.009); lid.add(scr);
    for (let i = 0; i < 5; i++) rod([0.72, 0.02, 0.17], [0.72 + Math.cos(i * 1.26) * 0.12, 0.03, 0.17 + Math.sin(i * 1.26) * 0.12], 0.02, '#6f4a31', g);
    const fire = [['#ff4a5a', 0.075, 0.24], ['#ffb02e', 0.05, 0.17], ['#fff3b0', 0.028, 0.1]].map(([c, r, h]) => cone(r, h, new THREE.MeshBasicMaterial({ color: c }), 0.72, 0.03, 0.17, g, 7));
    return (t, on) => { fire.forEach((f, i) => { const s = 0.75 + Math.sin(t * 9 + i * 2) * 0.16 + on * 0.5; f.scale.set(1, s, 1); }); scr.material.color.setHSL((0.65 + on * Math.sin(t * 1.5) * 0.35 + 1) % 1, 0.85, 0.57); };
  } },
  { sign: '2020', make(g) {
    box(1.15, 0.5, 0.5, '#f7c9b0', 0, 0, -0.18, g, 0.015); prism(0.42, 0.24, 0.56, '#c9493a', 0, 0.62, -0.18, g); box(0.38, 0.64, 0.56, '#fff1d6', 0, 0, -0.17, g, 0.01); box(0.16, 0.3, 0.02, '#5b3a29', 0, 0, 0.115, g); for (const x of [-0.44, -0.29, 0.29, 0.44]) for (const y of [0.09, 0.3]) box(0.09, 0.13, 0.02, '#3b5f7d', x, y, 0.075, g); box(1.2, 0.05, 0.55, '#c9493a', 0, 0.5, -0.18, g, 0.01);
    const cap = group(g, 0, 1.03, -0.18); const board = box(0.44, 0.03, 0.44, '#23262e', 0, 0.08, 0, cap, 0.006); board.rotation.y = Math.PI / 4; tube(0.13, 0.1, '#23262e', 0, -0.01, 0, cap); rod([0, 0.115, 0], [0.2, 0.11, 0.1], 0.008, '#ffe45c', cap); rod([0.2, 0.11, 0.1], [0.2, -0.04, 0.1], 0.012, '#ffe45c', cap);
    ['#2433ff', '#ffe45c', '#ff4a5a'].forEach((c, i) => { box(0.26, 0.055, 0.19, c, 0.68, i * 0.057, 0.2, g, 0.008).rotation.y = i * 0.3; });
    return (t, on) => { cap.position.y = 1.03 + Math.abs(Math.sin(t * 2.6)) * 0.34 * on; cap.rotation.y = Math.sin(t * 0.8) * 0.2 + on * Math.sin(t * 2.6) * 0.7; };
  } },
  { sign: '2019', make(g) {
    box(0.55, 0.38, 0.5, '#ffe45c', -0.34, 0, -0.16, g, 0.015); prism(0.7, 0.3, 0.6, '#ff4a5a', -0.34, 0.38, -0.16, g); box(0.24, 0.17, 0.02, '#23262e', -0.34, 0, 0.095, g); mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 22), '#23262e', -0.34, 0.17, 0.095, g).rotation.x = Math.PI / 2;
    const dog = group(g, 0.27, 0, 0.02); const fur = '#c98d54'; for (const x of [-0.11, 0.11]) for (const z of [-0.055, 0.055]) tube(0.03, 0.14, fur, x, 0, z, dog, 0.03, 8); box(0.34, 0.16, 0.17, fur, 0, 0.12, 0, dog, 0.07); const head = group(dog, 0.19, 0.31, 0); box(0.17, 0.16, 0.16, fur, 0, -0.06, 0, head, 0.06); box(0.1, 0.075, 0.1, '#fff1d6', 0.1, -0.05, 0, head, 0.03); ball(0.022, '#17181d', 0.155, 0.015, 0, head, 8); for (const s of [-1, 1]) { box(0.07, 0.12, 0.025, '#8a5f3f', -0.02, -0.03, 0.09 * s, head, 0.01); ball(0.015, '#17181d', 0.075, 0.045, 0.05 * s, head, 6); } box(0.05, 0.03, 0.18, '#2433ff', 0.12, 0.23, 0, dog, 0.012); const tail = group(dog, -0.16, 0.24, 0); rod([0, 0, 0], [-0.08, 0.13, 0], 0.022, fur, tail);
    const toy = ball(0.055, '#e2f04a', 0.68, 0.055, 0.17, g, 12); const bowl = tube(0.1, 0.055, '#2433ff', -0.02, 0, 0.28, g, 0.075, 18); tube(0.07, 0.01, '#8a5f3f', -0.02, 0.05, 0.28, g, 0.07, 14); bowl.castShadow = true;
    return (t, on) => { tail.rotation.x = Math.sin(t * (4 + on * 12)) * (0.25 + on * 0.5); dog.position.y = Math.abs(Math.sin(t * 5)) * 0.13 * on; head.rotation.z = Math.sin(t * 1.7) * 0.12; toy.position.y = 0.055 + Math.abs(Math.sin(t * 4.2)) * 0.32 * on; };
  } },
  { sign: '2018', make(g) {
    for (let y = 0; y < 3; y++) { box(0.62, 0.035, 0.46, '#cfc6b6', -0.28, y * 0.27, -0.16, g); if (y < 2) for (const x of [-0.55, -0.28, -0.01]) for (const z of [-0.35, 0.03]) box(0.045, 0.24, 0.045, '#d9673b', x, 0.03 + y * 0.27, z, g); } box(0.27, 0.2, 0.03, '#ff7a2f', -0.42, 0.035, 0.05, g);
    const mast = group(g, 0.38, 0, -0.18); for (const x of [-0.05, 0.05]) for (const z of [-0.05, 0.05]) rod([x, 0, z], [x, 1.35, z], 0.012, '#ffc83d', mast); for (let i = 0; i < 9; i++) { rod([-0.05, i * 0.15, 0.05], [0.05, i * 0.15 + 0.15, 0.05], 0.007, '#ffc83d', mast); rod([-0.05, i * 0.15, -0.05], [0.05, i * 0.15 + 0.15, -0.05], 0.007, '#ffc83d', mast); } box(0.2, 0.05, 0.2, '#8b919e', 0, 0, 0, mast);
    const jib = group(mast, 0, 1.36, 0); box(0.13, 0.13, 0.13, '#ffffff', 0, -0.02, 0, jib, 0.015); for (const y of [0.04, 0.13]) rod([-0.95, 0.04 + (y - 0.04) * 0.3, 0], [0.34, y, 0], 0.012, '#ffc83d', jib); for (let i = 0; i < 8; i++) rod([-0.85 + i * 0.14, 0.045, 0], [-0.78 + i * 0.14, 0.085 + i * 0.004, 0], 0.006, '#ffc83d', jib); box(0.15, 0.11, 0.1, '#8b919e', 0.3, -0.05, 0, jib); const hook = group(jib, -0.68, 0, 0); const rope = tube(0.006, 0.5, '#23262e', 0, -0.5, 0, hook, 0.006, 6); const load = box(0.3, 0.06, 0.09, '#d9673b', 0, -0.56, 0, hook); load.castShadow = rope.castShadow = true;
    for (const [x, z] of [[0.68, 0.2], [0.18, 0.27]]) { cone(0.055, 0.14, '#ff7a2f', x, 0, z, g, 12); box(0.13, 0.012, 0.13, '#ff7a2f', x, 0, z, g); }
    return (t, on) => { jib.rotation.y = 0.15 + Math.sin(t * 0.7) * (0.12 + on * 0.5); hook.rotation.z = Math.sin(t * 2) * 0.07; hook.scale.y = 1 + Math.sin(t * 1.1) * 0.18 * on; };
  } },
  { sign: '2016', make(g) {
    box(1.1, 0.03, 0.62, '#c58f5d', 0, 0, -0.12, g, 0.008); box(1.1, 0.72, 0.045, '#c9b8f0', 0, 0.03, -0.41, g); box(0.045, 0.72, 0.62, '#c9b8f0', -0.55, 0.03, -0.12, g); const roof = box(1.2, 0.045, 0.5, '#7d6bd6', 0, 0.76, -0.27, g, 0.01); roof.rotation.x = -0.12;
    box(0.72, 0.035, 0.32, '#ffffff', 0.06, 0.27, -0.22, g, 0.01); for (const x of [-0.26, 0.38]) for (const z of [-0.34, -0.1]) tube(0.013, 0.25, '#a86f42', x, 0.03, z, g, 0.013, 6);
    const crt = group(g, 0.03, 0.305, -0.24); box(0.3, 0.25, 0.09, '#f1e8da', 0, 0.02, 0.05, crt, 0.025); box(0.22, 0.19, 0.13, '#e3d8c6', 0, 0.04, -0.03, crt, 0.03); const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.17), new THREE.MeshBasicMaterial({ map: picture(92, 68, (c, w, h, k = 0) => { c.fillStyle = '#2433ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(8, 8, 76, 9); c.fillStyle = '#ff4a5a'; c.fillRect(8, 23, 20 + k * 12, 14); c.fillStyle = '#ffe45c'; c.fillRect(52, 23, 32, 36); c.fillStyle = '#8fd8ff'; c.fillRect(8, 43, 36, 5); c.fillRect(8, 53, 26, 5); }) })); glass.position.set(0, 0.145, 0.097); crt.add(glass); box(0.27, 0.02, 0.09, '#e3d8c6', 0.03, 0.305, -0.1, g, 0.006); tube(0.028, 0.06, '#ff4a5a', 0.33, 0.305, -0.14, g, 0.032, 12);
    const stool = group(g, 0.05, 0.03, 0.06); tube(0.1, 0.03, '#ff4a5a', 0, 0.17, 0, stool, 0.1, 18); for (let i = 0; i < 3; i++) rod([0, 0.17, 0], [Math.cos(i * 2.1) * 0.09, 0, Math.sin(i * 2.1) * 0.09], 0.01, '#23262e', stool);
    const bulb = ball(0.05, new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd98a', emissiveIntensity: 0.4 }), -0.3, 0.63, -0.12, g, 12); rod([-0.3, 0.67, -0.12], [-0.3, 0.77, -0.12], 0.006, '#23262e', g); tube(0.06, 0.09, '#ff7a2f', 0.72, 0, 0.12, g, 0.075, 12); for (let i = 0; i < 5; i++) { const l = ball(0.05, '#58a663', 0.72 + Math.cos(i * 1.26) * 0.05, 0.15 + (i % 2) * 0.05, 0.12 + Math.sin(i * 1.26) * 0.05, g, 7); l.scale.y = 1.7; }
    let last = -1;
    return (t, on) => { const k = Math.floor(t * 4) % 4; if (on > 0.5 && k !== last) { last = k; glass.material.map.redraw(k); } bulb.material.emissiveIntensity = 0.4 + on * (1.4 + Math.sin(t * 3) * 0.4); stool.rotation.y = t * on * 1.5; };
  } },
];

export default {
  camera: { theta: 0, phi: 1.04, dist: 7.6, target: [0, 0, 0] },
  fit: 1.12,
  day: '#ffd36b', night: '#ffd36b',
  build({ scene, sun, sky }) {
    const rnd = random(31);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
    sky.intensity = 1.9;

    // terrain
    const rings = 110, around = 240, verts = [], colors = [], index = [], color = new THREE.Color();
    for (let i = 0; i <= rings; i++) for (let j = 0; j <= around; j++) {
      const r = (EDGE * i) / rings, a = (j / around) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r, y = ground(x, z);
      const steep = Math.abs(ground(x * 1.02 + 0.001, z * 1.02) - ground(x * 0.98, z * 0.98)) / (r * 0.04 + 0.002);
      const rough = steep > 0.35 ? (Math.sin(j * 12.99 + i * 78.2) * 0.5) * 0.1 : 0;
      verts.push(x + Math.cos(a) * rough, y, z + Math.sin(a) * rough);
      color.set(steep > 0.35 && y > 0.12 ? ['#d99a6c', '#c98459', '#e3ab7f', '#b9734d'][Math.floor(y / 0.42 + Math.sin(a * 5) * 0.35 + 8) % 4] : '#73b86e');
      colors.push(color.r, color.g, color.b);
      if (i < rings && j < around) { const p = i * (around + 1) + j, q = p + around + 1; index.push(p, p + 1, q, p + 1, q + 1, q); }
    }
    const land = new THREE.BufferGeometry(); land.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); land.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); land.setIndex(index); land.computeVertexNormals();
    mesh(land, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }), 0, 0, 0, scene);
    tube(EDGE - 0.15, 0.7, '#a8774e', 0, -0.72, 0, scene, EDGE, 90); const keel = mesh(new THREE.ConeGeometry(EDGE - 0.2, 2.6, 13), mat('#8a5f3f', { flatShading: true }), 0, -2, 0, scene); keel.rotation.x = Math.PI;

    // road, with a dashed line
    const ribbon = (from, to, half, y, n, material) => { const v = [], ix = []; for (let i = 0; i <= n; i++) { const t = mix(from, to, i / n); for (const s of [-1, 1]) { const p = spot(t, ROAD + s * half); v.push(p.x, p.y + y, p.z); } if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setIndex(ix); b.computeVertexNormals(); const m = mesh(b, material, 0, 0, 0, scene); m.castShadow = false; return m; };
    const asphalt = new THREE.MeshStandardMaterial({ color: '#3b3f4a', side: THREE.DoubleSide, roughness: 0.9 }), paint = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    ribbon(0, 1, 0.29, 0.02, 420, asphalt); for (let i = 0; i < 110; i++) ribbon(i / 110, (i + 0.5) / 110, 0.012, 0.028, 3, paint);

    // stops: a landmark, a sign with the year
    const count = landmarks.length, at = landmarks.map((_, i) => mix(0.985, 0.02, i / (count - 1)));
    const stops = landmarks.map((l, i) => {
      const p = spot(at[i], -0.42), g = group(scene, p.x, p.y, p.z); g.rotation.y = Math.PI / 2 - angle(at[i]);
      const model = group(g), play = l.make(model);
      const post = group(g, -0.88, 0, 0.34); tube(0.022, 0.42, '#a86f42', 0, 0, 0, post); box(0.42, 0.2, 0.04, '#ffffff', 0, 0.36, 0, post, 0.015);
      const label = picture(210, 100, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#15171c'; c.font = '700 72px "Hanken Grotesk", sans-serif'; c.textAlign = 'center'; c.fillText(l.sign, w / 2, 75); }); document.fonts?.ready.then(() => label.redraw());
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.18), new THREE.MeshBasicMaterial({ map: label })); face.position.set(0, 0.46, 0.022); post.add(face);
      g.userData.tap = `stop-${i}`;
      return { model, play, on: 0, pop: 0 };
    });

    // trees, rocks and posts, kept off the road and the landmarks
    for (let i = 0; i < 260; i++) {
      const t = -0.09 + rnd() * 1.05, inner = rnd() < 0.55, off = inner ? -0.35 - rnd() * 0.5 : 0.9 + rnd() * 0.9; if (!inner && t > 0.09) continue;
      if (inner && (t < 0 || at.some((s) => Math.abs(s - t) * TURNS * TAU * radius(t) < 1.35))) continue;
      const p = spot(t, off); if (Math.hypot(p.x, p.z) > EDGE - 0.35) continue; p.y = ground(p.x, p.z); const k = 0.75 + rnd() * 0.6;
      if (i % 7 === 0) { mesh(new THREE.IcosahedronGeometry(0.12 * k, 0), mat('#c9c2b4', { flatShading: true }), p.x, p.y + 0.05, p.z, scene); continue; }
      tube(0.03 * k, 0.15 * k, '#7a5237', p.x, p.y, p.z, scene, 0.028 * k, 6); const c = ['#3f8a55', '#4c9b5c', '#2f7650'][i % 3];
      if (i % 3) { cone(0.2 * k, 0.36 * k, mat(c, { flatShading: true }), p.x, p.y + 0.12 * k, p.z, scene, 7); cone(0.15 * k, 0.32 * k, mat(c, { flatShading: true }), p.x, p.y + 0.32 * k, p.z, scene, 7); } else ball(0.2 * k, mat('#7cb859', { flatShading: true }), p.x, p.y + 0.3 * k, p.z, scene, 7);
    }
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.15, 0.035), mat('#ffffff'), 130), o = new THREE.Object3D(); for (let i = 0; i < 130; i++) { const p = spot(i / 129, ROAD + 0.37); o.position.set(p.x, p.y + 0.075, p.z); o.updateMatrix(); posts.setMatrixAt(i, o.matrix); } posts.castShadow = true; scene.add(posts);
    const clouds = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 8.6 + (i % 3), g = group(scene, Math.cos(a) * r, 2.6 + ((i * 1.7) % 5), Math.sin(a) * r); g.scale.setScalar(0.42 + (i % 3) * 0.1); for (const [x, y, k] of [[0, 0, 0.42], [0.42, -0.06, 0.32], [-0.42, -0.08, 0.3], [0.12, 0.18, 0.3]]) ball(k, '#ffffff', x, y, 0, g, 12).castShadow = false; g.rotation.y = -a; return g; });

    const rider = scooter(scene), puffs = Array.from({ length: 10 }, () => { const m = ball(0.05, new THREE.MeshStandardMaterial({ color: '#fff', transparent: true }), 0, -9, 0, scene, 8); m.castShadow = false; m.visible = false; return { m, life: 0 }; });
    const place = (i) => { const k = clamp(i, 0, count - 1), f = Math.floor(Math.min(k, count - 2)); return mix(at[f], at[f + 1], k - f); };
    let here = 0, facing = 0, speed = 0, t = 0, puff = 0, k = 0, last = null;

    return {
      goal: 0, onStop: null,
      tap(kind) { const i = Number(kind.split('-')[1]); stops[i].pop = 1; this.onStop?.(i); },
      /* Moves the courier to `goal` and keeps the camera outside the mountain, beside them. */
      guide(want, dt, idle, still) {
        const before = here; here += still ? this.goal - here : clamp((this.goal - here) * (1 - Math.exp(-dt * 4.5)), -dt * 5, dt * 5);
        speed = Math.abs(here - before) / Math.max(dt, 0.001);
        if (Math.abs(this.goal - here) > 0.02) facing += ((this.goal > here ? Math.PI : 0) - facing) * (still ? 1 : 1 - Math.exp(-dt * 7));
        const s = place(here), p = spot(s, ROAD), a = angle(s);
        rider.root.position.set(p.x, p.y + 0.03, p.z); rider.root.rotation.y = -a - Math.PI / 2 + facing;
        const look = Math.PI / 2 - a + 0.22, off = last === null ? 0 : (want.theta - last) * (idle ? Math.exp(-dt * 1.6) : 1);
        want.theta = look + off; last = look; want.target.copy(spot(s, -0.15)); want.target.y += 0.5;
        sun.position.set(Math.sin(look + 0.75) * 11, 15, Math.cos(look + 0.75) * 11);
        return Math.abs(this.goal - here) > 0.001;
      },
      update(dt) {
        t += dt;
        stops.forEach((s, i) => { const near = Math.max(0, 1 - Math.abs(here - i) * 2.2); s.on += (near - s.on) * (1 - Math.exp(-dt * 5)); s.pop = Math.max(0, s.pop - dt * 1.6); s.play(t, s.on); s.model.scale.setScalar(1 + s.on * 0.1 + Math.sin(s.pop * Math.PI * 3) * s.pop * 0.16); });
        rider.body.position.y = Math.abs(Math.sin(t * 19)) * Math.min(0.022, speed * 0.02); rider.body.rotation.z = Math.min(0.13, speed * 0.05);
        puff -= dt * Math.min(3, speed * 2); if (puff < 0 && speed > 0.15) { puff = 0.16; const p = puffs[k++ % puffs.length]; p.life = 1; p.m.position.copy(rider.root.localToWorld(new THREE.Vector3(-0.28, 0.1, 0))); }
        for (const p of puffs) { p.life = Math.max(0, p.life - dt * 1.5); p.m.visible = p.life > 0; p.m.position.y += dt * 0.25; p.m.scale.setScalar(0.6 + (1 - p.life) * 1.6); p.m.material.opacity = p.life * 0.85; }
        clouds.forEach((c, i) => { c.position.y += Math.sin(t * 0.5 + i) * dt * 0.05; });
      },
    };
  },
};
