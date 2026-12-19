// ─────────────────────────────────────────────────────────────
//  Efek khusus mobile:
//  - Dock navigasi bawah (#dock)
//  - Carousel swipe + titik indikator ([data-carousel])
// ─────────────────────────────────────────────────────────────

import type Lenis from 'lenis';
import { findSection } from './navigation';

// ── Dock ─────────────────────────────────────────────────────
export function createDock() {
  const dock = document.getElementById('dock');
  if (!dock) return { update() {}, setMenuOpen(_: boolean) {} };

  const items = [...dock.querySelectorAll<HTMLElement>('[data-dock-item]')];
  const footer = document.querySelector('footer');
  let menuOpen = false;
  let current: HTMLElement | null = null;

  function update() {
    const vh = window.innerHeight;
    const mid = vh * 0.5;

    // aktif = section yang menutupi tengah layar
    let active: HTMLElement | null = null;
    for (const el of items) {
      const section = findSection(el.dataset.dockItem!);
      if (!section || !section.getClientRects().length) continue;
      const r = section.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) active = el;
    }
    if (active !== current) {
      items.forEach((el) => el.toggleAttribute('data-active', el === active && el.dataset.dockItem !== 'contact'));
      current = active;
    }

    // tampil setelah melewati hero, sembunyi saat footer kelihatan / menu terbuka
    const pastHero = window.scrollY > vh * 0.6 || !document.getElementById('top');
    const atFooter = footer ? footer.getBoundingClientRect().top < vh - 40 : false;
    dock!.dataset.visible = String(pastHero && !atFooter && !menuOpen);
  }

  return {
    update,
    setMenuOpen(open: boolean) {
      menuOpen = open;
      update();
    },
  };
}

// ── Carousel (hanya aktif saat container benar-benar bisa di-scroll) ──
export function initCarousels() {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((track) => {
    const slides = [...track.children] as HTMLElement[];
    if (slides.length < 2) return;

    const host = track.dataset.carouselDots ? document.getElementById(track.dataset.carouselDots) : null;
    const dots = host ?? document.createElement('div');
    if (!host) dots.className = 'carousel-dots';
    dots.setAttribute('aria-hidden', 'true');
    slides.forEach((slide, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.tabIndex = -1;
      b.addEventListener('click', () => track.scrollTo({ left: slide.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: 'smooth' }));
      dots.appendChild(b);
      if (i === 0) b.dataset.active = '';
    });
    if (!host) track.after(dots);

    const sync = () => {
      const scrollable = track.scrollWidth > track.clientWidth + 4;
      dots.hidden = !scrollable;
      if (!scrollable) return;
      const left = track.scrollLeft;
      let best = 0;
      let bestDist = Infinity;
      slides.forEach((s, i) => {
        const dist = Math.abs(s.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft) - left);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      [...dots.children].forEach((d, i) => {
        d.toggleAttribute('data-active', i === best);
        d.toggleAttribute('data-past', i < best);
      });
    };
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });
}

// ── Stories (versi mobile section divisi, MobileStories.astro) ──
//  Layar ter-pin; posisi scroll di dalam #m-stories menentukan layar mana yang tampil.
//  Layar berikutnya naik menutupi layar sebelumnya (yang mengecil & menggelap).
//  Saat scroll berhenti di tengah-tengah, otomatis "snap" ke layar terdekat.
export function createStories(lenis: Lenis) {
  const root = document.getElementById('m-stories');
  const noop = { update() {} };
  if (!root) return noop;
  const layers = [...root.querySelectorAll<HTMLElement>('[data-story]')];
  const dims = layers.map((l) => l.querySelector<HTMLElement>('[data-story-dim]'));
  const step = root.querySelector<HTMLElement>('[data-story-step]')!;
  const last = layers.length - 1;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let active = -1;
  let lastScroll = lenis.scroll;
  let dir = 1;
  let touching = false;
  let snapTimer: number | undefined;

  const progress = () => {
    const h = step.offsetHeight || window.innerHeight;
    return { p: -root.getBoundingClientRect().top / h, h };
  };

  function render() {
    if (!root!.getClientRects().length) return; // desktop: tersembunyi
    const { p: raw } = progress();
    const p = Math.min(last, Math.max(0, raw));
    layers.forEach((layer, i) => {
      const d = i - p;
      if (d > 0) {
        // layar yang akan datang: naik dari bawah, sudut membulat
        const t = Math.min(1, d);
        layer.style.transform = `translate3d(0, ${(t * 100).toFixed(2)}%, 0)`;
        layer.style.borderRadius = `${(t * 28).toFixed(1)}px ${(t * 28).toFixed(1)}px 0 0`;
        if (dims[i]) dims[i]!.style.opacity = '0';
      } else {
        // layar yang tertimpa: mengecil sedikit & menggelap
        const t = Math.min(1, -d);
        layer.style.transform = `scale(${(1 - t * 0.08).toFixed(4)})`;
        layer.style.borderRadius = `${(t * 28).toFixed(1)}px`;
        if (dims[i]) dims[i]!.style.opacity = (t * 0.65).toFixed(3);
      }
      layer.style.visibility = d > 1.05 || d < -1.05 ? 'hidden' : '';
    });
    // isi layar mulai muncul begitu layarnya mulai naik; layar yang tertimpa tetap tampil
    const inView = raw > -0.6 && raw < last + 0.9;
    const now = inView ? Math.min(last, Math.floor(p + 0.9)) : -1;
    if (now !== active) {
      layers.forEach((l, i) => l.toggleAttribute('data-active', i <= now));
      active = now;
    }
  }

  function snap() {
    if (touching || reduceMotion || !root!.getClientRects().length) return;
    const { p, h } = progress();
    if (p <= 0 || p >= last) return; // di luar bagian ter-pin: scroll biasa
    const frac = p - Math.floor(p);
    if (frac < 0.01 || frac > 0.99) return;
    // condong ke arah gerakan terakhir supaya swipe pendek sudah cukup
    const target = dir > 0 ? (frac > 0.12 ? Math.ceil(p) : Math.floor(p)) : frac < 0.88 ? Math.floor(p) : Math.ceil(p);
    const top = root!.getBoundingClientRect().top + lenis.scroll + target * h;
    lenis.scrollTo(top, { duration: 0.7, easing: (t) => 1 - Math.pow(1 - t, 3) });
  }

  window.addEventListener('touchstart', () => {
    touching = true;
    clearTimeout(snapTimer);
  }, { passive: true });
  window.addEventListener('touchend', () => {
    touching = false;
    clearTimeout(snapTimer);
    snapTimer = window.setTimeout(snap, 160);
  }, { passive: true });

  render();
  return {
    update() {
      const s = lenis.scroll;
      if (s !== lastScroll) dir = s > lastScroll ? 1 : -1;
      lastScroll = s;
      render();
      clearTimeout(snapTimer);
      snapTimer = window.setTimeout(snap, 160);
    },
  };
}
