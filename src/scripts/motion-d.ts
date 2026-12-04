/**
 * Prototype D motion system (sprint 2026-12-03). One script for every page.
 *
 * Reveals start later and run slower than the old fade so they are seen: an element starts
 * when its top passes 78 % of the viewport, and runs 0.9 to 1.4 s.
 *
 *   data-m="rise|wipe|wipe-x|scale|draw"  one-shot entrance (default for [data-reveal])
 *   data-m-stagger                         children enter one after another ([data-reveal-group])
 *   h1/h2 in .section-heading and .page-hero, [data-m-split]   words rise from a mask
 *   [data-count]                           odometer: digits roll to the final text
 *   [data-parallax="0.2"]                  translateY with scroll inside its frame
 *   [data-scrub]                           sets --p 0..1 as it crosses the viewport
 *   [data-focus-list]                      the child nearest the reading line gets .is-focus
 *   [data-tilt]                            pointer tilt and a spotlight (--mx, --my)
 *   .btn                                   magnetic pull toward the pointer
 *
 * Reduced motion: everything is shown at once and no loop runs. No JS: nothing is hidden,
 * because every hidden state is scoped under html.md.
 */

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
root.classList.add('md');
if (reduce) root.classList.add('md-reduce');

/* ---------- Map the site's existing reveal markers onto the new language ---------- */
document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
  if (!el.dataset.m) el.dataset.m = 'rise';
});
document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((el) => {
  el.setAttribute('data-m-stagger', '');
});
// O&M offerings read like the commitments: the one you are reading leads (framework templates).
document
  .querySelectorAll<HTMLElement>('.om-offerings__list')
  .forEach((el) => el.setAttribute('data-focus-list', ''));
// Link rows (404 suggestions) arrive one after another.
document
  .querySelectorAll<HTMLElement>('.nf__links')
  .forEach((el) => el.setAttribute('data-m-stagger', ''));
// Photos in content wipe open as they arrive (framework templates).
document
  .querySelectorAll<HTMLElement>(
    'main figure.photo-frame, main figure.photo, main .market-project__thumb',
  )
  .forEach((fig) => {
    if (!fig.dataset.m && !fig.closest('[data-m], [data-m-stagger]')) fig.dataset.m = 'wipe';
  });

/* ---------- Split headings into words that rise from a mask ---------- */
const splitTargets = document.querySelectorAll<HTMLElement>(
  '[data-m-split], #hero-title, .section-heading h2, .page-hero__copy h1, .three-ps h2, .footprint__head h2, .cta-band h2, main section > .container > h2, main section > .container > div > h2, main .split h2',
);
splitTargets.forEach((el) => {
  if (el.dataset.split === 'done' || el.children.length) return;
  const words = (el.textContent ?? '').trim().split(/\s+/);
  el.setAttribute('aria-label', words.join(' '));
  el.innerHTML = words
    .map(
      (w, i) =>
        `<span class="w" aria-hidden="true"><span style="--wi:${i}">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></span>`,
    )
    .join(' ');
  el.dataset.split = 'done';
  el.dataset.m = el.dataset.m ?? 'split';
});

/* ---------- Stagger indices ---------- */
document.querySelectorAll<HTMLElement>('[data-m-stagger]').forEach((group) => {
  Array.from(group.children).forEach((child, i) => {
    (child as HTMLElement).style.setProperty('--i', String(i));
  });
});

/* ---------- Odometer ---------- */
function odometer(el: HTMLElement) {
  if (el.dataset.odo === 'done') return;
  const text = (el.textContent ?? '').trim();
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  // The figure's own words stay as text (read by screen readers, kept for copy checks); the
  // rolling digits are drawn by CSS pseudo-elements, so they add no text of their own.
  const roll = Array.from(text)
    .map((ch, i) =>
      /\d/.test(ch)
        ? `<span class="odo" style="--d:${Number(ch) + 10};--oi:${i}"><span class="odo-col"></span></span>`
        : `<span class="odo-ch" data-ch="${esc(ch)}"></span>`,
    )
    .join('');
  el.innerHTML = `<span class="odo-text">${esc(text)}</span><span class="odo-roll" aria-hidden="true">${roll}</span>`;
  el.dataset.odo = 'done';
}
const odoEls = document.querySelectorAll<HTMLElement>('[data-count], [data-odometer]');
if (!reduce) odoEls.forEach(odometer);

/* ---------- One-shot entrances ---------- */
const entrances = document.querySelectorAll<HTMLElement>(
  '[data-m], [data-m-stagger], [data-count], [data-odometer], [data-m-once]',
);
const show = (el: Element) => el.classList.add('m-in');
const pending = new Set<Element>(entrances);
// Two frames later, so the hidden state has painted and the entrance is seen.
const showSoon = (el: Element) =>
  requestAnimationFrame(() => requestAnimationFrame(() => show(el)));
if (reduce || !('IntersectionObserver' in window)) {
  entrances.forEach(show);
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          showSoon(e.target);
          io.unobserve(e.target);
          pending.delete(e.target);
        }
      });
    },
    { rootMargin: '0px 0px -22% 0px', threshold: 0 },
  );
  entrances.forEach((el) => io.observe(el));
  // At the foot of the page, anything still waiting below the trigger line is shown.
  window.addEventListener(
    'scroll',
    () => {
      if (!pending.size) return;
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
        pending.forEach((el) => {
          io.unobserve(el);
          showSoon(el);
        });
        pending.clear();
      }
    },
    { passive: true },
  );
}

/* ---------- Scroll loop: parallax, scrub, reading focus, header ---------- */
type Tracked = { el: HTMLElement; top: number; h: number };
const parallax: (Tracked & { f: number })[] = [];
const scrub: Tracked[] = [];
const focusLists: { el: HTMLElement; items: HTMLElement[] }[] = [];

document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
  parallax.push({ el, top: 0, h: 0, f: Number(el.dataset.parallax) || 0.15 });
});
document.querySelectorAll<HTMLElement>('[data-scrub]').forEach((el) => {
  scrub.push({ el, top: 0, h: 0 });
});
document.querySelectorAll<HTMLElement>('[data-focus-list]').forEach((el) => {
  focusLists.push({ el, items: Array.from(el.children) as HTMLElement[] });
});

const measure = () => {
  const y = window.scrollY;
  // Parallax measures its frame (the parent); scrub measures the element itself.
  for (const t of parallax) {
    const r = (t.el.parentElement ?? t.el).getBoundingClientRect();
    t.top = r.top + y;
    t.h = r.height;
  }
  for (const t of scrub) {
    const r = t.el.getBoundingClientRect();
    t.top = r.top + y;
    t.h = r.height;
  }
};

let ticking = false;
const frame = () => {
  ticking = false;
  const y = window.scrollY;
  const vh = window.innerHeight;
  root.classList.toggle('is-scrolled', y > 40);
  if (reduce) return;
  for (const p of parallax) {
    // 0 when the frame's top is at the top of the viewport.
    const d = Math.max(0, y - p.top);
    if (d < -vh || d > p.h + vh) continue;
    p.el.style.transform = `translate3d(0, ${(d * p.f).toFixed(1)}px, 0)`;
  }
  for (const s of scrub) {
    // Starts when the element's top reaches data-scrub-start of the viewport (default 85%)
    // and ends when its bottom reaches data-scrub-end (default 45%).
    const a = Number(s.el.dataset.scrubStart ?? 0.85);
    const b = Number(s.el.dataset.scrubEnd ?? 0.45);
    const start = s.top - vh * a;
    const end = s.top + s.h - vh * b;
    const p = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
    s.el.style.setProperty('--p', p.toFixed(4));
  }
  if (window.innerWidth >= 1024) {
    const line = vh * 0.45;
    for (const list of focusLists) {
      const r = list.el.getBoundingClientRect();
      const inView = r.top < vh * 0.7 && r.bottom > vh * 0.25;
      list.el.classList.toggle('is-reading', inView);
      let best: HTMLElement | null = null;
      let bestD = Infinity;
      for (const item of list.items) {
        const ir = item.getBoundingClientRect();
        const dd = Math.abs(ir.top + ir.height / 2 - line);
        if (dd < bestD) {
          bestD = dd;
          best = item;
        }
      }
      list.items.forEach((item) => item.classList.toggle('is-focus', inView && item === best));
    }
  }
};
const onScroll = () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(frame);
  }
};
measure();
frame();
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  measure();
  onScroll();
});
window.addEventListener('load', () => {
  measure();
  onScroll();
});

/* ---------- Pointer: tilt, spotlight, magnetic buttons ---------- */
if (finePointer && !reduce) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      el.style.setProperty('--rx', `${((0.5 - y) * 6).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((x - 0.5) * 8).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });

  document.querySelectorAll<HTMLElement>('.btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      btn.style.setProperty('--tx', `${Math.max(-4, Math.min(4, dx * 0.06)).toFixed(1)}px`);
      btn.style.setProperty('--ty', `${Math.max(-3, Math.min(3, dy * 0.12)).toFixed(1)}px`);
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.setProperty('--tx', '0px');
      btn.style.setProperty('--ty', '0px');
    });
  });
}

/* ---------- Cards get tilt and spotlight; project photos get a slow zoom ---------- */
document
  .querySelectorAll<HTMLElement>(
    '.card--lift, a.card, .project-card, .team-card, .post-card, .offering-card',
  )
  .forEach((el) => {
    if (el.closest('form')) return;
    el.setAttribute('data-tilt', '');
  });

/* ---------- Header: hides while reading down, returns on the way up ---------- */
const header = document.querySelector<HTMLElement>('[data-header]');
if (header && !reduce) {
  let lastY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const down = y > lastY + 4;
      const up = y < lastY - 4;
      const busy =
        header.contains(document.activeElement) || header.querySelector('[aria-expanded="true"]');
      if (down && y > 480 && !busy) header.classList.add('is-tucked');
      else if (up || y < 200) header.classList.remove('is-tucked');
      root.classList.toggle('header-tucked', header.classList.contains('is-tucked'));
      if (Math.abs(y - lastY) > 4) lastY = y;
    },
    { passive: true },
  );
}

/* ---------- Glow that follows the pointer (contact band) ---------- */
if (finePointer && !reduce) {
  document.querySelectorAll<HTMLElement>('[data-glow]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', `${Math.round(e.clientX - r.left)}px`);
      el.style.setProperty('--gy', `${Math.round(e.clientY - r.top)}px`);
    });
  });
}

/* The home page's three "gaps we have closed" links tilt like cards. */
document
  .querySelectorAll<HTMLElement>('.three-ps__projects a')
  .forEach((a) => a.setAttribute('data-tilt', ''));

/* ---------- Light in the white space follows the pointer and the scroll ---------- */
if (!reduce) {
  let tx = 75;
  let ty = 25;
  let cx = 75;
  let cy = 25;
  let raf = 0;
  const step = () => {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    root.style.setProperty('--ax', `${cx.toFixed(2)}%`);
    root.style.setProperty('--ay', `${cy.toFixed(2)}%`);
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.05 ? requestAnimationFrame(step) : 0;
  };
  if (finePointer) {
    window.addEventListener(
      'pointermove',
      (e) => {
        tx = (e.clientX / window.innerWidth) * 100;
        ty = (e.clientY / window.innerHeight) * 100;
        if (!raf) raf = requestAnimationFrame(step);
      },
      { passive: true },
    );
  }
  const setScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty('--sy', (max > 0 ? window.scrollY / max : 0).toFixed(3));
  };
  setScroll();
  window.addEventListener('scroll', () => requestAnimationFrame(setScroll), { passive: true });
}

/* ---------- The desktop hero fills the screen under the header ---------- */
const setHeaderOffset = () => {
  const head = document.querySelector<HTMLElement>('[data-header]');
  const ribbon = document.querySelector<HTMLElement>('.preview-ribbon');
  const h = (head?.offsetHeight ?? 76) + (ribbon && !ribbon.hidden ? ribbon.offsetHeight : 0);
  root.style.setProperty('--header-offset', `${h}px`);
};
setHeaderOffset();
window.addEventListener('resize', setHeaderOffset);
document.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('.preview-ribbon button'))
    requestAnimationFrame(setHeaderOffset);
});

/* ---------- Logo and header shimmer, once on page open ---------- */
{
  const logo = document.querySelector<HTMLImageElement>('.brand__logo');
  // Only on the home page, the first time in a visit or on a reload (Ross, round 5).
  const isHome =
    /^\/(d\/)?(index\.html)?$/.test(window.location.pathname) ||
    document.getElementById('hero-title') !== null;
  const nav = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined;
  let seen = false;
  try {
    seen = sessionStorage.getItem('axis-shimmer') === '1';
    sessionStorage.setItem('axis-shimmer', '1');
  } catch {
    /* storage blocked: treat as first visit */
  }
  const show = isHome && (!seen || nav?.type === 'reload');
  if (logo && !reduce && show) {
    const start = () => {
      document
        .querySelector<HTMLElement>('.brand')
        ?.style.setProperty('--logo-mask', `url("${logo.currentSrc || logo.src}")`);
      root.classList.add('md-shimmer');
      window.setTimeout(() => root.classList.remove('md-shimmer'), 4000);
    };
    if (logo.complete) start();
    else logo.addEventListener('load', start, { once: true });
  }
}

/* ---------- Hero fade stops just past the copy (round 5) ---------- */
{
  const copy = document.querySelector<HTMLElement>('.hero__copy');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (copy && hero) {
    const set = () => {
      const words = copy.querySelector<HTMLElement>('.partnership__words');
      const graph = copy.querySelector<HTMLElement>('.partnership__graph');
      const right = Math.max(
        ...[words, graph, copy.querySelector<HTMLElement>('.partnership__cta')]
          .filter(Boolean)
          .map((el) => (el as HTMLElement).getBoundingClientRect().right),
      );
      hero.style.setProperty(
        '--copy-end',
        `${Math.round(right - hero.getBoundingClientRect().left)}px`,
      );
    };
    set();
    window.addEventListener('resize', set);
    document.fonts?.ready.then(set);
  }
}

/* ---------- Cursor light (round 10): eased, follows the pointer in pixels ---------- */
if (!reduce && finePointer) {
  let tx = window.innerWidth * 0.7;
  let ty = window.innerHeight * 0.3;
  let x = tx;
  let y = ty;
  let raf = 0;
  const step = () => {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    root.style.setProperty('--cx', `${x.toFixed(1)}px`);
    root.style.setProperty('--cy', `${y.toFixed(1)}px`);
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
  };
  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      root.style.setProperty('--glow-on', '1');
      if (!raf) raf = requestAnimationFrame(step);
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => root.style.setProperty('--glow-on', '0'));
}

/* ---------- Inner page headers: the fade stops just past the copy (framework round 1) ---------- */
document.querySelectorAll<HTMLElement>('.page-hero').forEach((hero) => {
  const copy = hero.querySelector<HTMLElement>('.page-hero__copy');
  if (!copy) return;
  const set = () => {
    const h1 = copy.querySelector('h1');
    const lead = copy.querySelector('.lead');
    const right = Math.max(
      ...[h1, lead].filter(Boolean).map((el) => (el as HTMLElement).getBoundingClientRect().right),
    );
    hero.style.setProperty(
      '--copy-end',
      `${Math.round(right - hero.getBoundingClientRect().left)}px`,
    );
  };
  set();
  window.addEventListener('resize', set);
  document.fonts?.ready.then(set);
});

/* ---------- Templates (framework rounds 4-9) ---------- */
// Cards that lead somewhere tilt like the home cards.
document.querySelectorAll<HTMLElement>('main .card').forEach((card) => {
  if (card.closest('form') || card.hasAttribute('data-tilt')) return;
  if (card.querySelector('a[href]') || card.matches('a[href]')) card.setAttribute('data-tilt', '');
});
// Project figures roll like the other figures (numbers only; text figures stay still).
document
  .querySelectorAll<HTMLElement>('.figures__item:not(.figures__item--text) dd, .om-figures dd')
  .forEach((dd) => {
    if (/\d/.test(dd.textContent ?? '') && !reduce) {
      dd.setAttribute('data-odometer', '');
      odometer(dd);
      new IntersectionObserver(
        ([e], io) => {
          if (e.isIntersecting) {
            showSoon(dd);
            io.disconnect();
          }
        },
        { rootMargin: '0px 0px -15% 0px' },
      ).observe(dd);
    }
  });
