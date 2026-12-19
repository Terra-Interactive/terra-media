// ─────────────────────────────────────────────────────────────
//  Reveal on scroll → [data-reveal], [data-split]
//  + bisa "diputar ulang" untuk section tujuan saat navigasi,
//    dan bisa ditahan selama tirai transisi menutupi layar.
// ─────────────────────────────────────────────────────────────
const SELECTOR = '[data-reveal], [data-split]';

let holding = false;
const queued = new Set<Element>();

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      if (holding) queued.add(e.target);
      else e.target.classList.add('is-in');
    }
  },
  { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
);

export function initReveal() {
  document.querySelectorAll(SELECTOR).forEach((el) => {
    // yang sudah kelihatan saat halaman dibuka langsung dianimasikan
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in');
    else io.observe(el);
  });
}

/** Tahan animasi reveal (dipakai saat tirai menutup layar). */
export function holdReveals() {
  holding = true;
}

/** Lepas animasi yang tertahan, semuanya main bersamaan (pakai --delay masing-masing). */
export function releaseReveals() {
  holding = false;
  queued.forEach((el) => el.classList.add('is-in'));
  queued.clear();
}

/**
 * Reset elemen reveal di rentang posisi dokumen [top, bottom] supaya animasinya
 * main lagi saat terlihat. Hanya elemen yang sedang TIDAK terlihat yang di-reset
 * (kecuali `force`), jadi tidak ada konten yang tiba-tiba hilang di depan mata.
 */
export function replayRevealsIn(top: number, bottom: number, scroll: number, force = false) {
  const vh = window.innerHeight;
  document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
    const r = el.getBoundingClientRect();
    const docTop = r.top + scroll;
    if (docTop + r.height < top || docTop > bottom) return;
    const visibleNow = r.bottom > 0 && r.top < vh;
    if (visibleNow && !force) return;
    resetInstantly(el);
    io.observe(el);
  });
}

// hapus .is-in tanpa transisi (supaya tidak terlihat "menghilang" pelan-pelan)
function resetInstantly(el: HTMLElement) {
  const targets = [el, ...el.querySelectorAll<HTMLElement>('.split-line > span')];
  targets.forEach((t) => (t.style.transition = 'none'));
  el.classList.remove('is-in');
  void el.offsetHeight; // paksa reflow
  targets.forEach((t) => (t.style.transition = ''));
}
