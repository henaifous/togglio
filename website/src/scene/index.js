// The page as one 3D scene. Every section owns a group that scrolls with it; Togg hops from one to the next.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { C, back, box, clamp, ease, inkM, mesh, mix, plastic } from './kit.js';
import { glyph, padlock } from './props.js';
import { arcGeometry, label, screen, slab } from './shapes.js';
import { makeTogg } from './togg.js';

export function mount(canvas, sections, images, hooks = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.85;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60); camera.position.set(0, 0, 14);
  const VH = 2 * 14 * Math.tan(Math.PI / 12);
  const sun = new THREE.DirectionalLight('#fffaf0', 2.1); sun.position.set(-4, 7, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 }); sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#d8d8e8', 0.7));

  const togg = makeTogg(); scene.add(togg.root);
  const groups = sections.map(() => { const g = new THREE.Group(); scene.add(g); return g; });
  const [, gBlock, gFocus, gQuit, gHard, gBreak, gWeek, gDev, , gEnd] = groups;

  // Block: app tiles in orbit, locked one by one
  const kinds = [['dot', C.coral], ['play', C.cream], ['chat', C.mint], ['bars', C.sand], ['ring', C.pink], ['up', C.lime], ['square', C.sky]];
  const tiles = kinds.map(([k, color]) => {
    const g = new THREE.Group(), m = plastic(color); g.add(mesh(box(0.92, 0.92, 0.34, 0.16), m));
    const s = glyph(k); s.position.z = 0.17; s.scale.setScalar(1.15); g.add(s); const l = padlock(); l.position.z = 0.26; l.scale.setScalar(1.25); g.add(l);
    gBlock.add(g); return { g, m, s, l, from: new THREE.Color(color), to: new THREE.Color(C.ink) };
  });

  // Focus: the phone, with the real full-screen timer
  const device = (w, h, d, r, bezel, img, body = '#23241F') => { const g = new THREE.Group(); g.add(slab(w, h, d, r, plastic(body, { roughness: 0.28, metalness: 0.25 }))); const s = screen(w - bezel * 2, h - bezel * 2, Math.max(r - bezel, 0.02), img, '#A9DE93'); s.position.z = d / 2 + 0.004; g.add(s); return g; };
  const phone = device(2.52, 5.32, 0.28, 0.42, 0.09, images.phone); gFocus.add(phone);

  // Quit: a button you have to lean on
  const btn = new THREE.Group(); btn.rotation.x = 0.42; gQuit.add(btn);
  const base = mesh(new THREE.CylinderGeometry(2, 2.1, 0.55, 80), inkM(), 0, -1.5, 0); btn.add(base);
  const capPts = [[0, 0.62], [1.25, 0.62], [1.42, 0.57], [1.5, 0.44], [1.5, -0.2]].map(p => new THREE.Vector2(...p)).reverse();
  const cap = mesh(new THREE.LatheGeometry(capPts, 80), plastic(C.lime, { side: THREE.DoubleSide, roughness: 0.32 }), 0, -1.12, 0); btn.add(cap);
  const holdArc = mesh(arcGeometry(1.76, 0.085, Math.PI * 2, 160, 14), plastic(C.lime, { emissive: C.lime, emissiveIntensity: 0.25 }), 0, -1.2, 0); holdArc.rotation.x = -Math.PI / 2; btn.add(holdArc);

  // Hardcore: four steps as high as the way out is long
  const mins = [1.5, 3.5, 8.5, 15], stepH = mins.map(m => 0.35 + m * 0.2), stairs = stepH.map((h, i) => {
    const g = new THREE.Group(); g.add(mesh(box(1.16, h, 1.3, 0.09), plastic(i === 3 ? C.coral : ['#8E6A60', '#B07F72', '#D29585'][i]), 0, h / 2));
    const l = label(['1½', '3½', '8½', '15'][i], C.ink, 1.0, 0.5, 170); l.position.set(0, h - 0.34, 0.66); g.add(l); g.position.set((i - 1.5) * 1.2, -2.2, 0); gHard.add(g); return g;
  });

  // Break: ripples
  const ripples = [0, 1, 2, 3].map(() => { const o = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.022, 10, 120), new THREE.MeshBasicMaterial({ color: C.ink, transparent: true })); o.position.z = -0.8; gBreak.add(o); return o; });

  // Insights: a week of bars
  const week = [1, 0.69, 1, 0.6, 0.8, 0.4, 0.2], bars = week.map((v, i) => {
    const h = v * 3; const g = new THREE.Group(), b = mesh(box(0.62, 1, 0.62, 0.08), plastic(i === 2 ? C.lime : '#DDF27C'), 0, 0.5); g.add(b); g.position.set((i - 3) * 0.76, -2.0, 0); gWeek.add(g);
    const l = label('MTWTFSS'[i], C.ink, 0.6, 0.3, 190); l.position.set((i - 3) * 0.76, -2.3, 0.1); gWeek.add(l); return { g, b, h };
  });

  // Devices
  const mac = new THREE.Group(); { const s = device(4.5, 2.86, 0.12, 0.16, 0.08, images.mac, '#2C2D29'); s.position.set(0, 0.55, 0); s.rotation.x = -0.08; mac.add(s);
    const k = mesh(box(4.7, 0.13, 1.9, 0.05), plastic('#D9D8D2', { metalness: 0.35 }), 0, -0.98, 0.85); mac.add(k); } mac.position.set(0, 0.25, -0.9); gDev.add(mac);
  const pad = device(1.75, 2.3, 0.13, 0.15, 0.08, images.ipad); pad.position.set(-2.0, -0.95, 1.0); pad.rotation.set(-0.06, 0.34, 0); gDev.add(pad);
  const ph2 = device(0.98, 2.06, 0.13, 0.17, 0.04, images.phone); ph2.position.set(2.0, -1.0, 1.1); ph2.rotation.set(-0.06, -0.36, 0); gDev.add(ph2);
  const watch = new THREE.Group(); { const w = device(0.8, 0.94, 0.22, 0.25, 0.06, images.watch); watch.add(w); for (const s of [-1, 1]) { const b = mesh(box(0.56, 0.62, 0.09, 0.04), plastic(C.lime), 0, s * 0.68, -0.09); b.rotation.x = s * 0.3; watch.add(b); } watch.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 20).rotateZ(Math.PI / 2), inkM(), 0.43, 0.16, 0)); } watch.position.set(0.62, -1.35, 1.9); watch.rotation.set(-0.05, -0.15, 0); gDev.add(watch);

  // End: confetti in the app's label colours
  const bits = Array.from({ length: 46 }, (_, i) => { const r = n => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
    const o = mesh(i % 3 ? box(0.17, 0.17, 0.06, 0.025) : new THREE.TorusGeometry(0.09, 0.035, 10, 20), plastic([C.ink, C.lav, C.coral, C.cream, C.pink][i % 5])); o.castShadow = false; gEnd.add(o);
    return { o, x: (r(1) - 0.5) * 6.4, z: -1.6 + r(2) * 1.6, v: 0.35 + r(3) * 0.5, p: r(4), s: 1 + r(5) * 2 }; });

  // In a tall window each picture is sized and centred in the room its words leave: [height, middle] in scene units.
  const extents = [[4.9, 0.1], [6.2, 0.05], [5.4, 0], [4.3, -0.7], [5.0, 0.15], [5.2, 0.05], [6.0, 0.4], [5.5, 0.45], [4.8, 0.1], [5.6, 0.1]];
  const HEADER = 76; // px kept clear for the two pills at the top
  let W = 0, H = 0, wide = true, SX = 0, dirty = true, fits = [], mids = [];
  const measure = () => { const ww = VH * W / H;
    sections.forEach((el, i) => {
      if (wide) { fits[i] = Math.min(1, ww / 11.6); mids[i] = 0.1; return; }
      const pin = el.firstElementChild, words = pin.firstElementChild, room = Math.max(120, words.offsetTop - HEADER - 14), [tall, middle] = extents[i];
      fits[i] = Math.min(ww / (i === 7 ? 7 : 5.9), // the devices stand wider than the rest
        room / H * VH / tall); mids[i] = VH / 2 - (HEADER + room / 2) / H * VH - middle * fits[i];
    }); dirty = true; };
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    wide = innerWidth / innerHeight > 1.05; SX = wide ? VH * w / h * 0.235 : 0; measure(); };
  // side: which side of the page the picture stands on when there is room for two columns
  const side = [1, -1, 1, 1, -1, 1, -1, 1, -1, 1];
  const at = (i, x, y, s, ry = 0, o = {}) => ({ x: SX * side[i] + x * fits[i], y: mids[i] + y * fits[i], z: o.z || 0, s: s * fits[i], ry, rx: o.rx || 0, rz: o.rz || 0, sy: o.sy || 1 });

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }, hold = { v: 0 };
  const breath = t => { const c = (t % 8) / 8; return c < 0.5 ? ease(c * 2) : 1 - ease((c - 0.5) * 2); };
  const poses = [
    (q, t) => at(0, 0, 0.12 + Math.sin(t * 1.6) * 0.05, 1.42, -0.22, { rx: 0.04 }),
    (q, t) => at(1, 0, 0.1, 0.82, 0.25),
    (q, t) => at(2, wide ? -1.75 : -1.6, -1.75, 0.5, 0.35, { z: 1.0 }),
    () => { const y = (-0.5 - hold.v * 0.42); return at(3, 0, y + 0.92, 0.62, 0, { z: 0.35, sy: 1 - hold.v * 0.12 }); },
    q => { const f = clamp(q * 1.15) * 3, k = Math.min(2, Math.floor(f)), u = ease(clamp((f - k) * 1.5 - 0.2)); const y = mix(stepH[k], stepH[k + 1], ease(clamp(u * 2.2))) + Math.sin(u * Math.PI) * 0.45; return at(4, (k + ease(clamp(u * 1.7 - 0.7)) - 1.5) * 1.2, -2.2 + y + 0.62, 0.36, 0.1, { z: 0.2, rz: Math.sin(u * Math.PI) * -0.25 }); },
    (q, t) => at(5, 0, 0.05, 1.02 + breath(t) * 0.24, 0),
    (q, t) => at(6, -0.76, -2 + 3 + 0.66, 0.38, 0.12, { z: 0.1 }),
    () => at(7, -1.25, 2.72, 0.33, 0.1, { z: -0.6 }),
    (q, t) => at(8, 0, 0.1, 1.34, Math.PI + 0.35 + Math.sin(t * 0.8) * 0.06),
    (q, t) => { const h = Math.abs(Math.sin(t * 2.6)); return at(9, 0, -0.15 + h * 0.45, 1.3, Math.sin(t * 1.3) * 0.18, { sy: 0.94 + Math.min(h, 0.3) * 0.2 }); },
  ];
  const moods = ['awake', 'awake', 'awake', 'worried', 'worried', 'asleep', 'happy', 'happy', 'awake', 'happy'];
  const bellies = [C.lime, C.lime, C.lime, C.lime, C.lime, C.mint, C.lime, C.lime, C.lime, C.lime].map(c => new THREE.Color(c));

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let clock = 0, prev = performance.now(), lastTime = '', shownTop = 0;
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { prev = now; return; }
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now; resize(); if (!W) return;
    const quiet = still.matches; if (!quiet) clock += dt; const t = quiet ? 0 : clock;
    const top = scrollY, max = sections.at(-1).offsetTop; if (top !== shownTop) { shownTop = top; dirty = true; }
    const target = hooks.holding && hooks.holding(); const hv = clamp(target || 0); if (Math.abs(hv - hold.v) > 0.001) { hold.v = mix(hold.v, hv, quiet ? 1 : 0.35); dirty = true; }
    if (quiet && !dirty) return; dirty = false;
    if (top > max + H * 1.2) return; // past the session, down in the blog
    pointer.x = mix(pointer.x, quiet ? 0 : pointer.tx, 0.08); pointer.y = mix(pointer.y, quiet ? 0 : pointer.ty, 0.08);

    // Every group sits on its own page and travels with it, exactly as the text does.
    let cur = 0; const st = sections.map((el, i) => { const y0 = el.offsetTop - top, pin = Math.max(1, el.offsetHeight - el.firstElementChild.offsetHeight), off = y0 > 0 ? y0 : Math.min(0, y0 + pin); if (y0 <= 1) cur = i; return { q: clamp(-y0 / pin), off, enter: clamp(1 - y0 / H) }; });
    groups.forEach((g, i) => { g.visible = Math.abs(st[i].off) < H * 1.15; g.position.set(SX * side[i], mids[i] - st[i].off / H * VH, 0); g.scale.setScalar(fits[i]); });

    const nx = Math.min(cur + 1, sections.length - 1), T = nx === cur ? 0 : clamp(-st[cur].off / H), e = ease(T), a = poses[cur](st[cur].q, t), b = poses[nx](0, t), r = togg.root;
    const hop = quiet ? 0 : Math.sin(e * Math.PI);
    r.position.set(mix(a.x, b.x, e), mix(a.y, b.y, e) + hop * 0.35 - (nx === cur ? st[cur].off / H * VH : 0), mix(a.z, b.z, e) + hop * 1.2);
    const s = mix(a.s, b.s, e); r.scale.set(s, s * mix(a.sy, b.sy, e), s);
    const spin = quiet || nx === cur || nx === 8 || cur === 8 ? 0 : e * Math.PI * 2 * (cur % 2 ? -1 : 1);
    const face = Math.max(0, Math.cos(mix(a.ry, b.ry, e)));
    r.rotation.set(mix(a.rx, b.rx, e) - pointer.y * 0.2 * face, mix(a.ry, b.ry, e) + spin + pointer.x * 0.32, mix(a.rz, b.rz, e));
    const who = e > 0.5 ? nx : cur; togg.belly.color.lerpColors(bellies[cur], bellies[nx], e);
    const prog = clamp(top / Math.max(1, max)), left = Math.round((1 - prog) * 1500), time = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    togg.setRing(Math.max(1 - prog, ease(clamp(st[9].enter * 2 - 1)))); // empties with the session, full again once it is done
    togg.draw(hold.v > 0.02 && who === 3 ? 'worried' : who === 3 ? 'awake' : moods[who], time, pointer.x * 3, -pointer.y * 2.5, !quiet && t % 4.2 > 4.05);
    if (time !== lastTime) { lastTime = time; hooks.time && hooks.time(time, prog); }

    if (gBlock.visible) { const q = st[1].q, spinA = t * 0.28 + st[1].enter * 1.4;
      tiles.forEach((o, i) => { const l = ease(clamp(q * 1.5 * tiles.length / 1.2 - i * 1.15)), A = i / tiles.length * Math.PI * 2 + spinA, R = mix(2.42, 2.3, l);
        o.g.position.set(Math.cos(A) * R, Math.sin(A) * R * 1.02 + 0.05, Math.sin(A * 2) * 0.35 + 0.1); const w = quiet ? 0 : (1 - l); o.g.rotation.set(Math.sin(t * 1.3 + i) * 0.35 * w, Math.cos(t + i * 2) * 0.45 * w, Math.sin(t * 0.9 + i * 3) * 0.2 * w);
        o.m.color.lerpColors(o.from, o.to, l); o.s.visible = l < 0.5; const ls = back(l * 1.6 - 0.6); o.l.visible = l > 0.4; o.l.scale.setScalar(1.25 * Math.max(0.01, ls)); }); }
    if (gFocus.visible) { phone.rotation.set(-pointer.y * 0.12, mix(-0.75, -0.22, ease(st[2].enter)) + st[2].q * 0.3 + pointer.x * 0.18, mix(-0.14, 0.03, st[2].enter)); phone.position.set(wide ? 0.45 : 0.35, 0.05 + Math.sin(t) * 0.04, 0); }
    if (gQuit.visible) { cap.position.y = -1.12 - hold.v * 0.42; const g = holdArc.geometry, n = Math.round(g.userData.seg * hold.v); g.setDrawRange(0, n * g.userData.per); holdArc.visible = n > 0; btn.rotation.y = pointer.x * 0.2; gQuit.position.x += quiet ? 0 : Math.sin(t * 70) * 0.03 * hold.v; }
    if (gHard.visible) stairs.forEach((g, i) => { g.scale.y = Math.max(0.02, back(st[4].enter * 2 - 0.35 - i * 0.18)); });
    if (gBreak.visible) ripples.forEach((o, i) => { const f = quiet ? i / 4 : (t / 8 + i / 4) % 1; o.scale.setScalar(0.8 + f * 1.15); o.material.opacity = 0.45 * (1 - f) * Math.min(1, f * 6); });
    if (gWeek.visible) { bars.forEach((o, i) => { const f = Math.max(0.02, back(st[6].enter * 2 - 0.4 - i * 0.1)); o.b.scale.y = o.h * f; o.b.position.y = o.h * f / 2; }); gWeek.rotation.y = pointer.x * 0.12; }
    if (gDev.visible) { const f = (1 - ease(st[7].enter)); pad.position.x = -2.0 - f * 2; ph2.position.x = 2.0 + f * 2; watch.position.y = -1.35 - f * 2; gDev.rotation.y = pointer.x * 0.14 + (st[7].q - 0.5) * 0.18; }
    if (gEnd.visible) bits.forEach(o => { const f = (o.p + t * o.v * 0.22) % 1; o.o.position.set(o.x + Math.sin(t * o.s * 0.6 + o.p * 9) * 0.2, 3.6 - f * 7.4, o.z); o.o.rotation.set(t * o.s + o.p * 6, t * o.s * 0.7 + o.p * 4, o.p * 6); });
    renderer.render(scene, camera);
  }
  const move = ev => { pointer.tx = clamp(ev.clientX / innerWidth * 2 - 1, -1, 1); pointer.ty = clamp(1 - ev.clientY / innerHeight * 2, -1, 1); };
  addEventListener('pointermove', move, { passive: true });
  const wake = () => { dirty = true; }; still.addEventListener('change', wake); document.fonts?.ready.then(() => W && measure()); for (const k in images) images[k]?.addEventListener('load', wake);
  requestAnimationFrame(frame);
}
