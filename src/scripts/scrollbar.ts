// ─────────────────────────────────────────────────────────────
//  Scrollbar custom (#scrollbar)
//  - thumb berwarna sesuai divisi yang sedang dilihat
//  - penanda tiap section [data-scroll-label], klik untuk pindah
//  - label section aktif muncul di samping thumb saat scroll
//  - bisa di-drag; klik di rail = pindah ke posisi itu
//  - memudar saat diam, muncul lagi saat scroll / hover
// ─────────────────────────────────────────────────────────────
import type Lenis from 'lenis';
import { glideTo } from './navigation';

export function createScrollbar(lenis: Lenis) {
  const bar = document.getElementById('scrollbar');
  if (!bar) return { update() {}, layout() {} };

  const rail = bar.querySelector<HTMLElement>('[data-rail]')!;
  const thumb = bar.querySelector<HTMLElement>('[data-thumb]')!;
  const current = bar.querySelector<HTMLElement>('[data-current]')!;
  const markerWrap = bar.querySelector<HTMLElement>('[data-markers]')!;

  const sections = [...document.querySelectorAll<HTMLElement>('[data-scroll-label]')];
  let markers: { el: HTMLButtonElement; section: HTMLElement }[] = [];
  let thumbH = 40;
  let railH = 0;
  let idleTimer: number | undefined;
  let dragging = false;
  let lastLabel = '';

  // buat penanda sekali
  markers = sections.map((section) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'sb-marker';
    el.style.setProperty('--mc', section.dataset.themeColor || '#E1E1E1');
    el.setAttribute('aria-label', `Go to ${section.dataset.scrollLabel}`);
    el.innerHTML = `<span class="sb-marker-label">${section.dataset.scrollLabel}</span>`;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      glideTo(lenis, section);
    });
    markerWrap.appendChild(el);
    return { el, section };
  });

  function wake() {
    bar!.dataset.active = 'true';
    clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      if (!dragging) bar!.dataset.active = 'false';
    }, 1400);
  }

  function layout() {
    railH = rail.clientHeight;
    const docH = lenis.limit + window.innerHeight;
    thumbH = Math.max(36, (window.innerHeight / docH) * railH);
    thumb.style.height = `${thumbH}px`;
    for (const m of markers) {
      m.el.hidden = !m.section.getClientRects().length; // section tersembunyi (versi mobile/desktop)
      const top = m.section.getBoundingClientRect().top + lenis.scroll;
      const ratio = lenis.limit ? Math.min(1, top / lenis.limit) : 0;
      m.el.style.top = `${(ratio * (railH - thumbH) + thumbH / 2).toFixed(1)}px`;
    }
    update();
  }

  function activeSection() {
    const mid = window.innerHeight * 0.5;
    let found: HTMLElement | null = null;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) found = s;
    }
    return found;
  }

  function update() {
    const p = lenis.limit ? lenis.scroll / lenis.limit : 0;
    const y = p * (railH - thumbH);
    thumb.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    current.style.transform = `translate3d(0, ${(y + thumbH / 2).toFixed(1)}px, 0)`;

    const s = activeSection();
    const label = s?.dataset.scrollLabel ?? '';
    if (label !== lastLabel) {
      lastLabel = label;
      current.querySelector('[data-current-label]')!.textContent = label;
      current.querySelector('[data-current-index]')!.textContent = s ? String(sections.indexOf(s) + 1).padStart(2, '0') : '';
      bar!.style.setProperty('--sb-color', s?.dataset.themeColor || '#E1E1E1');
      markers.forEach((m) => m.el.toggleAttribute('data-current', m.section === s));
    }
  }

  // ── drag thumb ──
  let grabOffset = 0;
  thumb.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    bar.dataset.dragging = 'true';
    grabOffset = e.clientY - thumb.getBoundingClientRect().top;
    thumb.setPointerCapture(e.pointerId);
    wake();
  });
  thumb.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const railTop = rail.getBoundingClientRect().top;
    const ratio = (e.clientY - railTop - grabOffset) / (railH - thumbH);
    lenis.scrollTo(Math.min(1, Math.max(0, ratio)) * lenis.limit, { immediate: true, force: true });
  });
  const endDrag = () => {
    dragging = false;
    bar.dataset.dragging = 'false';
    wake();
  };
  thumb.addEventListener('pointerup', endDrag);
  thumb.addEventListener('pointercancel', endDrag);

  // ── klik di rail ──
  rail.addEventListener('click', (e) => {
    if (e.target === thumb) return;
    const railTop = rail.getBoundingClientRect().top;
    const ratio = (e.clientY - railTop - thumbH / 2) / (railH - thumbH);
    glideTo(lenis, Math.min(1, Math.max(0, ratio)) * lenis.limit);
  });

  bar.addEventListener('pointerenter', () => {
    bar.dataset.hover = 'true';
    wake();
  });
  bar.addEventListener('pointerleave', () => {
    bar.dataset.hover = 'false';
    wake();
  });

  return {
    update() {
      update();
      wake();
    },
    layout,
  };
}
