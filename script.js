/* ==========================================================================
   VERTEX ACHIEVERS — script.js
   Handles: loading screen, dark mode, nav/scrollspy, smooth scroll,
   back-to-top, Swiper sliders, scroll reveal, counters, form validation.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 1. LOADING SCREEN                                                   */
  /* ------------------------------------------------------------------ */
  const loadingScreen = document.getElementById('loading-screen');
  const hideLoader = () => {
    if (!loadingScreen) return;
    loadingScreen.classList.add('loaded');
    // remove from DOM flow after transition completes
    setTimeout(() => loadingScreen.setAttribute('aria-hidden', 'true'), 700);
  };
  // Hide once the page has fully loaded, with a minimum display time
  // so the animation doesn't just flash on fast connections.
  const loaderStart = Date.now();
  window.addEventListener('load', () => {
    const elapsed = Date.now() - loaderStart;
    const remaining = Math.max(900 - elapsed, 0);
    setTimeout(hideLoader, remaining);
  });
  // Fallback in case 'load' never fires for some reason
  setTimeout(hideLoader, 4000);

  /* ------------------------------------------------------------------ */
  /* 2. DARK MODE TOGGLE                                                 */
  /* ------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const darkToggle = document.getElementById('dark-toggle');
  const iconSun = document.getElementById('icon-sun');
  const iconMoon = document.getElementById('icon-moon');

  const applyTheme = (theme) => {
    if (theme === 'dark') {
      htmlEl.classList.add('dark');
      iconSun.classList.remove('hidden');
      iconMoon.classList.add('hidden');
    } else {
      htmlEl.classList.remove('dark');
      iconSun.classList.add('hidden');
      iconMoon.classList.remove('hidden');
    }
  };

  // Determine initial theme: saved preference > system preference > light
  const savedTheme = localStorage.getItem('vertex-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  darkToggle.addEventListener('click', () => {
    const isDark = htmlEl.classList.contains('dark');
    const newTheme = isDark ? 'light' : 'dark';
    applyTheme(newTheme);
    localStorage.setItem('vertex-theme', newTheme);
  });

  /* ------------------------------------------------------------------ */
  /* 3. STICKY NAVBAR — background on scroll                            */
  /* ------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const toggleNavbarBg = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  toggleNavbarBg();
  window.addEventListener('scroll', toggleNavbarBg, { passive: true });

  /* ------------------------------------------------------------------ */
  /* 4. MOBILE MENU                                                      */
  /* ------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconMenu = document.getElementById('icon-menu');
  const iconClose = document.getElementById('icon-close');

  const closeMobileMenu = () => {
    mobileMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    iconMenu.classList.remove('hidden');
    iconClose.classList.add('hidden');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    iconMenu.classList.toggle('hidden', isOpen);
    iconClose.classList.toggle('hidden', !isOpen);
  });

  // Close mobile menu when a link is clicked
  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  /* ------------------------------------------------------------------ */
  /* 5. SMOOTH SCROLL for in-page anchors (with sticky-header offset)   */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId.length < 2) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      const headerOffset = 84;
      const targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - headerOffset;
      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      history.pushState(null, '', targetId);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 6. SCROLLSPY — highlight active nav link based on section in view  */
  /* ------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-link');

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.nav === id);
    });
  };

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  sections.forEach((section) => spyObserver.observe(section));

  /* ------------------------------------------------------------------ */
  /* 7. BACK TO TOP BUTTON                                               */
  /* ------------------------------------------------------------------ */
  const backToTopBtn = document.getElementById('back-to-top');
  window.addEventListener(
    'scroll',
    () => {
      backToTopBtn.classList.toggle('visible', window.scrollY > 500);
    },
    { passive: true }
  );
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ------------------------------------------------------------------ */
  /* 8. SCROLL REVEAL ANIMATIONS (fade-in / section reveal)             */
  /* ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal-up');
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ------------------------------------------------------------------ */
  /* 9. ANIMATED COUNTERS (stats)                                        */
  /* ------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.counter');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 1600; // ms
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // ease-out-quad for a natural deceleration
      const eased = 1 - (1 - progress) * (1 - progress);
      el.textContent = Math.floor(eased * target).toLocaleString('en-IN');
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('en-IN');
      }
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((counter) => counterObserver.observe(counter));

  /* ------------------------------------------------------------------ */
  /* 10. SWIPER SLIDERS — Testimonials & Recent Events                  */
  /* ------------------------------------------------------------------ */
  if (typeof Swiper !== 'undefined') {
    // Testimonials slider
    new Swiper('.testimonials-swiper', {
      loop: true,
      autoplay: {
        delay: 4500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      speed: 700,
      spaceBetween: 24,
      slidesPerView: 1,
      grabCursor: true,
      pagination: {
        el: '.testimonials-swiper .swiper-pagination',
        clickable: true,
      },
      navigation: {
        prevEl: '.testimonial-nav-prev',
        nextEl: '.testimonial-nav-next',
      },
      breakpoints: {
        640: { slidesPerView: 1.15 },
        768: { slidesPerView: 2, spaceBetween: 28 },
        1024: { slidesPerView: 3, spaceBetween: 28 },
      },
    });

    // Recent events slider
    new Swiper('.events-swiper', {
      loop: true,
      autoplay: {
        delay: 3800,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      speed: 700,
      spaceBetween: 22,
      slidesPerView: 1.1,
      grabCursor: true,
      pagination: {
        el: '.events-swiper .swiper-pagination',
        clickable: true,
      },
      breakpoints: {
        560: { slidesPerView: 1.6 },
        768: { slidesPerView: 2.3, spaceBetween: 24 },
        1024: { slidesPerView: 3.3, spaceBetween: 24 },
      },
    });
  }

  /* ------------------------------------------------------------------ */
  /* 11. ENROLL BUTTONS — pre-fill course & jump to contact form         */
  /* ------------------------------------------------------------------ */
  const courseSelect = document.getElementById('course');
  document.querySelectorAll('.enroll-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const courseName = btn.dataset.course;
      if (courseSelect && courseName) {
        courseSelect.value = courseName;
        // clear any stale validation state on the field
        const group = courseSelect.closest('.form-group');
        if (group) group.classList.remove('has-error');
      }
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        const headerOffset = 84;
        const targetPosition = contactSection.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* 12. CONTACT FORM VALIDATION                                         */
  /* ------------------------------------------------------------------ */
  const form = document.getElementById('contact-form');
  const successAlert = document.getElementById('form-success');

  const validators = {
    name: (value) => {
      if (!value.trim()) return 'Please enter your full name.';
      if (value.trim().length < 3) return 'Name should be at least 3 characters.';
      return '';
    },
    email: (value) => {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value.trim()) return 'Please enter your email address.';
      if (!emailPattern.test(value.trim())) return 'Please enter a valid email address.';
      return '';
    },
    mobile: (value) => {
      const mobilePattern = /^[6-9]\d{9}$/; // Indian 10-digit mobile pattern
      const digitsOnly = value.trim().replace(/[\s-]/g, '');
      if (!digitsOnly) return 'Please enter your mobile number.';
      if (!mobilePattern.test(digitsOnly)) return 'Enter a valid 10-digit mobile number.';
      return '';
    },
    course: (value) => {
      if (!value) return 'Please select a course.';
      return '';
    },
    message: (value) => {
      if (!value.trim()) return 'Please tell us a little about your goals.';
      if (value.trim().length < 10) return 'Message should be at least 10 characters.';
      return '';
    },
  };

  const showFieldError = (fieldName, message) => {
    const field = form.elements[fieldName];
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    const group = field.closest('.form-group');
    if (errorEl) errorEl.textContent = message;
    if (group) group.classList.toggle('has-error', Boolean(message));
  };

  const validateField = (fieldName) => {
    const field = form.elements[fieldName];
    const message = validators[fieldName] ? validators[fieldName](field.value) : '';
    showFieldError(fieldName, message);
    return !message;
  };

  // Live validation as the user types / selects (after first blur)
  Object.keys(validators).forEach((fieldName) => {
    const field = form.elements[fieldName];
    if (!field) return;
    field.addEventListener('blur', () => validateField(fieldName));
    field.addEventListener('input', () => {
      const group = field.closest('.form-group');
      if (group && group.classList.contains('has-error')) {
        validateField(fieldName);
      }
    });
    field.addEventListener('change', () => {
      const group = field.closest('.form-group');
      if (group && group.classList.contains('has-error')) {
        validateField(fieldName);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    successAlert.classList.add('hidden');

    let isFormValid = true;
    Object.keys(validators).forEach((fieldName) => {
      const valid = validateField(fieldName);
      if (!valid) isFormValid = false;
    });

    if (!isFormValid) {
      // Focus the first invalid field for accessibility
      const firstError = form.querySelector('.form-group.has-error input, .form-group.has-error select, .form-group.has-error textarea');
      if (firstError) firstError.focus();
      return;
    }

    // Simulate successful submission (no backend wired up).
    successAlert.classList.remove('hidden');
    successAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.reset();
    // Clear any leftover error states after reset
    form.querySelectorAll('.form-group').forEach((group) => group.classList.remove('has-error'));
    form.querySelectorAll('.form-error').forEach((el) => (el.textContent = ''));

    // Auto-hide the success message after a while
    setTimeout(() => successAlert.classList.add('hidden'), 6000);
  });

  /* ------------------------------------------------------------------ */
  /* 13. FOOTER — dynamic year                                           */
  /* ------------------------------------------------------------------ */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
