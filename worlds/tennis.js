import { THREE, mat, mesh, box, tube, ball, cone, rod, group, picture, netting, random } from './kit.js';

const L = 4.75, HW = 2.2, SW = 1.65, TOP = 0.02;

function player(scene, x, shirt, hair, side) {
  const p = group(scene, x, 0, 0);
  const skin = '#b9774f';
  for (const s of [-1, 1]) {
    box(0.13, 0.07, 0.22, '#ffffff', 0.03 * side, 0, 0.1 * s, p, 0.02).rotation.y = Math.PI / 2;
    tube(0.045, 0.3, skin, 0, 0.06, 0.1 * s, p, 0.055, 10);
    tube(0.05, 0.05, '#ffffff', 0, 0.06, 0.1 * s, p, 0.05, 10);
  }
  tube(0.15, 0.17, '#20242e', 0, 0.32, 0, p, 0.14, 14);
  const torso = group(p, 0, 0.47, 0);
  tube(0.14, 0.32, shirt, 0, 0, 0, torso, 0.17, 14);
  ball(0.12, skin, 0, 0.46, 0, torso);
  const cap = ball(0.128, hair, 0, 0.48, 0, torso); cap.scale.set(1, 0.75, 1);
  box(0.12, 0.02, 0.16, hair, 0.13 * side, 0.47, 0, torso, 0.008);
  rod([0, 0.27, -0.17], [0.14 * side, 0.12, -0.24], 0.04, skin, torso);
  const arm = group(torso, 0, 0.27, 0.17);
  rod([0, 0, 0], [0.26 * side, -0.05, 0.1], 0.04, skin, arm);
  rod([0.26 * side, -0.05, 0.1], [0.42 * side, 0, 0.18], 0.022, '#1c1c22', arm);
  const head = group(arm, 0.58 * side, 0.05, 0.26);
  head.rotation.y = side > 0 ? -0.55 : 0.55;
  const ring = mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 24), '#ff4a5a', 0, 0, 0, head); ring.scale.y = 1.22;
  const strings = netting(0.25, 0.31, '#ffffff', 0.035); head.add(strings);
  return { root: p, arm, torso, swing: 0, side, goal: 0 };
}

export default {
  camera: { theta: 0.62, phi: 0.98, dist: 24.5, target: [0, 0.4, 0] },
  day: '#e98a5b', night: '#1a2142',
  build({ scene, sun, sky }) {
    const rnd = random(11);
    box(13.4, 0.7, 8.6, '#f4efe6', 0, -0.76, 0, scene, 0.18);
    box(13, 0.08, 8.2, '#2f8168', 0, -0.07, 0, scene, 0.03);
    const court = box(L * 2, 0.02, HW * 2, '#2d62c4', 0, 0, 0, scene);
    const line = (w, d, x, z) => box(w, 0.006, d, '#ffffff', x, TOP, z, scene);
    for (const s of [-1, 1]) {
      line(L * 2 + 0.05, 0.05, 0, HW * s); line(L * 2, 0.05, 0, SW * s);
      line(0.06, HW * 2, L * s, 0); line(0.05, SW * 2, 2.56 * s, 0); line(0.12, 0.05, (L - 0.08) * s, 0);
    }
    line(5.12, 0.05, 0, 0);
    // net
    for (const s of [-1, 1]) { tube(0.045, 0.52, '#23262e', 0, 0, 2.45 * s, scene); ball(0.055, '#ffffff', 0, 0.53, 2.45 * s, scene); }
    const net = netting(4.9, 0.42, '#15171c', 0.07); net.rotation.y = Math.PI / 2; net.position.set(0, 0.25, 0); scene.add(net);
    box(0.035, 0.055, 4.9, '#ffffff', 0, 0.43, 0, scene); box(0.04, 0.44, 0.05, '#ffffff', 0, 0.02, 0, scene);
    // fence and windscreens
    const fence = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1), n = Math.round(len / 1.6), g = group(scene, (x1 + x2) / 2, 0, (z1 + z2) / 2);
      g.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      for (let i = 0; i <= n; i++) tube(0.03, 1.3, '#23413a', -len / 2 + (len * i) / n, 0, 0, g, 0.03, 8);
      rod([-len / 2, 1.3, 0], [len / 2, 1.3, 0], 0.022, '#23413a', g);
      const wire = netting(len, 1.3, '#dfe9e4', 0.13); wire.position.y = 0.65; g.add(wire);
      box(len, 0.62, 0.02, '#1f5a49', 0, 0.02, -0.03, g);
      return g;
    };
    fence(-6.2, -3.8, 6.2, -3.8); fence(-6.2, -3.8, -6.2, 3.8);
    // scoreboard counts the rally
    let hits = 0;
    const score = picture(512, 200, (c, w, h) => {
      c.fillStyle = '#10141f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe45c'; c.font = '600 128px "Hanken Grotesk", sans-serif';
      c.textAlign = 'right'; c.fillText(String(hits), w - 34, 146); c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = '600 70px "Hanken Grotesk", sans-serif'; c.fillText('Rally', 34, 128);
    });
    const board = group(scene, 1.9, 0, -3.62);
    box(2.05, 0.88, 0.12, '#10141f', 0, 1.12, 0, board, 0.04); tube(0.05, 1.15, '#23262e', -0.7, 0, 0, board); tube(0.05, 1.15, '#23262e', 0.7, 0, 0, board);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.74), new THREE.MeshBasicMaterial({ map: score })); face.position.set(0, 1.56, 0.07); board.add(face);
    // umpire chair with parasol
    const chair = group(scene, 0, 0, -3.05);
    for (const a of [-1, 1]) for (const b of [-1, 1]) rod([0.3 * a, 0, 0.26 * b], [0.18 * a, 0.95, 0.16 * b], 0.024, '#ffffff', chair);
    for (let i = 1; i < 5; i++) rod([-0.27 + i * 0.015, 0.19 * i, 0.22 - i * 0.012], [0.27 - i * 0.015, 0.19 * i, 0.22 - i * 0.012], 0.016, '#ffffff', chair);
    box(0.46, 0.05, 0.4, '#2d62c4', 0, 0.95, 0, chair, 0.02); box(0.46, 0.4, 0.05, '#2d62c4', 0, 1, -0.19, chair, 0.02);
    tube(0.018, 1.1, '#ffffff', 0.27, 0.95, -0.15, chair); const shade = cone(0.62, 0.26, '#ff4a5a', 0.05, 1.95, 0, chair, 8); shade.material = mat('#ff4a5a', { flatShading: true });
    // benches, towels, bags, bottles, cooler
    for (const s of [-1, 1]) {
      const b = group(scene, 2.5 * s, 0, -3.1);
      for (let i = 0; i < 3; i++) box(1.3, 0.03, 0.1, '#c98d54', 0, 0.28, -0.13 + i * 0.13, b, 0.01);
      for (let i = 0; i < 2; i++) box(1.3, 0.09, 0.03, '#c98d54', 0, 0.42 + i * 0.13, -0.24, b, 0.01);
      for (const k of [-0.5, 0.5]) { box(0.05, 0.28, 0.34, '#23262e', k, 0, 0, b); }
      box(0.34, 0.02, 0.4, s > 0 ? '#ffffff' : '#ffe45c', 0.35 * s, 0.31, 0.03, b, 0.008);
      box(0.52, 0.22, 0.2, s > 0 ? '#ff4a5a' : '#2433ff', -0.2 * s, 0, 0.36, b, 0.07);
      for (let i = 0; i < 2; i++) { tube(0.035, 0.15, '#8fd8ff', -0.55 * s + i * 0.11 * s, 0.31, 0, b, 0.035, 10); tube(0.018, 0.04, '#ffffff', -0.55 * s + i * 0.11 * s, 0.46, 0, b, 0.018, 8); }
    }
    // ball basket
    const basket = group(scene, -5.5, 0, 2.6);
    for (const a of [-1, 1]) for (const b of [-1, 1]) rod([0.2 * a, 0, 0.2 * b], [0.15 * a, 0.5, 0.15 * b], 0.014, '#d5d8df', basket);
    for (const y of [0.34, 0.5]) { for (const s of [-1, 1]) { rod([-0.17, y, 0.17 * s], [0.17, y, 0.17 * s], 0.012, '#d5d8df', basket); rod([0.17 * s, y, -0.17], [0.17 * s, y, 0.17], 0.012, '#d5d8df', basket); } }
    for (let i = 0; i < 16; i++) ball(0.06, '#e2f04a', (i % 3 - 1) * 0.1, 0.4 + Math.floor(i / 9) * 0.09, (Math.floor(i / 3) % 3 - 1) * 0.1, basket, 10);
    for (let i = 0; i < 9; i++) ball(0.055, '#e2f04a', -5.9 + rnd() * 0.9, 0.06, 1.1 + rnd() * 1.1, scene, 10);
    // agility ladder, cones and the training checkpoints
    for (let i = 0; i < 7; i++) box(0.02, 0.01, 0.42, '#ffe45c', 2.6 + i * 0.32, 0.012, 3.1, scene);
    for (const z of [2.89, 3.31]) box(1.94, 0.01, 0.02, '#ffe45c', 3.56, 0.012, z, scene);
    for (let i = 0; i < 5; i++) { cone(0.1, 0.24, '#ff7a2f', -3.2 + i * 0.6, 0.01, 3.1 + (i % 2) * 0.35, scene, 14); box(0.24, 0.02, 0.24, '#ff7a2f', -3.2 + i * 0.6, 0.01, 3.1 + (i % 2) * 0.35, scene, 0.008); }
    for (let i = 0; i < 5; i++) {
      const t = picture(96, 96, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(48, 48, 48, 0, 7); c.fill(); c.fillStyle = '#15171c'; c.font = '700 60px "Hanken Grotesk", sans-serif'; c.textAlign = 'center'; c.fillText(i + 1, 48, 69); });
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.21, 24), new THREE.MeshBasicMaterial({ map: t, transparent: true })); d.rotation.x = -Math.PI / 2; d.position.set(-1.6 + i * 0.95, 0.025, 3.75); scene.add(d);
    }
    // hedge, trees
    for (let i = 0; i < 15; i++) { const h = ball(0.3 + rnd() * 0.12, i % 2 ? '#4f9a5a' : '#418a4e', -6 + i * 0.86, 0.2, -4.02, scene, 9); h.material = mat(i % 2 ? '#4f9a5a' : '#418a4e', { flatShading: true }); }
    for (const [x, z, k] of [[5.9, 2.9, 1], [6.05, -2.6, 1.25], [5.7, 0.2, 0.8]]) { tube(0.09 * k, 0.7 * k, '#8a5a3a', x, 0, z, scene, 0.06 * k, 8); for (const [dx, dy, r] of [[0, 1, 0.5], [0.25, 0.75, 0.34], [-0.24, 0.82, 0.36]]) ball(r * k, mat('#58a663', { flatShading: true }), x + dx * k, dy * k + 0.1, dx * k + z, scene, 8); }
    // floodlights
    const lamps = [], glow = new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#fff0b8', emissiveIntensity: 0.1 });
    for (const [x, z] of [[-5.9, -3.45], [5.9, -3.45], [-5.9, 3.55], [5.9, 3.75]]) {
      const g = group(scene, x, 0, z); g.lookAt(0, 0, 0); g.rotation.x = g.rotation.z = 0; g.rotation.y = Math.atan2(-x, -z);
      tube(0.055, 3.3, '#d5d8df', 0, 0, 0, g, 0.04, 10); tube(0.13, 0.12, '#8b919e', 0, 0, 0, g);
      const h = group(g, 0, 3.35, 0.05); h.rotation.x = 0.5; box(0.8, 0.42, 0.09, '#2a2e38', 0, -0.2, 0, h, 0.03);
      for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 14), glow, -0.25 + (i % 3) * 0.25, i < 3 ? -0.09 : 0.1, 0.06, h).rotation.x = Math.PI / 2;
      g.userData.tap = 'light'; lamps.push(g);
    }
    const floods = [-3, 3].map((x) => { const s = new THREE.SpotLight('#fff3cf', 0, 18, 0.85, 0.6, 1); s.position.set(x, 6.5, 0.5); s.target.position.set(x * 0.7, 0, 0); scene.add(s, s.target); return s; });

    const players = [player(scene, -L - 0.25, '#ffffff', '#ff4a5a', 1), player(scene, L + 0.25, '#ffe45c', '#2433ff', -1)];
    const live = ball(0.075, new THREE.MeshStandardMaterial({ color: '#e2f04a', emissive: '#aebc1e', emissiveIntensity: 0.35 }), 0, 1, 0, scene, 14);
    const target = mesh(new THREE.RingGeometry(0.13, 0.18, 28), new THREE.MeshBasicMaterial({ color: '#ffe45c', transparent: true }), 0, 0.03, 0, scene); target.rotation.x = -Math.PI / 2; target.castShadow = false;

    // Each checkpoint changes how the rally is played.
    const drills = {
      free: { speed: 1.15, depth: 4.3, spread: 1.3, arch: 0.62, from: L + 0.25 },
      warm: { speed: 1.9, depth: 2, spread: 0.1, arch: 0.95, from: 3 },
      track: { speed: 1.75, depth: 4.4, spread: 0.7, arch: 1.15, from: L + 0.25 },
      foot: { speed: 1.35, depth: 4.2, spread: 1.6, arch: 0.7, from: L + 0.25, alternate: true },
      receive: { speed: 0.95, depth: 1.5, spread: 0.9, arch: 0.32, from: 1.75 },
      react: { speed: 0.62, depth: 2, spread: 1.4, arch: 0.3, from: 2.3 },
    };
    let drill = drills.free, u = 0, dir = 1, turn = 1;
    const a = new THREE.Vector3(-L, 0.62, 0), b = new THREE.Vector3();
    const aim = () => {
      b.set(dir * drill.depth, 0.07, (drill.alternate ? turn : rnd() * 2 - 1) * drill.spread);
      turn = -turn;
      const next = players[dir > 0 ? 1 : 0];
      next.goal = THREE.MathUtils.clamp(b.z * 1.05 - 0.28, -2, 2);
      target.position.set(b.x, 0.03, b.z);
    };
    aim();

    const extra = [];
    function drop(x, z) {
      if (extra.length > 60) { const old = extra.shift(); scene.remove(old.m); }
      const m = ball(0.075, '#e2f04a', x, 3.4 + rnd() * 2.2, z, scene, 10);
      extra.push({ m, v: new THREE.Vector3((rnd() - 0.5) * 1.4, 0, (rnd() - 0.5) * 1.4) });
    }
    let dark = false;
    court.userData.tap = 'court';
    return {
      tap(kind, point) { if (kind === 'court') drop(point.x, point.z); else this.setNight(!dark); },
      setNight(on) { dark = on; this.night = on; },
      act() { for (let i = 0; i < 26; i++) setTimeout(() => drop((rnd() * 2 - 1) * 4.6, (rnd() * 2 - 1) * 2.1), i * 55); },
      update(dt) {
        const k = 1 - Math.exp(-dt * 5);
        sun.intensity += ((dark ? 0.25 : 3) - sun.intensity) * k; sky.intensity += ((dark ? 0.55 : 1.7) - sky.intensity) * k;
        glow.emissiveIntensity += ((dark ? 3 : 0.1) - glow.emissiveIntensity) * k;
        for (const f of floods) f.intensity += ((dark ? 42 : 0) - f.intensity) * k;
        u += dt / drill.speed;
        if (u >= 1) {
          u = 0; a.copy(live.position);
          const hitter = players[dir > 0 ? 1 : 0]; hitter.swing = 1;
          dir = -dir; hits = hits > 98 ? 1 : hits + 1; score.redraw(); aim();
        }
        const hit = 0.74;
        if (u < hit) { const t = u / hit; live.position.lerpVectors(a, b, t); live.position.y = THREE.MathUtils.lerp(a.y, 0.08, t) + 4 * drill.arch * t * (1 - t); }
        else { const t = (u - hit) / (1 - hit); live.position.set(b.x + dir * t * (Math.max(drill.from, Math.abs(b.x)) - Math.abs(b.x)), 0.08 + 0.56 * Math.sin((t * Math.PI) / 1.9), b.z); }
        target.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.5); target.material.opacity = u < hit ? 0.9 : Math.max(0, 1 - (u - hit) * 6);
        for (const p of players) {
          const speed = 1 - Math.exp(-dt * 4.2);
          p.root.position.z += (p.goal - p.root.position.z) * speed;
          p.root.position.x += (-p.side * drill.from - p.root.position.x) * speed;
          p.root.position.y = Math.abs(Math.sin(performance.now() / 130)) * Math.min(0.09, Math.abs(p.goal - p.root.position.z) * 0.16);
          p.swing = Math.max(0, p.swing - dt * 2.6);
          p.arm.rotation.y = Math.sin(p.swing * Math.PI) * 1.5 * p.side - 0.35 * p.side; p.torso.rotation.y = Math.sin(p.swing * Math.PI) * 0.5 * p.side;
        }
        for (let i = extra.length - 1; i >= 0; i--) {
          const e = extra[i]; e.v.y -= 9 * dt; e.m.position.addScaledVector(e.v, dt);
          const on = Math.abs(e.m.position.x) < 6.6 && Math.abs(e.m.position.z) < 4.2;
          if (on && e.m.position.y < 0.09 && e.v.y < 0) { e.m.position.y = 0.09; e.v.y *= -0.68; if (Math.abs(e.v.y) < 0.35) { e.v.y = 0; e.v.multiplyScalar(0.985); } }
          if (e.m.position.y < -7) { scene.remove(e.m); extra.splice(i, 1); }
        }
      },
      play(name) { drill = drills[name] || drills.free; u = 0; a.copy(live.position); aim(); },
      ball: live,
    };
  },
  inside: {
    title: 'Tennis training path',
    intro: 'I wanted a better way to get into the zone, and one place to see all the new drills I had found. Pick a checkpoint and watch the court change. Tap the court to drop a ball, or tap a floodlight.',
    links: [],
    steps: [
      { title: 'Warm-up', text: 'Focus shifts and quick eye jumps, before any real ball work.', view: { theta: 0.35, phi: 1.12, dist: 11, target: [0, 0.5, 0] }, run: (w) => w.play('warm') },
      { title: 'Tracking', text: 'Follow the ball for longer and read it earlier.', view: { theta: 1.35, phi: 1.2, dist: 13, target: [0, 0.7, 0] }, run: (w) => w.play('track') },
      { title: 'Footwork and contact', text: 'Turn the read into a clean stroke, with balance under pressure.', view: { theta: 1.15, phi: 0.9, dist: 9, target: [4, 0.3, 0] }, run: (w) => w.play('foot') },
      { title: 'Receiving', text: 'Soft hands at the net. Absorb the pace instead of fighting it.', view: { theta: 0.2, phi: 1.15, dist: 8, target: [0, 0.4, 0] }, run: (w) => w.play('receive') },
      { title: 'Reaction', text: 'Fast volleys and changes of pace, under the lights.', view: { theta: -0.55, phi: 1.02, dist: 10.5, target: [0, 0.4, 0] }, run: (w) => { w.play('react'); w.setNight(true); } },
    ],
    leave: (w) => { w.play('free'); w.setNight(false); },
  },
};
