import { THREE, mat, mesh, box, tube, ball, cone, rod, group, picture, random } from './kit.js';

export default {
  camera: { theta: 0.62, phi: 1.06, dist: 26, target: [0, 1.75, 0] },
  day: '#c9b8f0', night: '#241d47',
  build({ scene, sun, sky }) {
    const rnd = random(5);
    // room corner
    box(10.4, 0.4, 7.4, '#f1e8da', 0, -0.4, 0, scene, 0.08);
    for (let i = 0; i < 16; i++) box(0.62, 0.03, 7.1, ['#c58f5d', '#bd8755', '#cc9867'][i % 3], -4.84 + i * 0.645, 0, 0.05, scene);
    const wall = '#7d6bd6'; box(10.4, 5.2, 0.2, wall, 0, 0, -3.6, scene); box(0.2, 5.2, 7.4, wall, -5.1, 0, 0, scene); box(10.2, 0.2, 0.05, '#ffffff', 0, 0.02, -3.48, scene); box(0.05, 0.2, 7.2, '#ffffff', -4.98, 0.02, 0, scene);
    // window with moon
    const night = picture(256, 320, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1238'); g.addColorStop(1, '#4b3f94'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 50; i++) c.fillRect((i * 73) % w, (i * 41) % (h * 0.6), 2, 2); c.beginPath(); c.arc(184, 74, 28, 0, 7); c.fillStyle = '#fff3c4'; c.fill(); c.fillStyle = '#151335'; for (let i = 0; i < 9; i++) c.fillRect(i * 30, h - 40 - ((i * 37) % 70), 26, 130); c.fillStyle = '#ffd76a'; for (let i = 0; i < 26; i++) c.fillRect((i * 47) % w, h - 60 + ((i * 19) % 56), 4, 5); });
    const win = group(scene, -4.97, 1.75, 0.9); win.rotation.y = Math.PI / 2; const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.3), new THREE.MeshBasicMaterial({ map: night })); pane.position.set(0, 1.15, 0.02); win.add(pane);
    for (const x of [-0.98, 0, 0.98]) box(0.09, 2.4, 0.1, '#ffffff', x, -0.05, 0.04, win); for (const y of [-0.08, 1.12, 2.28]) box(2.05, 0.09, 0.1, '#ffffff', 0, y, 0.04, win); box(2.25, 0.07, 0.32, '#ffffff', 0, -0.13, 0.14, win, 0.02);
    const rug = tube(1.75, 0.03, '#ff4a5a', 0.4, 0.03, 0.95, scene, 1.75, 48); rug.scale.z = 0.8; const rug2 = tube(1.35, 0.034, '#ffd9b8', 0.4, 0.03, 0.95, scene, 1.35, 48); rug2.scale.z = 0.8; const rug3 = tube(0.85, 0.038, '#2433ff', 0.4, 0.03, 0.95, scene, 0.85, 48); rug3.scale.z = 0.8;
    // desk
    const desk = group(scene, 0.4, 0, -2.2); box(5, 0.13, 1.9, '#f7f1e7', 0, 1.62, 0, desk, 0.04); for (const x of [-2.25, 2.25]) for (const z of [-0.75, 0.75]) rod([x * 1.03, 0.03, z * 1.05], [x * 0.95, 1.62, z * 0.92], 0.055, '#a86f42', desk);
    box(1.2, 0.5, 1.5, '#ffffff', 1.55, 1.1, 0, desk, 0.03); for (const y of [1.14, 1.37]) { box(1.1, 0.2, 0.03, '#f0e7da', 1.55, y, 0.76, desk, 0.01); box(0.26, 0.03, 0.04, '#a86f42', 1.55, y + 0.09, 0.79, desk); }
    const TOP = 1.75;
    // monitor shows this page with a moving lens
    const page = picture(640, 380, (c, w, h, t = 0) => {
      const name = (fill) => { c.font = '600 108px "Hanken Grotesk", sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; if (fill) { c.fillStyle = '#fff'; c.fillText('Daniel', w / 2, 180); c.fillText('Amado', w / 2, 284); } else { c.strokeStyle = '#fff'; c.strokeText('Daniel', w / 2, 180); c.strokeText('Amado', w / 2, 284); } };
      c.fillStyle = '#010101'; c.fillRect(0, 0, w, h); name(true);
      const x = w / 2 + Math.sin(t * 0.8) * 190, y = h / 2 + Math.sin(t * 1.3) * 60; c.save(); c.beginPath(); c.arc(x, y, 84, 0, 7); c.clip(); c.fillStyle = '#2433ff'; c.fillRect(0, 0, w, h); name(false); c.restore(); c.strokeStyle = '#ff4a5a'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 84, 0, 7); c.stroke();
    });
    const mon = group(desk, -0.35, TOP, -0.45); box(0.8, 0.04, 0.45, '#d5d8df', 0, 0, 0, mon, 0.015); box(0.12, 0.45, 0.08, '#d5d8df', 0, 0.03, -0.08, mon); box(2.3, 1.42, 0.09, '#1b1d23', 0, 0.36, 0, mon, 0.035); const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.3), new THREE.MeshBasicMaterial({ map: page })); screen.position.set(0, 1.07, 0.05); mon.add(screen); box(0.05, 0.03, 0.05, '#15171c', 0, 1.78, 0.01, mon);
    // keyboard, mouse, mat
    box(2.2, 0.015, 0.75, '#2a2550', -0.3, TOP, 0.45, desk, 0.005); const kb = group(desk, -0.5, TOP + 0.015, 0.42); box(1.3, 0.05, 0.42, '#e8e4dc', 0, 0, 0, kb, 0.02);
    const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.035, 0.075), mat('#ffffff'), 60), o = new THREE.Object3D(), col = new THREE.Color(); for (let i = 0; i < 60; i++) { o.position.set(-0.585 + (i % 14) * 0.09, 0.065, -0.15 + Math.floor(i / 14) * 0.088); if (i > 55) { o.position.set(-0.3 + (i - 56) * 0.2, 0.065, 0.202); } o.updateMatrix(); keys.setMatrixAt(i, o.matrix); keys.setColorAt(i, col.set(i === 0 ? '#ff4a5a' : i === 27 ? '#2433ff' : i % 14 === 13 ? '#c9b8f0' : '#ffffff')); } kb.add(keys);
    const mouse = mesh(new THREE.CapsuleGeometry(0.075, 0.11, 5, 12), '#ffffff', 0.5, TOP + 0.045, 0.45, desk); mouse.rotation.x = Math.PI / 2; mouse.scale.y = 1; mouse.scale.z = 0.6;
    // mug with steam
    const mug = group(desk, 1, TOP, 0.55); tube(0.12, 0.23, '#ffe45c', 0, 0, 0, mug, 0.13, 20); tube(0.11, 0.01, '#4a2c1b', 0, 0.225, 0, mug, 0.11, 20); mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 16), '#ffe45c', 0.15, 0.12, 0, mug); const steam = Array.from({ length: 5 }, () => { const m = ball(0.045, new THREE.MeshStandardMaterial({ color: '#fff', transparent: true }), 0, 0, 0, mug, 8); m.castShadow = false; return m; });
    // notebook, pencil, pens, tablet
    const book = group(desk, 1.55, TOP, 0.35); book.rotation.y = -0.2; box(0.52, 0.035, 0.7, '#2433ff', 0, 0, 0, book, 0.01); const sketch = picture(200, 270, (c, w, h) => { c.fillStyle = '#fffdf7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#15171c'; c.lineWidth = 4; c.strokeRect(26, 26, 62, 110); c.strokeRect(108, 26, 62, 110); c.beginPath(); c.arc(112, 78, 40, 0, 7); c.strokeStyle = '#ff4a5a'; c.stroke(); c.strokeStyle = '#8b8f99'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(26, 168 + i * 18); c.lineTo(170 - (i % 3) * 26, 168 + i * 18); c.stroke(); } }); const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.66), new THREE.MeshStandardMaterial({ map: sketch })); leaf.rotation.x = -Math.PI / 2; leaf.position.y = 0.037; leaf.receiveShadow = true; book.add(leaf); rod([-0.1, 0.055, 0.25], [0.24, 0.055, -0.1], 0.014, '#ffb02e', book);
    const cup = group(desk, 2.05, TOP, -0.5); tube(0.11, 0.24, '#ff7a2f', 0, 0, 0, cup, 0.12, 16); ['#2433ff', '#ff4a5a', '#ffe45c', '#15171c'].forEach((c, i) => rod([0, 0.05, 0], [Math.cos(i * 1.6) * 0.1, 0.46, Math.sin(i * 1.6) * 0.1], 0.013, c, cup));
    // lamp
    const lamp = group(desk, -2.05, TOP, -0.35); tube(0.21, 0.05, '#ff4a5a', 0, 0, 0, lamp, 0.2, 24); rod([0, 0.05, 0], [-0.18, 0.72, 0], 0.022, '#ff4a5a', lamp); ball(0.045, '#ffffff', -0.18, 0.72, 0, lamp, 10); rod([-0.18, 0.72, 0], [0.34, 1.16, 0.1], 0.022, '#ff4a5a', lamp); const hood = group(lamp, 0.38, 1.12, 0.12); hood.rotation.z = 0.4; const hm = mesh(new THREE.CylinderGeometry(0.08, 0.24, 0.27, 22, 1, true), new THREE.MeshStandardMaterial({ color: '#ff4a5a', side: THREE.DoubleSide }), 0, 0, 0, hood); tube(0.08, 0.02, '#ff4a5a', 0, 0.13, 0, hood); const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd98a', emissiveIntensity: 2 }); ball(0.085, bulbMat, 0, -0.06, 0, hood, 12); lamp.userData.tap = 'lamp';
    const bulb = new THREE.PointLight('#ffc978', 9, 9, 1.6); bulb.position.set(-1.2, TOP + 0.85, -1.9); scene.add(bulb);
    // headphones on the monitor corner of the desk
    const hp = group(desk, -1.75, TOP, 0.5); hp.rotation.x = -1.35; hp.position.y = TOP + 0.09; mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24, Math.PI), '#15171c', 0, 0, 0, hp); for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 18), '#15171c', 0.2 * s, -0.03, 0, hp); c.rotation.z = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 18), '#c9b8f0', 0.155 * s, -0.03, 0, hp).rotation.z = Math.PI / 2; }
    // chair spins
    const chair = group(scene, 0.35, 0.05, 0.55); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; rod([0, 0.16, 0], [Math.cos(a) * 0.55, 0.1, Math.sin(a) * 0.55], 0.035, '#d5d8df', chair); ball(0.06, '#15171c', Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55, chair, 10); } tube(0.05, 0.75, '#d5d8df', 0, 0.15, 0, chair); const seat = group(chair, 0, 0.9, 0); box(0.98, 0.15, 0.92, '#2433ff', 0, 0, 0, seat, 0.07); box(0.92, 1, 0.13, '#2433ff', 0, 0.25, 0.48, seat, 0.06); box(0.1, 0.4, 0.06, '#d5d8df', 0, 0.02, 0.55, seat); for (const s of [-1, 1]) { rod([0.46 * s, 0.1, 0.1], [0.55 * s, 0.4, 0.1], 0.025, '#d5d8df', seat); box(0.1, 0.05, 0.5, '#15171c', 0.55 * s, 0.4, 0.05, seat, 0.02); } chair.userData.tap = 'chair';
    // shelves: books, toy train, tennis ball, plant
    for (const [y, x, w] of [[3.95, 1.9, 3.4], [3.2, 2.7, 1.9]]) { box(w, 0.08, 0.55, '#a86f42', x, y, -3.22, scene, 0.02); }
    let bx = 0.35; const colors = ['#ff4a5a', '#ffe45c', '#2433ff', '#ffffff', '#ff7a2f', '#1f5a49', '#c9b8f0']; for (let i = 0; i < 12; i++) { const w = 0.07 + rnd() * 0.08, h = 0.42 + rnd() * 0.25; const b = box(w, h, 0.36, colors[Math.floor(rnd() * 7)], bx + w / 2, 4.03, -3.22, scene, 0.01); if (i === 11) b.rotation.z = -0.16; bx += w + 0.008; }
    const toy = group(scene, 2.55, 4.03, -3.12); box(0.3, 0.17, 0.17, '#ff4a5a', 0, 0.06, 0, toy, 0.03); box(0.13, 0.15, 0.17, '#ff4a5a', -0.08, 0.2, 0, toy, 0.02); tube(0.03, 0.12, '#15171c', 0.08, 0.22, 0, toy); box(0.26, 0.15, 0.17, '#2433ff', -0.33, 0.06, 0, toy, 0.03); for (const x of [-0.4, -0.25, -0.08, 0.09]) for (const z of [-0.09, 0.09]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.025, 12), '#ffe45c', x, 0.05, z, toy).rotation.x = Math.PI / 2;
    ball(0.13, '#e2f04a', 3.15, 4.16, -3.15, scene); const frame = group(scene, 3.05, 3.28, -3.28); box(0.5, 0.42, 0.04, '#ffffff', 0, 0, 0, frame, 0.01); box(0.4, 0.32, 0.045, '#ff7a2f', 0, 0.05, 0.003, frame); mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20), '#ffe45c', 0, 0.2, 0.005, frame).rotation.x = Math.PI / 2;
    const vine = group(scene, 2.15, 3.28, -3.15); tube(0.12, 0.2, '#ffffff', 0, 0, 0, vine, 0.16, 16); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.08 + (i / 16) * 0.2; const l = ball(0.07, '#3f8a55', Math.cos(a) * r, 0.24 - (i / 16) * 0.35, 0.08 + Math.sin(a) * r * 0.7, vine, 7); l.scale.set(1, 0.4, 0.7); l.rotation.y = a; }
    // posters
    const poster = (x, y, w, h, draw) => { box(w + 0.1, h + 0.1, 0.05, '#ffffff', x, y - 0.05, -3.47, scene); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: picture(200, 280, draw) })); p.position.set(x, y + h / 2, -3.43); scene.add(p); };
    poster(-3.8, 2.6, 1.15, 1.6, (c, w, h) => { c.fillStyle = '#ffe45c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4a5a'; c.beginPath(); c.arc(100, 118, 62, 0, 7); c.fill(); c.fillStyle = '#2433ff'; c.fillRect(38, 200, 124, 34); });
    poster(-2.35, 3.2, 0.85, 1.15, (c, w, h) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#15171c'; c.font = '700 210px "Hanken Grotesk", sans-serif'; c.textAlign = 'center'; c.fillText('a', w / 2, 200); });
    // record player on a sideboard
    const side = group(scene, -4.05, 0, -1.85); box(1.55, 0.85, 1.9, '#a86f42', 0, 0.25, 0, side, 0.04); for (const x of [-0.6, 0.6]) for (const z of [-0.75, 0.75]) tube(0.04, 0.25, '#5b3a29', x, 0, z, side, 0.05, 8); for (const z of [-0.47, 0.47]) { box(0.03, 0.7, 0.88, '#c58f5d', 0.78, 0.32, z, side, 0.01); ball(0.04, '#ffe45c', 0.82, 0.68, z * 0.3, side, 8); }
    const deck = group(side, 0.05, 1.1, 0.25); box(1.05, 0.14, 0.9, '#15171c', 0, 0, 0, deck, 0.03); const disc = group(deck, -0.08, 0.15, 0); tube(0.37, 0.02, '#0b0c0f', 0, 0, 0, disc, 0.37, 36); for (const r of [0.33, 0.27, 0.21]) mesh(new THREE.TorusGeometry(r, 0.004, 4, 40), '#3a3d47', 0, 0.022, 0, disc).rotation.x = Math.PI / 2; tube(0.13, 0.022, '#ff7a2f', 0, 0, 0, disc, 0.13, 24); box(0.05, 0.004, 0.02, '#ffffff', 0.08, 0.023, 0, disc); const needle = group(deck, 0.4, 0.2, -0.32); tube(0.05, 0.06, '#d5d8df', 0, -0.06, 0, needle); rod([0, 0, 0], [-0.12, 0, 0.45], 0.012, '#d5d8df', needle); box(0.05, 0.04, 0.08, '#d5d8df', -0.12, -0.03, 0.47, needle); deck.userData.tap = 'music';
    const speaker = group(side, 0, 1.1, -0.62); box(0.5, 0.75, 0.42, '#f1e8da', 0, 0, 0, speaker, 0.04); for (const [y, r] of [[0.25, 0.15], [0.55, 0.08]]) mesh(new THREE.CylinderGeometry(r, r, 0.03, 24), '#15171c', 0.255, y, 0, speaker).rotation.z = Math.PI / 2;
    const notes = Array.from({ length: 6 }, (_, i) => { const g = group(scene); ball(0.06, ['#ff4a5a', '#ffe45c', '#2433ff'][i % 3], 0, 0, 0, g, 10).scale.x = 1.3; rod([0.065, 0, 0], [0.065, 0.24, 0], 0.012, '#15171c', g); g.visible = false; return g; });
    // floor plant, bin with paper
    const plant = group(scene, 4.3, 0, -2.6); tube(0.32, 0.6, '#ff7a2f', 0, 0.03, 0, plant, 0.4, 20); tube(0.36, 0.02, '#4a2c1b', 0, 0.6, 0, plant, 0.36, 20); for (let i = 0; i < 11; i++) { const a = i * 2.4, l = group(plant, 0, 0.6, 0); l.rotation.y = a; const tilt = 0.25 + (i % 4) * 0.2, len = 0.9 + ((i * 7) % 5) * 0.2; rod([0, 0, 0], [Math.sin(tilt) * len, Math.cos(tilt) * len, 0], 0.018, '#2f7650', l); const f = ball(0.24, i % 2 ? '#3f8a55' : '#58a663', Math.sin(tilt) * len, Math.cos(tilt) * len, 0, l, 10); f.scale.set(1.25, 0.12, 0.7); f.rotation.z = -tilt; }
    tube(0.24, 0.5, '#d5d8df', 3.6, 0.03, -1.2, scene, 0.3, 18); for (const [x, y, z] of [[3.6, 0.55, -1.2], [3.7, 0.5, -1.1], [4.1, 0.13, -0.8], [3.2, 0.13, -0.6]]) mesh(new THREE.IcosahedronGeometry(0.12, 0), mat('#ffffff', { flatShading: true }), x, y, z, scene);
    // design books and a sleeping laptop bag on the floor
    for (let i = 0; i < 4; i++) box(0.75, 0.1, 0.55, colors[i], 3.4, 0.03 + i * 0.1, 1.9, scene, 0.015).rotation.y = i * 0.18; box(0.85, 0.62, 0.28, '#1f5a49', -3.9, 0.03, 2.7, scene, 0.09);

    let on = true, music = true, spin = 0, t = 0, drawn = 0;
    return {
      tap(kind) { if (kind === 'lamp') this.act(); if (kind === 'chair') spin = 13; if (kind === 'music') music = !music; },
      act() { on = !on; this.night = !on; this.label = on ? 'Turn off the lamp' : 'Turn on the lamp'; },
      update(dt) {
        t += dt; const k = 1 - Math.exp(-dt * 6); sun.intensity += ((on ? 2.5 : 0.35) - sun.intensity) * k; sky.intensity += ((on ? 1.7 : 0.75) - sky.intensity) * k; bulb.intensity += ((on ? 9 : 0) - bulb.intensity) * k; bulbMat.emissiveIntensity = bulb.intensity / 4;
        spin *= Math.exp(-dt * 1.1); seat.rotation.y += spin * dt;
        if (music) disc.rotation.y -= dt * 3.4; needle.rotation.y += ((music ? 0 : 0.55) - needle.rotation.y) * k;
        notes.forEach((n, i) => { const a = (t * 0.35 + i / 6) % 1; n.visible = music && a < 0.95; n.position.set(-3.95 + Math.sin(a * 7 + i) * 0.35, 1.6 + a * 2.1, -1.6 + Math.cos(a * 5 + i) * 0.3); n.scale.setScalar(Math.sin(a * Math.PI)); });
        steam.forEach((m, i) => { const a = (t * 0.3 + i / 5) % 1; m.position.set(Math.sin(a * 6 + i) * 0.05, 0.28 + a * 0.55, 0); m.scale.setScalar(0.5 + a * 1.4); m.material.opacity = (1 - a) * 0.55; });
        if (t - drawn > 0.05) { drawn = t; page.redraw(t); }
      },
    };
  },
  inside: {
    title: 'This portfolio',
    intro: 'It started with one message. Look around the desk to see how it became this page. The lamp, the chair and the record player all work.',
    links: [],
    steps: [
      { title: 'The message', text: 'What I wrote to Claude Code to begin.', view: { theta: 0.35, phi: 0.62, dist: 5.2, target: [1.95, 1.8, -1.85] }, quote: 'I want to add more interactive experiences in my career journey and for sure, new skills like vibe coding, doing the dark mode of Soy Rappi app, a complete design system or even this new portfolio.' },
      { title: 'The lens', text: 'One circle of light, moved by a few lines of code.', view: { theta: 0.12, phi: 1.36, dist: 7.6, target: [0.05, 2.8, -2.6] }, code: true },
      { title: 'The miniatures', text: 'Every brick, leaf and tennis ball is drawn with code. There are no 3D files. Look for the other two worlds on the shelf.', view: { theta: 0.22, phi: 1.28, dist: 7.4, target: [2.1, 4, -3.2] } },
    ],
  },
};
