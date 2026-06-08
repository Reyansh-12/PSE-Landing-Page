'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

(function initHeader() {
  const header  = document.querySelector('.site-header');
  const toggle  = document.querySelector('.nav-toggle');
  const nav     = document.getElementById('primary-nav');
  const hero    = document.querySelector('.hero');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('site-header--solid', window.scrollY > 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (!toggle || !nav) return;

  const setOpen = open => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });

  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
})();

(function initSchoolCards() {
  const track   = document.getElementById('schoolCardsTrack');
  const nav     = document.getElementById('schoolCardsNav');
  const dotsWrap = document.getElementById('scDots');
  if (!track || !nav || !dotsWrap) return;

  const cards  = Array.from(track.querySelectorAll('.school-card'));
  const dots   = Array.from(dotsWrap.querySelectorAll('.sc-dot'));
  const btnPrev = document.getElementById('scPrev');
  const btnNext = document.getElementById('scNext');
  let current  = 0;
  let mobile   = false;

  const isMobile = () => window.innerWidth <= 768;

  function goTo(idx) {
    if (!mobile) return;
    current = clamp(idx, 0, cards.length - 1);
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => {
      const on = i === current;
      d.classList.toggle('sc-dot--active', on);
      d.setAttribute('aria-selected', String(on));
    });
    if (btnPrev) btnPrev.disabled = current === 0;
    if (btnNext) btnNext.disabled = current === cards.length - 1;
  }

  function checkMode() {
    mobile = isMobile();
    if (!mobile) track.style.transform = '';
  }

  btnPrev && btnPrev.addEventListener('click', () => goTo(current - 1));
  btnNext && btnNext.addEventListener('click', () => goTo(current + 1));
  dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.index)));

  let tx = 0;
  const wrap = track.parentElement;
  wrap.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener('touchend', e => {
    if (!mobile) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
  }, { passive: true });

  wrap.addEventListener('keydown', e => {
    if (!mobile) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(current - 1); }
  });

  checkMode();
  window.addEventListener('resize', () => { checkMode(); goTo(clamp(current, 0, cards.length - 1)); });
})();

(function initWhySlider() {
  const track   = document.getElementById('whyTrack');
  const btnPrev = document.getElementById('whyPrev');
  const btnNext = document.getElementById('whyNext');
  if (!track) return;

  const cards    = Array.from(track.querySelectorAll('.why-card'));
  let current    = 0;
  let autoTimer  = null;

  function visibleCards() {
    const w = window.innerWidth;
    if (w >= 1200) return 4;
    if (w >= 1024) return 3;
    if (w >= 768)  return 2;
    return 1;
  }

  function cardStep() {
    const card = cards[0];
    if (!card) return 0;
    const gap = 20;
    return card.getBoundingClientRect().width + gap;
  }

  function maxIdx() {
    return Math.max(0, cards.length - visibleCards());
  }

  function goTo(idx) {
    current = clamp(idx, 0, maxIdx());
    track.style.transform = `translateX(-${current * cardStep()}px)`;
    if (btnPrev) btnPrev.disabled = current === 0;
    if (btnNext) btnNext.disabled = current >= maxIdx();
  }

  function startAuto() {
    if (reducedMotion) return;
    autoTimer = setInterval(() => goTo(current >= maxIdx() ? 0 : current + 1), 4000);
  }
  function stopAuto() { clearInterval(autoTimer); }

  const section = track.closest('.why-slider');
  section && section.addEventListener('mouseenter', stopAuto);
  section && section.addEventListener('mouseleave', () => startAuto());

  btnPrev && btnPrev.addEventListener('click', () => { goTo(current - 1); stopAuto(); startAuto(); });
  btnNext && btnNext.addEventListener('click', () => { goTo(current + 1); stopAuto(); startAuto(); });

  let tx = 0;
  section && section.addEventListener('touchstart', e => { tx = e.touches[0].clientX; stopAuto(); }, { passive: true });
  section && section.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
    startAuto();
  }, { passive: true });

  section && section.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(current - 1); }
  });

  window.addEventListener('resize', () => goTo(clamp(current, 0, maxIdx())));
  goTo(0);
  startAuto();
})();

(function initForm() {
  const form = document.querySelector('.enquire-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    form.querySelectorAll('[required]').forEach(field => {
      const errId = `${field.id}-err`;
      let err = document.getElementById(errId);
      if (!field.value.trim()) {
        valid = false;
        field.style.borderColor = '#e8534a';
        field.setAttribute('aria-invalid', 'true');
        if (!err) {
          err = document.createElement('span');
          err.id = errId;
          err.setAttribute('role', 'alert');
          err.style.cssText = 'color:#f0a080;font-size:.75rem;margin-top:4px;display:block';
          field.insertAdjacentElement('afterend', err);
        }
        err.textContent = 'This field is required.';
        field.setAttribute('aria-describedby', errId);
      } else {
        field.style.borderColor = '';
        field.setAttribute('aria-invalid', 'false');
        if (err) err.remove();
      }
    });

    if (valid) {
      const btn = form.querySelector('.enquire-form__submit');
      if (btn) {
        btn.textContent = '✓ Enquiry Submitted!';
        btn.style.background = '#2a8a5a';
        btn.disabled = true;
      }
    }
  });

  form.querySelectorAll('[required]').forEach(field => {
    field.addEventListener('input', () => {
      if (field.value.trim()) {
        field.style.borderColor = '';
        field.setAttribute('aria-invalid', 'false');
        const err = document.getElementById(`${field.id}-err`);
        if (err) err.remove();
      }
    });
  });
})();

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: offset, behavior: reducedMotion ? 'auto' : 'smooth' });
  });
});
