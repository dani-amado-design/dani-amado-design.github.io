import { THREE, mat, mesh, box, tube, ball, cone, rod, group, prism, picture, random } from './kit.js';

export default {
  camera: { theta: 0.5, phi: 1.02, dist: 21.5, target: [0, 0.9, 0] },
  day: '#a8d4ea', night: '#a8d4ea',
  build({ scene }) {
    const rnd = random(23);
    tube(6.3, 0.35, '#6fb36b', 0, -0.35, 0, scene, 6.4, 72); tube(6.05, 0.5, '#a8774e', 0, -0.85, 0, scene, 6.3, 72);
    const under = mesh(new THREE.ConeGeometry(6.05, 1.5, 11), mat('#8a5f3f', { flatShading: true }), 0, -1.6, 0, scene); under.rotation.x = Math.PI;
    // lake with a beach and a ferry
    const lake = group(scene, 1.6, 0, 1.15);
    const shore = tube(1.95, 0.03, '#efd9a5', 0, 0, 0, lake, 1.95, 40); shore.scale.z = 0.72;
    const water = tube(1.72, 0.02, mat('#3f9fd0', { roughness: 0.2 }), 0, 0.025, 0, lake, 1.72, 40); water.scale.z = 0.7;
    for (let i = 0; i < 6; i++) box(0.3, 0.004, 0.02, '#d8f1ff', -1 + rnd() * 2, 0.048, -0.6 + rnd() * 1.2, lake);
    box(0.95, 0.04, 0.17, '#b17d4c', -1.6, 0.1, 0.1, lake, 0.01); for (let i = 0; i < 3; i++) tube(0.025, 0.12, '#8a5f3f', -1.9 + i * 0.33, 0, 0.19, lake, 0.025, 6);
    const ferry = group(lake);
    box(0.56, 0.12, 0.22, '#ffffff', 0, 0.05, 0, ferry, 0.05); box(0.56, 0.04, 0.23, '#ff4a5a', 0, 0.06, 0, ferry, 0.015); box(0.32, 0.12, 0.16, '#ffffff', -0.04, 0.17, 0, ferry, 0.02);
    for (let i = 0; i < 4; i++) box(0.045, 0.05, 0.165, '#2b4a66', -0.15 + i * 0.075, 0.2, 0, ferry); tube(0.035, 0.13, '#ff4a5a', -0.08, 0.29, 0, ferry, 0.035, 10);
    // track
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; const r = 1 + 0.05 * Math.sin(a * 3); return new THREE.Vector3(Math.cos(a) * 4.75 * r, 0.09, Math.sin(a) * 4.35 * r); }), true);
    const samples = curve.getSpacedPoints(130);
    const bed = (off, r, y, color) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(samples.slice(0, -1).map((p, i) => { const t = curve.getTangentAt(i / 130); return new THREE.Vector3(p.x - t.z * off, y, p.z + t.x * off); }), true), 220, r, 6, true), color, 0, 0, 0, scene);
    const gravel = bed(0, 0.2, -0.13, '#b9b0a2'); gravel.castShadow = false;
    bed(-0.1, 0.016, 0.115, mat('#6b7280', { metalness: 0.6, roughness: 0.4 })); bed(0.1, 0.016, 0.115, mat('#6b7280', { metalness: 0.6, roughness: 0.4 }));
    const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.035, 0.32), mat('#6f4a31'), 130); const o = new THREE.Object3D();
    samples.slice(0, 130).forEach((p, i) => { const t = curve.getTangentAt(i / 130); o.position.set(p.x, 0.085, p.z); o.rotation.y = -Math.atan2(t.z, t.x); o.updateMatrix(); ties.setMatrixAt(i, o.matrix); }); ties.receiveShadow = true; scene.add(ties);
    // mountains over the track, with tunnel mouths
    const peak = (x, z, r, h, color) => { const g = group(scene, x, 0, z); const m = mesh(new THREE.ConeGeometry(r, h, 9, 5), mat(color, { flatShading: true }), 0, h / 2, 0, g); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) < h / 2 - 0.01) { p.setX(i, p.getX(i) * (0.86 + 0.28 * Math.abs(Math.sin(i * 12.9)))); p.setZ(i, p.getZ(i) * (0.86 + 0.28 * Math.abs(Math.sin(i * 78.2)))); } m.geometry.computeVertexNormals(); const s = cone(r * 0.37, h * 0.36, mat('#ffffff', { flatShading: true }), 0, h * 0.655, 0, g, 9); s.rotation.y = 0.2; return g; };
    peak(-1.1, -4.05, 1.85, 3.9, '#7d8796'); peak(0.75, -4.35, 1.6, 3, '#8d96a3'); peak(-2.7, -3.75, 1.15, 2, '#727c8b');
    for (const at of [0.685, 0.835]) {
      const p = curve.getPointAt(at), t = curve.getTangentAt(at), g = group(scene, p.x, 0, p.z); g.rotation.y = -Math.atan2(t.z, t.x) + Math.PI / 2;
      const arch = mesh(new THREE.TorusGeometry(0.36, 0.09, 8, 20, Math.PI), '#d8d2c6', 0, 0.26, 0, g); arch.scale.z = 1.8; for (const s of [-1, 1]) box(0.17, 0.3, 0.3, '#d8d2c6', 0.36 * s, 0, 0, g);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshBasicMaterial({ color: '#1a1d24', side: THREE.DoubleSide })); hole.position.set(0, 0.27, at < 0.75 ? -0.05 : 0.05); g.add(hole);
    }
    // town
    const walls = ['#fff1d6', '#f7c9b0', '#ffffff', '#ffe08a', '#d9ecf5'], roofs = ['#c9493a', '#a63c34', '#d9673b'];
    const house = (x, z, w, h, d, turn) => {
      const g = group(scene, x, 0, z); g.rotation.y = turn; const i = Math.floor(rnd() * 5);
      box(w, h, d, walls[i], 0, 0, 0, g); prism(w + 0.12, 0.34, d + 0.12, roofs[i % 3], 0, h, 0, g); box(0.09, 0.26, 0.09, '#8a5f3f', w * 0.22, h + 0.12, d * 0.15, g);
      box(0.13, 0.24, 0.02, '#5b3a29', 0, 0, d / 2 + 0.005, g);
      for (let f = 0; f < Math.floor(h / 0.32); f++) for (const s of [-1, 1]) { box(0.12, 0.13, 0.02, '#3b5f7d', s * w * 0.29, 0.13 + f * 0.32, d / 2 + 0.005, g); box(0.15, 0.02, 0.05, '#ffffff', s * w * 0.29, 0.1 + f * 0.32, d / 2 + 0.02, g); box(0.02, 0.13, 0.12, '#3b5f7d', w / 2 + 0.005, 0.13 + f * 0.32, s * d * 0.25, g); }
    };
    house(-2.7, 0.2, 0.62, 0.66, 0.55, 0.4); house(-1.9, -0.35, 0.56, 0.98, 0.5, 0.15); house(-1.15, -0.75, 0.6, 0.7, 0.5, 0); house(-2.9, -0.85, 0.55, 0.98, 0.55, 0.6); house(-2.05, -1.35, 0.62, 0.66, 0.5, 0.2); house(-2.35, 1.15, 0.56, 0.66, 0.55, 0.9); house(-1.5, 2.45, 0.6, 0.68, 0.5, 2.6); house(-0.65, 2.95, 0.55, 0.98, 0.5, 2.9); house(2.6, -1.5, 0.62, 0.68, 0.5, -0.4);
    box(0.9, 0.012, 0.9, '#e6dccb', -1.5, 0, 0.55, scene, 0.004); tube(0.2, 0.08, '#cfc6b6', -1.5, 0.01, 0.55, scene, 0.2, 18); tube(0.16, 0.02, '#58b5dd', -1.5, 0.08, 0.55, scene, 0.16, 18); tube(0.03, 0.2, '#cfc6b6', -1.5, 0.08, 0.55, scene, 0.02, 8);
    // church with a working clock
    const church = group(scene, -0.35, 0, -1.55); box(0.6, 0.62, 0.95, '#fff6e6', 0, 0, 0, church); prism(0.72, 0.42, 1.05, '#5c6f8c', 0, 0.62, 0, church); box(0.38, 1.4, 0.38, '#fff6e6', 0, 0, 0.62, church); const spire = cone(0.31, 0.75, mat('#5c6f8c', { flatShading: true }), 0, 1.4, 0.62, church, 4); spire.rotation.y = Math.PI / 4;
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), new THREE.MeshBasicMaterial({ color: '#ffffff' })); dial.position.set(0, 1.16, 0.815); church.add(dial);
    const hands = [0.09, 0.065].map((l) => { const g = group(church, 0, 1.16, 0.825); box(0.014, l, 0.006, '#15171c', 0, 0, 0, g); return g; });
    // station
    const st = curve.getPointAt(0.18), station = group(scene, st.x * 0.87, 0, st.z * 0.87); const tan = curve.getTangentAt(0.18); station.rotation.y = -Math.atan2(tan.z, tan.x);
    box(1.8, 0.11, 0.42, '#cbc4b8', 0, 0, 0, station, 0.02); box(1.8, 0.012, 0.05, '#ffe45c', 0, 0.11, 0.17, station); for (const x of [-0.6, 0, 0.6]) tube(0.025, 0.55, '#2b4a66', x, 0.11, -0.05, station, 0.025, 8); box(1.6, 0.04, 0.46, '#ff4a5a', 0, 0.66, 0, station, 0.015); box(0.36, 0.03, 0.1, '#b17d4c', 0.3, 0.2, -0.12, station); box(0.12, 0.13, 0.07, '#2433ff', -0.32, 0.11, 0.02, station, 0.02); box(0.09, 0.1, 0.06, '#ffe45c', -0.18, 0.11, 0.04, station, 0.02);
    // trees
    for (let i = 0; i < 95; i++) {
      const a = rnd() * 6.283, r = 2.6 + rnd() * 3.5, x = Math.cos(a) * r, z = Math.sin(a) * r;
      const track = samples.some((p) => Math.hypot(p.x - x, p.z - z) < 0.42), lakeside = ((x - 1.6) / 2.15) ** 2 + ((z - 1.15) / 1.6) ** 2 < 1, town = x < 0.1 && x > -3.5 && z > -2.3 && z < 3.3, hill = z < -2.7 && Math.abs(x + 0.9) < 2.9;
      if (track || lakeside || town || hill || Math.hypot(st.x * 0.87 - x, st.z * 0.87 - z) < 1.1) continue;
      const k = 0.7 + rnd() * 0.65, color = ['#3f8a55', '#4c9b5c', '#2f7650'][i % 3]; tube(0.035 * k, 0.16 * k, '#7a5237', x, 0, z, scene, 0.03 * k, 6);
      if (i % 4) { cone(0.24 * k, 0.42 * k, mat(color, { flatShading: true }), x, 0.13 * k, z, scene, 7); cone(0.18 * k, 0.38 * k, mat(color, { flatShading: true }), x, 0.36 * k, z, scene, 7); } else ball(0.24 * k, mat('#7cb859', { flatShading: true }), x, 0.34 * k, z, scene, 7);
    }
    for (let i = 0; i < 6; i++) { const s = group(scene, 3.3 + rnd() * 0.8, 0.09, -0.9 + rnd() * 0.9); ball(0.08, '#ffffff', 0, 0, 0, s, 8).scale.set(1.35, 1, 1); ball(0.045, '#2a2a30', 0.11, 0.03, 0, s, 7); }
    // train
    const cars = [];
    for (let i = 0; i < 4; i++) {
      const g = group(scene), c = i ? ['#ffffff', '#ff4a5a', '#ffffff'][i - 1] : '#ff4a5a';
      box(0.62, 0.26, 0.24, c, 0, 0.08, 0, g, 0.05); box(0.63, 0.03, 0.245, i % 2 ? '#ff4a5a' : '#ffffff', 0, 0.13, 0, g); box(0.56, 0.03, 0.18, '#6b7280', 0, 0.335, 0, g, 0.01);
      for (let k = 0; k < 4; k++) box(0.09, 0.08, 0.246, '#22394f', -0.2 + k * 0.133, 0.21, 0, g, 0.004); for (const x of [-0.2, 0.2]) for (const z of [-0.09, 0.09]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), '#2a2e38', x, 0.06, z, g).rotation.x = Math.PI / 2;
      if (!i) { box(0.1, 0.1, 0.2, '#22394f', 0.27, 0.2, 0, g, 0.02); ball(0.03, new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0.31, 0.13, 0.07, g, 8); ball(0.03, new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0.31, 0.13, -0.07, g, 8); tube(0.045, 0.1, '#2a2e38', 0.14, 0.34, 0, g, 0.06, 10); }
      g.userData.tap = 'train'; cars.push(g);
    }
    const puffs = Array.from({ length: 14 }, () => { const m = ball(0.09, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true }), 0, -9, 0, scene, 8); m.castShadow = false; return { m, life: 0 }; });
    // plane
    const plane = group(scene), hull = group(plane); mesh(new THREE.CapsuleGeometry(0.12, 0.62, 6, 14), '#ffffff', 0, 0, 0, hull).rotation.z = Math.PI / 2; box(0.24, 0.025, 1.25, '#2433ff', 0.03, -0.02, 0, hull, 0.01); box(0.13, 0.02, 0.46, '#2433ff', -0.38, 0.04, 0, hull, 0.008); box(0.15, 0.22, 0.025, '#ff4a5a', -0.38, 0.05, 0, hull, 0.01); for (let i = 0; i < 5; i++) box(0.04, 0.045, 0.245, '#22394f', -0.18 + i * 0.09, 0.02, 0, hull, 0.004); const prop = group(hull, 0.45, 0, 0); box(0.015, 0.36, 0.04, '#2a2e38', 0, -0.18, 0, prop); ball(0.035, '#ff4a5a', 0, 0, 0, prop, 8); plane.userData.tap = 'plane';
    // hot-air balloon
    const balloon = group(scene, 3.7, 2.9, -2.2); for (let i = 0; i < 8; i++) { const m = mesh(new THREE.SphereGeometry(0.62, 6, 16, (i * Math.PI) / 4, Math.PI / 4), i % 2 ? '#ffe45c' : '#ff7a2f', 0, 0.95, 0, balloon); m.scale.y = 1.12; } for (const a of [0, 1, 2, 3]) rod([Math.cos(a * 1.57) * 0.3, 0.42, Math.sin(a * 1.57) * 0.3], [Math.cos(a * 1.57) * 0.1, 0.12, Math.sin(a * 1.57) * 0.1], 0.008, '#6f4a31', balloon); box(0.22, 0.17, 0.22, '#a8774e', 0, -0.05, 0, balloon, 0.03); balloon.userData.tap = 'balloon';
    const clouds = [[-3.4, 3.9, -1, 1], [2.2, 4.4, -3.4, 0.8], [4.3, 3.6, 1.8, 0.7]].map(([x, y, z, k]) => { const g = group(scene, x, y, z); g.scale.setScalar(k); for (const [a, b, r] of [[0, 0, 0.42], [0.42, -0.06, 0.32], [-0.42, -0.08, 0.3], [0.12, 0.18, 0.3]]) ball(r, '#ffffff', a, b, 0, g, 12); return g; });

    let s = 0.05, speed = 0.036, boost = 0, roll = 0, lift = 0, t = 0, puff = 0, k = 0;
    const length = curve.getLength(), dir = new THREE.Vector3();
    return {
      tap(kind) { if (kind === 'train') this.act(); if (kind === 'plane') roll = 1; if (kind === 'balloon') lift = 1; },
      act() { boost = 1; },
      depart() { s = 0.2; }, train: cars[0], plane, ferry,
      update(dt) {
        t += dt; boost = Math.max(0, boost - dt * 0.22); s = (s + dt * (speed + Math.min(1, boost * 2) * 0.13)) % 1;
        cars.forEach((g, i) => { const at = (s - (i * 0.7) / length + 1) % 1, p = curve.getPointAt(at); curve.getTangentAt(at, dir); g.position.set(p.x, 0.12, p.z); g.rotation.y = -Math.atan2(dir.z, dir.x); });
        puff -= dt * (1 + boost * 4);
        if (puff < 0) { puff = 0.42; const p = puffs[k++ % puffs.length]; p.life = 1; p.m.position.copy(cars[0].localToWorld(new THREE.Vector3(0.14, 0.5, 0))); }
        for (const p of puffs) { p.life = Math.max(0, p.life - dt * 0.55); p.m.position.y += dt * 0.42; p.m.scale.setScalar(0.6 + (1 - p.life) * 2); p.m.material.opacity = p.life * 0.9; p.m.visible = p.life > 0; }
        const a = t * 0.32; plane.position.set(Math.cos(a) * 5.6, 3.3 + Math.sin(a * 2) * 0.35, Math.sin(a) * 4.6); plane.rotation.y = -a - Math.PI / 2; roll = Math.max(0, roll - dt * 0.7); hull.rotation.x = -0.28 + (1 - (1 - roll) ** 3) * -Math.PI * 4 * (roll > 0 ? 1 : 0); prop.rotation.x += dt * 26;
        lift = Math.max(0, lift - dt * 0.2); balloon.position.y = 2.7 + Math.sin(t * 0.7) * 0.13 + Math.sin(lift * Math.PI) * 1.5; balloon.rotation.y += dt * (0.12 + lift * 2);
        const f = t * 0.25; ferry.position.set(Math.cos(f) * 1.05, 0.02 + Math.sin(t * 2) * 0.008, Math.sin(f) * 0.68); ferry.rotation.y = -f - Math.PI / 2;
        clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.2 + i * 2) * dt * 0.09; });
        const d = new Date(); hands[0].rotation.z = -(d.getMinutes() / 60) * 6.283; hands[1].rotation.z = -((d.getHours() % 12) / 12 + d.getMinutes() / 720) * 6.283;
      },
    };
  },
  inside: {
    title: 'Trip planner',
    intro: 'I built this for a trip of my own. It keeps the trains, stays and tickets in one place, day by day. Pick a day and follow it.',
    note: 'Sample trip. Real ones stay private.',
    links: [],
    steps: [
      { title: 'Day one, by train', text: 'Follow the train through the mountain.', follow: 'train', run: (w) => w.depart(), view: { theta: 0.9, phi: 1.12, dist: 7.5 }, plan: [['08:15', 'Platform 2, seats by the window'], ['11:40', 'Drop the bags at the house'], ['16:00', 'Climb the church tower']] },
      { title: 'Day two, on the lake', text: 'Slow down and take the ferry.', follow: 'ferry', view: { theta: 0.55, phi: 1.1, dist: 6.5 }, plan: [['09:30', 'Coffee in the square'], ['12:00', 'Ferry across the lake'], ['19:45', 'Dinner by the pier']] },
      { title: 'Day three, back home', text: 'Watch the island get small from the plane.', follow: 'plane', view: { theta: 0.4, phi: 0.95, dist: 9.5 }, plan: [['07:00', 'Check out, keys in the box'], ['10:20', 'Board with one bag'], ['10:45', 'Look down and wave']] },
    ],
  },
};
