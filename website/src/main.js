import '@fontsource/nunito/latin-900.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import './style.css';
import ipad from './screens/ipad.jpg';
import mac from './screens/mac.jpg';
import phone from './screens/phone.jpg';
import watch from './screens/watch.jpg';

const $ = selector => document.querySelector(selector);
const HOLD = 3000;

// The session bar: a clock, a ruler and a slider over it.
const session = $('.session'), clock = $('.session-clock'), left = $('.ruler-left'), slider = $('.session-slider');
const ticks = Array.from({ length: 51 }, (_, i) => `<i${i % 10 ? '' : ' class="long"'}></i>`).join('');
for (const ruler of document.querySelectorAll('.ruler')) ruler.innerHTML = ticks;
const range = () => document.documentElement.scrollHeight - innerHeight;
slider.value = 0;
slider.addEventListener('input', () => scrollTo(0, slider.value / 1000 * range()));

function showProgress() {
  const progress = Math.min(1, Math.max(0, scrollY / Math.max(1, range()))), seconds = Math.round((1 - progress) * 1500);
  const text = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  clock.textContent = text;
  left.style.clipPath = `inset(0 0 0 ${(progress * 100).toFixed(2)}%)`;
  if (document.activeElement !== slider) slider.value = Math.round(progress * 1000);
  slider.setAttribute('aria-valuetext', `${text} left`);
}
addEventListener('scroll', showProgress, { passive: true });
addEventListener('resize', showProgress);
session.hidden = false;
showProgress();

// The last step of leaving early: hold for three seconds.
const hold = $('.hold'), note = $('.hold-note');
let since = 0, timer;
const say = (label, text) => { hold.textContent = label; note.textContent = text; };
function press() {
  clearTimeout(timer);
  since = performance.now();
  say('Keep holding', 'Or let go and keep focusing.');
  timer = setTimeout(() => { since = 0; say('Hold for 3 seconds', 'That was only the last step.'); }, HOLD);
}
function release() {
  if (!since) return;
  since = 0;
  clearTimeout(timer);
  say('Hold for 3 seconds', 'You let go. Back to work.');
}
const isPress = event => event.key === ' ' || event.key === 'Enter';
hold.disabled = false;
hold.addEventListener('pointerdown', event => { if (!event.button) press(); });
for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) hold.addEventListener(type, release);
hold.addEventListener('keydown', event => { if (isPress(event)) { event.preventDefault(); if (!event.repeat) press(); } });
hold.addEventListener('keyup', event => { if (isPress(event)) release(); });
hold.addEventListener('contextmenu', event => event.preventDefault());

// The 3D scene loads after the words, and the page reads fine without it.
const picture = src => Object.assign(new Image(), { src });
import('./scene/index.js')
  .then(({ mount }) => mount($('.stage'), [...document.querySelectorAll('.section')],
    { phone: picture(phone), ipad: picture(ipad), watch: picture(watch), mac: picture(mac) },
    { holding: () => since ? (performance.now() - since) / HOLD : 0 }))
  .catch(error => { console.warn('The 3D scene could not start.', error); $('.stage').remove(); });
