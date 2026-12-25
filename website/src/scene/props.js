// The padlock and the made-up app symbols on the tiles.
import * as THREE from 'three';
import { C, box, inkM, mesh, plastic } from './kit.js';
import { roundRect } from './shapes.js';

export function padlock() {
  const g = new THREE.Group(), m = plastic(C.lime, { roughness: 0.3 });
  g.add(mesh(box(0.44, 0.34, 0.16, 0.07), m, 0, -0.1));
  g.add(mesh(new THREE.TorusGeometry(0.13, 0.042, 14, 30, Math.PI), m, 0, 0.09));
  const k = mesh(new THREE.SphereGeometry(0.05, 16, 12), inkM(), 0, -0.1, 0.075); g.add(k);
  return g;
}
export function glyph(kind) {
  const m = inkM(), g = new THREE.Group(), ex = (s, d = 0.07) => { const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }); return mesh(e, m); };
  if (kind === 'dot') { const o = mesh(new THREE.SphereGeometry(0.19, 28, 20), m); o.scale.z = 0.5; g.add(o); }
  if (kind === 'square') g.add(mesh(box(0.34, 0.34, 0.14, 0.06), m));
  if (kind === 'play') { const s = new THREE.Shape(); s.moveTo(-0.13, -0.19); s.lineTo(0.2, 0); s.lineTo(-0.13, 0.19); g.add(ex(s)); }
  if (kind === 'up') { const s = new THREE.Shape(); s.moveTo(-0.2, -0.15); s.lineTo(0.2, -0.15); s.lineTo(0, 0.19); g.add(ex(s)); }
  if (kind === 'bars') [0.2, 0.36, 0.28].forEach((h, i) => g.add(mesh(box(0.09, h, 0.13, 0.04), m, (i - 1) * 0.15, h / 2 - 0.18)));
  if (kind === 'ring') g.add(mesh(new THREE.TorusGeometry(0.16, 0.05, 14, 36), m));
  if (kind === 'chat') { const s = roundRect(0.44, 0.3, 0.12); g.add(ex(s)); const t = new THREE.Shape(); t.moveTo(-0.13, -0.1); t.lineTo(-0.16, -0.27); t.lineTo(0.04, -0.12); g.add(ex(t)); }
  return g;
}

