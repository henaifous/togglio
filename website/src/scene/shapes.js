// Shapes shared by the scenes: slabs, device screens, painted labels and Togg's ring.
import * as THREE from 'three';
import { mesh } from './kit.js';

export function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export function slab(w, h, d, r, mat) {
  const b = Math.min(0.05, d / 3);
  const g = new THREE.ExtrudeGeometry(roundRect(w - 2 * b, h - 2 * b, Math.max(r - b, 0.01)), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 16 });
  g.translate(0, 0, -d / 2 + b);
  return mesh(g, mat);
}
export function screen(w, h, r, img, fallback) {
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 16), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const m = new THREE.MeshBasicMaterial({ color: fallback, toneMapped: false });
  const use = () => { try { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; m.map = t; m.color.set('#ffffff'); m.needsUpdate = true; } catch (e) { /* the plain colour stays */ } };
  if (img) img.complete && img.naturalWidth ? use() : img.addEventListener('load', use, { once: true });
  const o = new THREE.Mesh(g, m); return o;
}
export function label(text, color, w, h, px = 150) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const draw = () => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${px}px "Plus Jakarta Sans", system-ui, sans-serif`; x.fillText(text, 256, c.height / 2); t.needsUpdate = true; };
  draw(); document.fonts?.load('800 40px "Plus Jakarta Sans"').then(draw, () => {});
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
}
/// A torus whose triangles run along the arc, so a draw range can shorten it. It starts 60 degrees above 3 o'clock and runs clockwise.
export function arcGeometry(R, r, sweep, seg = 160, rad = 20) {
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= seg; i++) for (let j = 0; j <= rad; j++) {
    const a = Math.PI / 3 - sweep * i / seg, b = j / rad * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a);
    pos.push((R + r * Math.cos(b)) * cx, (R + r * Math.cos(b)) * cy, r * Math.sin(b)); nor.push(Math.cos(b) * cx, Math.cos(b) * cy, Math.sin(b));
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  g.userData = { seg, per: rad * 6 }; return g;
}
