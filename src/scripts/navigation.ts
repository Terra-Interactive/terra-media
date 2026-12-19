// ─────────────────────────────────────────────────────────────
//  Navigasi ke section (klik menu / anchor / scrollbar).
//  - Jarak dekat  → glide pelan (easeInOutCubic)
//  - Jarak jauh   → transisi tirai: tutup layar, pindah, buka lagi
//  Scroll biasa (wheel/trackpad) tidak tersentuh di sini.
// ─────────────────────────────────────────────────────────────
import type Lenis from 'lenis';
import { holdReveals, releaseReveals, replayRevealsIn } from './reveal';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// lebih dari ini (× tinggi layar) dianggap jarak jauh → pakai tirai
const CURTAIN_THRESHOLD = 2.2;
// durasi animasi tirai (ms), samakan dengan CSS di Curtain.astro
const CURTAIN_MS = 700;

let busy = false;

// Cari section tujuan untuk #id. Di mobile section divisi desktop disembunyikan,
// jadi pakai versi mobile-nya ([data-alias="id"], lihat MobileStories.astro).
export function findSection(id: string): HTMLElement | null {
  const el = document.getElementById(id);
  if (el && el.getClientRects().length) return el;
  return document.querySelector<HTMLElement>(`[data-alias="${CSS.escape(id)}"]`) ?? el;
}

function targetTop(lenis: Lenis, target: HTMLElement | number) {
  if (typeof target === 'number') return clamp(target, 0, lenis.limit);
  return clamp(target.getBoundingClientRect().top + lenis.scroll, 0, lenis.limit);
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function glideTo(lenis: Lenis, target: HTMLElement | number, opts: { curtain?: boolean } = {}) {
  if (busy) return;
  const dest = targetTop(lenis, target);
  const distance = Math.abs(dest - lenis.scroll);
  const vh = window.innerHeight;

  if (reduceMotion) {
    lenis.scrollTo(dest, { immediate: true, force: true });
    return;
  }

  const useCurtain = opts.curtain !== false && distance > vh * CURTAIN_THRESHOLD;

  if (!useCurtain) {
    // glide: makin jauh makin lama, tapi tetap nyaman
    const duration = clamp(0.9 + distance / (vh * 2.2), 1.1, 2);
    // animasi teks di tujuan diputar ulang saat sampai
    replayRevealsIn(dest, dest + vh, lenis.scroll);
    lenis.scrollTo(dest, { duration, easing: easeInOutCubic, force: true });
    return;
  }

  // ── transisi tirai ──
  const curtain = document.getElementById('curtain');
  if (!curtain) {
    lenis.scrollTo(dest, { immediate: true, force: true });
    return;
  }
  busy = true;

  const el = typeof target === 'number' ? null : target;
  const label = el?.dataset.scrollLabel ?? '';
  const color = el?.dataset.themeColor ?? '#E1E1E1';
  const icon = el?.dataset.scrollIcon ?? '';
  curtain.style.setProperty('--curtain-color', color);
  curtain.querySelector<HTMLElement>('[data-curtain-label]')!.textContent = label;
  const img = curtain.querySelector<HTMLImageElement>('[data-curtain-icon]')!;
  img.hidden = !icon;
  if (icon) img.src = icon;

  lenis.stop();
  holdReveals();
  curtain.dataset.state = 'in'; // naik menutupi layar
  await wait(CURTAIN_MS + 250);

  lenis.start();
  lenis.scrollTo(dest, { immediate: true, force: true });
  window.dispatchEvent(new Event('glide:jumped'));
  // layar masih tertutup: siapkan ulang animasi teks di tujuan
  replayRevealsIn(dest, dest + vh, lenis.scroll, true);
  await wait(120);

  curtain.dataset.state = 'out'; // lanjut naik, membuka layar
  // animasi teks main saat tirai mulai terbuka
  setTimeout(releaseReveals, 180);
  await wait(CURTAIN_MS);

  curtain.dataset.state = 'idle'; // reset ke bawah tanpa animasi
  busy = false;
}

// Tangkap semua klik ke anchor di halaman ini (#id atau /#id saat di beranda)
export function bindAnchors(lenis: Lenis) {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    const url = new URL(href, location.href);
    if (!url.hash || url.pathname !== location.pathname) return;
    const el = findSection(decodeURIComponent(url.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    glideTo(lenis, el);
  });

  // datang dari halaman lain dengan /#divisi → langsung ke section yang benar
  if (location.hash) {
    const go = () => {
      const el = findSection(decodeURIComponent(location.hash.slice(1)));
      if (el) lenis.scrollTo(el, { immediate: true, force: true });
    };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  }
}
