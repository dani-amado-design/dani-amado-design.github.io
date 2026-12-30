/* Small modelling kit shared by the miniatures. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

const cache = new Map();
export function mat(color, options = {}) {
  const key = color + JSON.stringify(options);
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...options }));
  return cache.get(key);
}
export function mesh(geometry, material, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geometry, typeof material === 'string' ? mat(material) : material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}
/* y is the bottom of the shape, which makes stacking easy. */
export const box = (w, h, d, color, x, y, z, parent, r = 0) =>
  mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, parent);
export const tube = (r, h, color, x, y, z, parent, top = r, sides = 20) =>
  mesh(new THREE.CylinderGeometry(top, r, h, sides), color, x, y + h / 2, z, parent);
export const ball = (r, color, x, y, z, parent, detail = 18) =>
  mesh(new THREE.SphereGeometry(r, detail, Math.round(detail * 0.7)), color, x, y, z, parent);
export const cone = (r, h, color, x, y, z, parent, sides = 8) =>
  mesh(new THREE.ConeGeometry(r, h, sides), color, x, y + h / 2, z, parent);
export function rod(a, b, r, color, parent) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), d = to.clone().sub(from);
  const m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), color, 0, 0, 0, parent);
  m.position.copy(from).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent?.add(g);
  return g;
}
export function picture(w, h, draw, options = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.redraw = (...args) => { draw(c, w, h, ...args); texture.needsUpdate = true; };
  texture.redraw();
  return Object.assign(texture, options);
}
export function netting(w, h, color, cell = 0.09) {
  const t = picture(32, 32, (c) => { c.clearRect(0, 0, 32, 32); c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(0, 0, 32, 32); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(w / cell, h / cell);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color, alphaMap: t, map: null, transparent: true, side: THREE.DoubleSide, depthWrite: false, alphaTest: 0.05 }));
  // An alpha map reads the green channel, so the empty cells must be black.
  t.redraw = null;
  const c = t.image.getContext('2d');
  c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#000'; c.fillRect(0, 0, 32, 32); t.needsUpdate = true;
  return m;
}
export function prism(w, h, d, color, x, y, z, parent) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  const m = mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), color, x, y, z, parent);
  m.geometry.translate(0, 0, -d / 2);
  return m;
}
export function random(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
export { THREE };
