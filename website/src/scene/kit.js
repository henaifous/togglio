// Colours, easing and the plastic everything is made of.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = { ink: '#1B1D17', lime: '#C6EA6A', mint: '#8FDDB8', lav: '#B9C7F2', sand: '#EBD7A6', sky: '#A9D8F0', pink: '#F0BBD6', coral: '#F5AE9B', cream: '#FBF8EC', stone: '#D6D3C7' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
export const back = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export const plastic = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, envMapIntensity: 0.55, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 5, r);

export const inkM = () => plastic(C.ink, { roughness: 0.3 });
