// ─────────────────────────────────────────────────────────────
//  Semua efek "immersive" di satu tempat:
//  - Lenis smooth scroll
//  - Reveal on scroll        → [data-reveal], [data-split]
//  - Parallax                → [data-speed="0.2"]
//  - Horizontal showcase     → [data-hscroll] > [data-hscroll-track]
//  - Progress bar & nav      → #scroll-progress, #site-nav
//  - Custom cursor           → [data-cursor="Lihat"]
//  - Theme per divisi        → [data-theme-color]
// ─────────────────────────────────────────────────────────────
import Lenis from 'lenis';
import { bindAnchors } from './navigation';
import { createScrollbar } from './scrollbar';
import { initReveal } from './reveal';
import { createDock, createStories, initCarousels } from './mobile';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = window.matchMedia('(min-width: 768px)');

// ── Lenis ────────────────────────────────────────────────────
const lenis = new Lenis({
  duration: 1.25,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: !reduceMotion,
});
(window as any).lenis = lenis;

// klik anchor (#divisi) → glide / transisi tirai, bukan lompatan cepat
bindAnchors(lenis);
const scrollbar = createScrollbar(lenis);
const dock = createDock();
const stories = createStories(lenis);
initCarousels();

function raf(time: number) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// ── Reveal on scroll (lihat reveal.ts) ───────────────────────
initReveal();

// ── Parallax ─────────────────────────────────────────────────
const parallaxEls = [...document.querySelectorAll<HTMLElement>('[data-speed]')];

function updateParallax() {
  if (reduceMotion) return;
  const vh = window.innerHeight;
  for (const el of parallaxEls) {
    const speed = parseFloat(el.dataset.speed || '0');
    const rect = (el.parentElement ?? el).getBoundingClientRect();
    const center = rect.top + rect.height / 2 - vh / 2;
    el.style.transform = `translate3d(0, ${(-center * speed).toFixed(1)}px, 0)`;
  }
}

// ── Horizontal showcase (pinned) ─────────────────────────────
interface HSection {
  section: HTMLElement;
  sticky: HTMLElement;
  track: HTMLElement;
  distance: number;
}
let hSections: HSection[] = [];

function setupHScroll() {
  hSections = [];
  document.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((section) => {
    const sticky = section.querySelector<HTMLElement>('[data-hscroll-sticky]')!;
    const track = section.querySelector<HTMLElement>('[data-hscroll-track]')!;
    if (!desktop.matches || reduceMotion) {
      section.style.height = '';
      track.style.transform = '';
      return;
    }
    const distance = Math.max(0, track.scrollWidth - sticky.clientWidth);
    section.style.height = `${distance + window.innerHeight}px`;
    hSections.push({ section, sticky, track, distance });
  });
}

function updateHScroll() {
  for (const h of hSections) {
    const rect = h.section.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    h.track.style.transform = `translate3d(${(-p * h.distance).toFixed(1)}px, 0, 0)`;
    h.section.style.setProperty('--progress', p.toFixed(4));
  }
}

// ── Progress bar & nav ───────────────────────────────────────
const progressBar = document.getElementById('scroll-progress');
const nav = document.getElementById('site-nav');
let lastScroll = 0;

function updateChrome(scroll: number, limit: number) {
  if (progressBar) progressBar.style.transform = `scaleX(${limit ? scroll / limit : 0})`;
  if (nav) {
    const goingDown = scroll > lastScroll && scroll > 200;
    nav.dataset.hidden = goingDown ? 'true' : 'false';
    nav.dataset.solid = scroll > 40 ? 'true' : 'false';
  }
  lastScroll = scroll;
}

// ── Warna tema berganti per divisi ───────────────────────────
const themeSections = [...document.querySelectorAll<HTMLElement>('[data-theme-color]')];
const root = document.documentElement;
function updateTheme() {
  const mid = window.innerHeight * 0.5;
  let color = '#E1E1E1';
  for (const s of themeSections) {
    const r = s.getBoundingClientRect();
    if (r.top <= mid && r.bottom >= mid) color = s.dataset.themeColor!;
  }
  root.style.setProperty('--theme', color);
}

// ── Velocity skew (kartu sedikit miring saat scroll cepat) ───
const skewEls = [...document.querySelectorAll<HTMLElement>('[data-skew]')];
let skew = 0;
function updateSkew(velocity: number) {
  if (reduceMotion) return;
  skew += (Math.max(-6, Math.min(6, velocity * 0.12)) - skew) * 0.15;
  for (const el of skewEls) el.style.setProperty('--skew', `${skew.toFixed(2)}deg`);
}

// ── Kata menyala mengikuti scroll ────────────────────────────
const scrubBlocks = [...document.querySelectorAll<HTMLElement>('[data-scrub-words]')].map((el) => ({
  el,
  words: [...el.children] as HTMLElement[],
}));
function updateScrub() {
  const vh = window.innerHeight;
  for (const { el, words } of scrubBlocks) {
    const r = el.getBoundingClientRect();
    const p = reduceMotion ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => (w.style.opacity = i < lit ? '1' : '0.15'));
  }
}

// ── Loop utama ───────────────────────────────────────────────
lenis.on('scroll', (l: Lenis) => {
  updateScrub();
  updateParallax();
  updateHScroll();
  updateChrome(l.scroll, l.limit);
  updateTheme();
  updateSkew(l.velocity);
  scrollbar.update();
  dock.update();
  stories.update();
});

function refresh() {
  setupHScroll();
  lenis.resize();
  updateScrub();
  updateParallax();
  updateHScroll();
  updateTheme();
  scrollbar.layout();
  dock.update();
  stories.update();
}
window.addEventListener('glide:jumped', () => {
  updateParallax();
  updateHScroll();
  updateTheme();
  dock.update();
  stories.update();
});
window.addEventListener('resize', debounce(refresh, 150));
desktop.addEventListener('change', refresh);
window.addEventListener('load', refresh);
refresh();

// ── Custom cursor ────────────────────────────────────────────
const cursor = document.getElementById('cursor');
if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let x = -100, y = -100, cx = -100, cy = -100;
  window.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; });
  const label = cursor.querySelector('span')!;
  document.querySelectorAll<HTMLElement>('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      cursor.classList.add('is-hover');
      label.textContent = el.dataset.cursor || '';
    });
    el.addEventListener('pointerleave', () => {
      cursor.classList.remove('is-hover');
      label.textContent = '';
    });
  });
  const loop = () => {
    cx += (x - cx) * 0.2;
    cy += (y - cy) * 0.2;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
}

// ── Menu mobile ──────────────────────────────────────────────
const menuBtn = document.getElementById('menu-toggle');
const menu = document.getElementById('mobile-menu');
menuBtn?.addEventListener('click', () => {
  const open = menuBtn.getAttribute('aria-expanded') === 'true';
  menuBtn.setAttribute('aria-expanded', String(!open));
  menu?.toggleAttribute('data-open', !open);
  dock.setMenuOpen(!open);
  open ? lenis.start() : lenis.stop();
});
menu?.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    menuBtn?.setAttribute('aria-expanded', 'false');
    menu.removeAttribute('data-open');
    dock.setMenuOpen(false);
    lenis.start();
  }),
);

// Halaman sudah siap → jalankan animasi intro
requestAnimationFrame(() => document.documentElement.classList.add('is-loaded'));

function debounce<T extends (...a: any[]) => void>(fn: T, ms: number) {
  let t: number | undefined;
  return (...a: Parameters<T>) => {
    clearTimeout(t);
    t = window.setTimeout(() => fn(...a), ms);
  };
}
