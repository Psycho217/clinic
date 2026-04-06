/* ═════════════════════════════════════════════
   Renewal Health Clinic — Complete JS
   For all pages: index, about, services,
   doctors, booking, testimonials, contact
   ═════════════════════════════════════════════ */

'use strict';

/* ── Utility: debounce ── */
function debounce(fn, ms = 100) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

/* ════════════════════════
   1. NAVBAR
   ════════════════════════ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!navbar) return;

  // Scroll state
  const onScroll = debounce(() => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, 50);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger
  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = hamburgerBtn.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      hamburgerBtn.setAttribute('aria-expanded', isOpen);
      mobileMenu.setAttribute('aria-hidden', !isOpen);
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
        hamburgerBtn.classList.remove('open');
        mobileMenu.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', false);
        mobileMenu.setAttribute('aria-hidden', true);
      }
    });
  }
})();

/* ════════════════════════
   2. BACK TO TOP
   ════════════════════════ */
(function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', debounce(() => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, 50), { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ════════════════════════
   3. SCROLL REVEAL
   ════════════════════════ */
(function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  els.forEach((el) => observer.observe(el));
})();

/* ════════════════════════
   4. COUNTERS (hero + about)
   ════════════════════════ */
(function initCounters() {
  // Hero stat counters
  const heroStats = document.querySelectorAll('.stat-num');
  heroStats.forEach((el) => {
    const raw = el.textContent.replace(/[^0-9]/g, '');
    if (!raw) return;
    const target = parseInt(raw, 10);
    const suffix = el.textContent.replace(/[0-9]/g, '').replace('k', 'k+').replace('+', '+').trim() || '';
    el.textContent = '0' + (el.textContent.includes('%') ? '%' : el.textContent.includes('k') ? 'k+' : '+');

    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      let start = 0;
      const duration = 1600;
      const step = (ts) => {
        if (!start) start = ts;
        const pct = Math.min((ts - start) / duration, 1);
        const eased = 1 - Math.pow(1 - pct, 3);
        const val = Math.round(eased * target);
        el.textContent = val + suffix;
        if (pct < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
    obs.observe(el);
  });

  // About page stat counters
  const aboutCounters = document.querySelectorAll('.counter');
  aboutCounters.forEach((el) => {
    const target = parseInt(el.dataset.target, 10);
    if (!target) return;
    const suffix = el.nextElementSibling?.classList.contains('about-stat-suffix')
      ? el.nextElementSibling.textContent : '';

    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      let start = 0;
      const duration = 1800;
      const step = (ts) => {
        if (!start) start = ts;
        const pct = Math.min((ts - start) / duration, 1);
        const eased = 1 - Math.pow(1 - pct, 3);
        const val = Math.round(eased * target);
        el.textContent = val >= 1000 ? (val / 1000).toFixed(val < 10000 ? 1 : 0) + 'k' : val;
        if (pct < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
    obs.observe(el);
  });
})();

/* ════════════════════════
   5. ACTIVE NAV LINK
      (Scroll-spy for single page,
       URL-based for multi-page)
   ════════════════════════ */
(function initActiveNav() {
  const links = document.querySelectorAll('.nav-link, .mobile-link');
  if (!links.length) return;

  // Multi-page: match href to current pathname
  const path = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach((link) => {
    const href = (link.getAttribute('href') || '').split('#')[0];
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
})();

/* ════════════════════════
   6. SERVICES PAGE — Sticky Tab Highlight
   ════════════════════════ */
(function initServicesTabs() {
  const tabs = document.querySelectorAll('.filter-tab[href]');
  if (!tabs.length) return;

  const sections = Array.from(tabs)
    .map((t) => document.getElementById(t.dataset.target))
    .filter(Boolean);

  if (!sections.length) return;

  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
  const filterH = 56;

  const onScroll = debounce(() => {
    const scrollY = window.scrollY + navH + filterH + 80;
    let current = sections[0].id;
    sections.forEach((s) => {
      if (s.offsetTop <= scrollY) current = s.id;
    });
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.target === current));
  }, 50);

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ════════════════════════
   7. DOCTORS PAGE — Specialty Filter
   ════════════════════════ */
(function initDoctorFilter() {
  const filterBtns = document.querySelectorAll('.filter-tab[data-filter]');
  const doctorCards = document.querySelectorAll('.doctor-full-card');
  if (!filterBtns.length || !doctorCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      doctorCards.forEach((card) => {
        const specialty = card.dataset.specialty;
        const show = filter === 'all' || specialty === filter;
        card.style.display = show ? '' : 'none';
        if (show) {
          card.classList.remove('visible');
          requestAnimationFrame(() => card.classList.add('visible'));
        }
      });
    });
  });
})();

/* ════════════════════════
   8. REVIEWS PAGE — Filter Pills
   ════════════════════════ */
(function initReviewsFilter() {
  const pills = document.querySelectorAll('.filter-pill[data-review-filter]');
  const cards = document.querySelectorAll('.review-card[data-specialty]');
  if (!pills.length || !cards.length) return;

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.dataset.reviewFilter;
      cards.forEach((card) => {
        const show = filter === 'all' || card.dataset.specialty === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });
})();

/* ════════════════════════
   9. BOOKING PAGE — Multi-Step Form
   ════════════════════════ */
(function initBookingWizard() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const steps = document.querySelectorAll('.form-page');
  const stepIndicators = document.querySelectorAll('.form-step');
  const stepLines = document.querySelectorAll('.step-line');
  const successEl = document.getElementById('booking-success');
  const formWrap = document.getElementById('booking-form-wrap');

  let currentStep = 1;

  function showStep(n) {
    steps.forEach((s, i) => s.classList.toggle('active', i === n - 1));
    stepIndicators.forEach((s, i) => {
      s.classList.toggle('active', i === n - 1);
      s.classList.toggle('done', i < n - 1);
    });
    stepLines.forEach((line, i) => {
      line.classList.toggle('done', i < n - 1);
    });
    currentStep = n;
  }

  function validateStep1() {
    const name = document.getElementById('patient-name');
    const email = document.getElementById('patient-email');
    const phone = document.getElementById('patient-phone');
    const type = document.getElementById('patient-type');
    let valid = true;

    [name, email, phone, type].forEach((el) => {
      if (!el) return;
      const isEmpty = !el.value.trim();
      const isEmailInvalid = el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value);
      if (isEmpty || isEmailInvalid) {
        el.classList.add('error');
        valid = false;
      } else {
        el.classList.remove('error');
      }
    });
    return valid;
  }

  function validateStep2() {
    const service = document.getElementById('service-select');
    const date = document.getElementById('appt-date');
    const time = document.getElementById('appt-time');
    let valid = true;

    [service, date, time].forEach((el) => {
      if (!el) return;
      if (!el.value) {
        el.classList.add('error');
        valid = false;
      } else {
        el.classList.remove('error');
      }
    });
    return valid;
  }

  function populateReview() {
    const reviewGrid = document.getElementById('review-grid');
    if (!reviewGrid) return;

    const fields = [
      { label: 'Name', id: 'patient-name' },
      { label: 'Email', id: 'patient-email' },
      { label: 'Phone', id: 'patient-phone' },
      { label: 'Patient Type', id: 'patient-type' },
      { label: 'Service', id: 'service-select' },
      { label: 'Doctor', id: 'doctor-select' },
      { label: 'Date', id: 'appt-date' },
      { label: 'Time', id: 'appt-time' },
    ];

    reviewGrid.innerHTML = fields.map(({ label, id }) => {
      const el = document.getElementById(id);
      const val = el ? (el.options ? el.options[el.selectedIndex]?.text || el.value : el.value) : '—';
      return `<div class="review-item"><label>${label}</label><span>${val || '—'}</span></div>`;
    }).join('');
  }

  // Step navigation
  document.getElementById('next-step-1')?.addEventListener('click', () => {
    if (validateStep1()) showStep(2);
  });

  document.getElementById('back-step-2')?.addEventListener('click', () => showStep(1));

  document.getElementById('next-step-2')?.addEventListener('click', () => {
    if (validateStep2()) {
      populateReview();
      showStep(3);
    }
  });

  document.getElementById('back-step-3')?.addEventListener('click', () => showStep(2));

  // Telehealth toggle visual
  const visitOpts = document.querySelectorAll('.visit-opt');
  visitOpts.forEach((opt) => {
    opt.addEventListener('click', () => {
      visitOpts.forEach((o) => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const consent = document.getElementById('consent-check');
    if (!consent?.checked) {
      consent?.classList.add('error');
      return;
    }

    const btn = document.getElementById('submit-booking-btn');
    if (btn) {
      btn.textContent = 'Submitting…';
      btn.disabled = true;
    }

    setTimeout(() => {
      form.style.display = 'none';
      document.getElementById('form-steps').style.display = 'none';
      document.querySelector('.booking-form-header').style.display = 'none';
      if (successEl) successEl.hidden = false;
    }, 1200);
  });

  // Book another
  document.getElementById('book-another-btn')?.addEventListener('click', () => {
    form.reset();
    form.style.display = '';
    document.getElementById('form-steps').style.display = '';
    document.querySelector('.booking-form-header').style.display = '';
    if (successEl) successEl.hidden = true;
    const btn = document.getElementById('submit-booking-btn');
    if (btn) { btn.textContent = 'Confirm Appointment ✓'; btn.disabled = false; }
    showStep(1);
  });

  // Set min date to today
  const dateInputs = document.querySelectorAll('input[type="date"]');
  const today = new Date().toISOString().split('T')[0];
  dateInputs.forEach((d) => {
    if (d.id === 'appt-date') d.min = today;
  });

  showStep(1);
})();

/* ════════════════════════
   10. CONTACT PAGE — Form
   ════════════════════════ */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const formWrap = document.getElementById('contact-form-wrap');
  const successEl = document.getElementById('contact-success');
  const submitBtn = document.getElementById('contact-submit-btn');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('contact-name');
    const email = document.getElementById('contact-email');
    const subject = document.getElementById('contact-subject');
    const message = document.getElementById('contact-message');

    let valid = true;
    [name, email, subject, message].forEach((el) => {
      if (!el) return;
      if (!el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value))) {
        el.classList.add('error');
        valid = false;
      } else {
        el.classList.remove('error');
      }
    });

    if (!valid) return;

    if (submitBtn) { submitBtn.textContent = 'Sending…'; submitBtn.disabled = true; }

    setTimeout(() => {
      form.style.display = 'none';
      form.previousElementSibling?.style && (form.previousElementSibling.style.display = 'none');
      formWrap.querySelector('h2').style.display = 'none';
      formWrap.querySelector('p').style.display = 'none';
      if (successEl) successEl.hidden = false;
    }, 1000);
  });

  // Clear error on input
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.addEventListener('input', () => el.classList.remove('error'));
  });
})();

/* ════════════════════════
   11. HERO PARALLAX (subtle)
   ════════════════════════ */
(function initHeroParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const onScroll = () => {
    const scrollY = window.scrollY;
    heroBg.style.transform = `translateY(${scrollY * 0.3}px)`;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
})();
