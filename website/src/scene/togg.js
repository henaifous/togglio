// Togg, the app icon's ring and dot as a character, on the same 180 by 200 grid as the Mac app's mini timer.
import * as THREE from 'three';
import { C, clamp, inkM, mesh, plastic } from './kit.js';
import { padlock } from './props.js';
import { arcGeometry } from './shapes.js';

const SWEEP = Math.PI * 2 * 130 / 163.4;

export function makeTogg() {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const cream = plastic(C.cream), ink = plastic(C.ink, { roughness: 0.3 });
  const ball = new THREE.SphereGeometry(1, 64, 48);
  const body = mesh(ball, cream); body.scale.set(1.62, 1.62, 0.84); g.add(body);
  for (const x of [-0.48, 0.48]) {
    const a = mesh(ball, cream, x, -1.54, 0.12); a.scale.set(0.34, 0.24, 0.36); g.add(a);
    const b = mesh(ball, ink, x, -1.6, 0.26); b.scale.set(0.23, 0.15, 0.3); g.add(b);
  }
  const RZ = 0.5;
  const track = mesh(arcGeometry(1.32, 0.1, SWEEP), plastic('#DAD7CB'), 0, 0, RZ - 0.045); g.add(track);
  const capG = new THREE.SphereGeometry(1, 24, 18);
  const t1 = mesh(capG, track.material, 0, 0, RZ - 0.045), t2 = t1.clone(); g.add(t1, t2);
  const ring = mesh(arcGeometry(1.32, 0.125, SWEEP), ink, 0, 0, RZ); g.add(ring);
  const c1 = mesh(capG, ink), c2 = mesh(capG, ink); g.add(c1, c2);
  const place = (o, a, r, z) => { o.position.set(1.32 * Math.cos(a), 1.32 * Math.sin(a), z); o.scale.setScalar(r); };
  place(t1, Math.PI / 3, 0.1, RZ - 0.045); place(t2, Math.PI / 3 - SWEEP, 0.1, RZ - 0.045); place(c1, Math.PI / 3, 0.125, RZ);
  const dot = mesh(capG, ink, 0, 1.32, RZ + 0.02); dot.scale.setScalar(0.17); g.add(dot);
  const belly = mesh(ball, plastic(C.lime, { roughness: 0.3 }), 0, -0.04, 0.5); belly.scale.set(1, 1, 0.5); g.add(belly);
  g.add(mesh(new THREE.TorusGeometry(1, 0.035, 16, 90), ink, 0, -0.04, 0.6));
  // The face is drawn as in the app, on a skin over the belly.
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const skin = new THREE.SphereGeometry(1, 64, 40, 0, Math.PI, 0, Math.PI), p = skin.attributes.position, uv = skin.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2 + 0.5, p.getY(i) / 2 + 0.5);
  const face = new THREE.Mesh(skin, new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
  face.position.copy(belly.position); face.scale.set(1.006, 1.006, 0.506); g.add(face);
  // His back: a closed lock, seen only while he looks away.
  const plate = mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.12, 64).rotateX(Math.PI / 2), ink, 0, 0.05, -0.8), lock = padlock(); lock.position.set(0, 0.07, -0.93); lock.rotation.y = Math.PI; lock.scale.setScalar(1.9); g.add(plate, lock);
  let last = '';
  const draw = (mood, time, ex, ey, blink) => {
    const key = [mood, time, ex.toFixed(1), ey.toFixed(1), blink].join(); if (key === last) return; last = key;
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1024, 1024);
    x.setTransform(10.24, 0, 0, 10.24, -40 * 10.24, -46 * 10.24); // the app's 180 by 200 grid, belly at 40...140 by 46...146
    x.strokeStyle = x.fillStyle = C.ink; x.lineWidth = 3; x.lineCap = x.lineJoin = 'round';
    const curve = (a, b, y, k) => { x.beginPath(); x.moveTo(a, y); x.quadraticCurveTo((a + b) / 2, k, b, y); };
    const oval = (cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
    if (mood === 'asleep') { curve(68, 80, 80, 86); x.stroke(); curve(100, 112, 80, 86); x.stroke(); oval(90, 94, 3.5, 3.5); }
    else if (mood === 'happy') {
      curve(68, 80, 82, 74); x.stroke(); curve(100, 112, 82, 74); x.stroke(); curve(81, 99, 89, 105); x.closePath(); x.fill(); x.lineWidth = 2; x.stroke();
      x.fillStyle = 'rgba(242,145,122,.8)'; oval(63, 93, 5.5, 5.5); oval(117, 93, 5.5, 5.5);
    } else {
      for (const cx of [74, 106]) {
        x.fillStyle = C.ink;
        if (blink) { curve(cx - 5, cx + 5, 80, 82); x.stroke(); continue; }
        const big = mood === 'worried' ? 1.25 : 1;
        oval(cx + ex, 80 + ey, 5.2 * big, 6.7 * big); x.fillStyle = '#fff'; oval(cx + ex + 1.6, 77.4 + ey, 1.9, 1.9);
      }
      x.fillStyle = C.ink; if (mood === 'worried') curve(84, 96, 98, 91); else curve(84, 96, 93, 98); x.stroke();
    }
    x.fillStyle = C.ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 24px Nunito, ui-rounded, system-ui, sans-serif'; x.fillText(time, 90, 120);
    tex.needsUpdate = true;
  };
  document.fonts?.load('900 24px Nunito').then(() => { last = ''; }, () => {});
  const setRing = f => {
    const n = Math.round(ring.geometry.userData.seg * clamp(f)); ring.geometry.setDrawRange(0, n * ring.geometry.userData.per);
    place(c2, Math.PI / 3 - SWEEP * n / ring.geometry.userData.seg, 0.125, RZ); ring.visible = c1.visible = c2.visible = n > 0;
  };
  return { root, inner: g, draw, setRing, belly: belly.material };
}

