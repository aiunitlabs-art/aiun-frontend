(() => {
  const header = document.getElementById('site-header');
  const menuBtn = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  const navLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  const setMenuOpen = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      setMenuOpen(!nav.classList.contains('open'));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (nav.classList.contains('open') && !nav.contains(event.target) && !menuBtn.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // Header elevation on scroll
  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // Active nav link highlight on scroll
  const trackedSections = ['p4', 'about', 'services', 'courses', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            if (link.classList.contains('navbutton')) return;
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  // Course category filter
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const courseCards = Array.from(document.querySelectorAll('.course-card'));

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter || 'all';

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      courseCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // Hero left-side 3-slide carousel
  const heroCopy = document.querySelector('.hero-copy');
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const sliderDots = Array.from(document.querySelectorAll('.slider-dot'));
  const sliderArrows = Array.from(document.querySelectorAll('.slider-arrow'));
  const sliderCountEl = document.querySelector('.slider-count b');
  const heroPillars = Array.from(document.querySelectorAll('.stats .stat'));
  const heroArtImgs = Array.from(document.querySelectorAll('.hero-art-img'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroSlides.length > 1) {
    let activeSlide = 0;
    let slideTimer = null;
    const SLIDE_INTERVAL = 5200;

    const goToSlide = (nextIndex) => {
      const target = (nextIndex + heroSlides.length) % heroSlides.length;
      if (target === activeSlide) return;

      const prevSlide = heroSlides[activeSlide];
      const currSlide = heroSlides[target];

      prevSlide.classList.remove('is-active');
      prevSlide.classList.add('is-exit');
      prevSlide.setAttribute('aria-hidden', 'true');
      prevSlide.querySelectorAll('a').forEach((link) => link.setAttribute('tabindex', '-1'));
      window.setTimeout(() => prevSlide.classList.remove('is-exit'), 540);

      currSlide.classList.remove('is-exit');
      currSlide.classList.add('is-active');
      currSlide.removeAttribute('aria-hidden');
      currSlide.querySelectorAll('a').forEach((link) => link.removeAttribute('tabindex'));

      sliderDots.forEach((dot, idx) => {
        const isCurr = idx === target;
        dot.classList.toggle('is-active', isCurr);
        dot.setAttribute('aria-selected', String(isCurr));
      });

      heroPillars.forEach((pillar, idx) => {
        pillar.classList.toggle('is-current', idx === target);
      });

      heroArtImgs.forEach((img, idx) => {
        const isCurr = idx === target;
        img.classList.toggle('is-active', isCurr);
        if (isCurr) {
          img.removeAttribute('aria-hidden');
        } else {
          img.setAttribute('aria-hidden', 'true');
        }
      });

      if (sliderCountEl) {
        sliderCountEl.textContent = String(target + 1).padStart(2, '0');
      }

      activeSlide = target;
    };

    const startAutoSlide = () => {
      if (prefersReduced || slideTimer !== null) return;
      slideTimer = window.setInterval(() => goToSlide(activeSlide + 1), SLIDE_INTERVAL);
    };

    const stopAutoSlide = () => {
      if (slideTimer === null) return;
      window.clearInterval(slideTimer);
      slideTimer = null;
    };

    const restartAutoSlide = () => {
      stopAutoSlide();
      startAutoSlide();
    };

    sliderDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.slide);
        if (!Number.isNaN(idx)) {
          goToSlide(idx);
          restartAutoSlide();
        }
      });
    });

    sliderArrows.forEach((arrow) => {
      arrow.addEventListener('click', () => {
        const dir = Number(arrow.dataset.dir) || 1;
        goToSlide(activeSlide + dir);
        restartAutoSlide();
      });
    });

    if (heroCopy) {
      heroCopy.addEventListener('mouseenter', stopAutoSlide);
      heroCopy.addEventListener('mouseleave', startAutoSlide);
      heroCopy.addEventListener('focusin', stopAutoSlide);
      heroCopy.addEventListener('focusout', startAutoSlide);

      // Touch swipe support
      let touchStartX = 0;
      heroCopy.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });

      heroCopy.addEventListener('touchend', (e) => {
        const delta = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 48) {
          goToSlide(activeSlide + (delta < 0 ? 1 : -1));
          restartAutoSlide();
        }
      }, { passive: true });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoSlide();
      else startAutoSlide();
    });

    startAutoSlide();
  }

  // Progressive scroll reveal
  const revealEls = Array.from(document.querySelectorAll('.reveal'));

  if (!prefersReduced && 'IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Custom circle-bubble cursor (desktop fine pointers only)
  const supportsBubbleCursor =
    !prefersReduced &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (supportsBubbleCursor) {
    const bubble = document.createElement('div');
    bubble.className = 'cursor-bubble';
    bubble.setAttribute('aria-hidden', 'true');

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');

    document.body.append(bubble, dot);
    document.documentElement.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let bubbleX = -100;
    let bubbleY = -100;
    let visible = false;
    let rafId = null;

    const interactiveSelector = 'a, button, [role="tab"], input, select, textarea, .service-card, .course-card, .pillar-card, .value-item';
    const darkSurfaceSelector = '.contact, .topline, .ribbon, .service-card.feature, .founder, .course-card.accent-royal-fill, .core, .navbutton, .btn-primary, .btn-lotus';

    const animateBubble = () => {
      bubbleX += (mouseX - bubbleX) * 0.16;
      bubbleY += (mouseY - bubbleY) * 0.16;
      bubble.style.left = `${bubbleX}px`;
      bubble.style.top = `${bubbleY}px`;

      if (Math.abs(mouseX - bubbleX) > 0.1 || Math.abs(mouseY - bubbleY) > 0.1) {
        rafId = requestAnimationFrame(animateBubble);
      } else {
        rafId = null;
      }
    };

    const ensureAnimating = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(animateBubble);
      }
    };

    const updateStates = (target) => {
      if (!(target instanceof Element)) return;
      const isHovering = Boolean(target.closest(interactiveSelector));
      const isOnDark = Boolean(target.closest(darkSurfaceSelector));
      bubble.classList.toggle('is-hovering', isHovering);
      dot.classList.toggle('is-hovering', isHovering);
      bubble.classList.toggle('is-on-dark', isOnDark);
      dot.classList.toggle('is-on-dark', isOnDark);
    };

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;

      if (!visible) {
        bubbleX = mouseX;
        bubbleY = mouseY;
        bubble.style.left = `${bubbleX}px`;
        bubble.style.top = `${bubbleY}px`;
        visible = true;
        bubble.classList.add('is-visible');
        dot.classList.add('is-visible');
      }

      updateStates(event.target);
      ensureAnimating();
    }, { passive: true });

    document.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse') return;
      bubble.classList.add('is-pressing');
      dot.classList.add('is-pressing');

      const ripple = document.createElement('div');
      ripple.className = 'cursor-ripple';
      if (event.target instanceof Element && event.target.closest(darkSurfaceSelector)) {
        ripple.classList.add('is-on-dark');
      }
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      ripple.setAttribute('aria-hidden', 'true');
      document.body.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });

    document.addEventListener('pointerup', () => {
      bubble.classList.remove('is-pressing');
      dot.classList.remove('is-pressing');
    });

    document.addEventListener('mouseleave', () => {
      visible = false;
      bubble.classList.remove('is-visible', 'is-pressing');
      dot.classList.remove('is-visible', 'is-pressing');
    });

    window.addEventListener('blur', () => {
      visible = false;
      bubble.classList.remove('is-visible', 'is-pressing');
      dot.classList.remove('is-visible', 'is-pressing');
    });
  }

  // Course enquiry modal & student details submission
  const modal = document.getElementById('course-modal');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalDoneBtn = document.getElementById('modal-done-btn');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const enquiryForm = document.getElementById('course-enquiry-form');
  const courseSelect = document.getElementById('stu-course');
  const nameInput = document.getElementById('stu-name');
  const formError = document.getElementById('form-error');
  const successCourse = document.getElementById('success-course');
  const successSummary = document.getElementById('success-summary');
  const resendMailto = document.getElementById('resend-mailto');
  const copyDetailsBtn = document.getElementById('copy-details-btn');
  const enquireTriggers = Array.from(document.querySelectorAll('.course-enquire-btn, .course-cta-btn'));

  if (modal && enquiryForm) {
    let lastTrigger = null;
    let latestSummary = '';

    const openModal = (courseName, triggerEl) => {
      lastTrigger = triggerEl || null;
      if (courseName && courseSelect) {
        courseSelect.value = courseName;
      }
      if (modalFormView) modalFormView.hidden = false;
      if (modalSuccessView) modalSuccessView.hidden = true;
      if (formError) {
        formError.hidden = true;
        formError.textContent = '';
      }
      modal.hidden = false;
      document.body.classList.add('modal-open');
      if (nameInput) {
        window.setTimeout(() => nameInput.focus(), 40);
      }
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    enquireTriggers.forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn.dataset.course || '', btn));
    });

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalDoneBtn) modalDoneBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });


enquiryForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = (enquiryForm.elements.name.value || '').trim();
  const phone = (enquiryForm.elements.phone.value || '').trim();
  const email = (enquiryForm.elements.email.value || '').trim();
  const course = (enquiryForm.elements.course.value || '').trim();
  const language = (enquiryForm.elements.language.value || '').trim();
  const level = (enquiryForm.elements.level.value || '').trim();
  const note = (enquiryForm.elements.note.value || '').trim();

  if (!name || !phone) {
    formError.textContent = 'Please enter your full name and phone number.';
    formError.hidden = false;
    (!name ? enquiryForm.elements.name : enquiryForm.elements.phone).focus();
    return;
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    formError.textContent = 'Please enter a valid email address.';
    formError.hidden = false;
    enquiryForm.elements.email.focus();
    return;
  }

  formError.hidden = true;

  const latestSummaryLines = [
    'New Student Course Enquiry — AIUN IT LABS LLP',
    `Course: ${course}`,
    `Student Name: ${name}`,
    `Phone Number: ${phone}`,
    `Email: ${email}`,
    `Preferred Language: ${language}`,
    `Experience Level: ${level}`,
    `Message / Timing: ${note || 'None'}`
  ];

  latestSummary = latestSummaryLines.join('\n');

  const payload = {
    name,
    email,
    phone,
    enquiryType: `Course Enquiry - ${course}`,
    message: [
      `Course: ${course}`,
      `Preferred Language: ${language}`,
      `Experience Level: ${level}`,
      `Message / Timing: ${note || 'None'}`
    ].join('\n')
  };

  const submitButton = enquiryForm.querySelector('button[type="submit"]');
  const originalButtonText = submitButton ? submitButton.textContent : '';

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
  }

  try {
    const response = await fetch(
      'https://aiun-backend.onrender.com/api/enquiries',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Unable to submit your enquiry. Please try again.');
    }

    if (successCourse) successCourse.textContent = course;
    if (successSummary) successSummary.textContent = latestSummary;

    if (resendMailto) {
      const subject = encodeURIComponent(`Course Enquiry: ${course} - ${name}`);
      const body = encodeURIComponent(latestSummary);
      resendMailto.href = `mailto:services@aiunitlabs.com?subject=${subject}&body=${body}`;
    }

    if (copyDetailsBtn) copyDetailsBtn.textContent = 'Copy Details';

    if (modalFormView) modalFormView.hidden = true;
    if (modalSuccessView) modalSuccessView.hidden = false;

    enquiryForm.reset();

  } catch (error) {
    formError.textContent = error.message ||
      'Unable to submit your enquiry. Please try again.';
    formError.hidden = false;

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  }
});


    if (copyDetailsBtn) {
      copyDetailsBtn.addEventListener('click', () => {
        if (!latestSummary) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(latestSummary).then(() => {
            copyDetailsBtn.textContent = 'Copied!';
          }).catch(() => {
            copyDetailsBtn.textContent = 'Select & Copy Above';
          });
        } else {
          copyDetailsBtn.textContent = 'Select & Copy Above';
        }
      });
    }
  }


  // Internship application form: submits directly to the AIUN backend.
  const internshipForm = document.getElementById('internship-application-form');
  if (internshipForm) {
    const internshipError = document.getElementById('internship-form-error');
    const internshipStatus = document.getElementById('internship-form-status');
    const internshipSubmit = internshipForm.querySelector('button[type="submit"]');
    const API_BASE_URL = 'https://aiun-backend.onrender.com';

    internshipForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = new FormData(internshipForm);
      const required = ['name', 'phone', 'email', 'college', 'qualification', 'area'];
      const missing = required.find((field) => !String(data.get(field) || '').trim());

      if (missing) {
        internshipError.textContent = 'Please complete all required fields before submitting.';
        internshipError.hidden = false;
        if (internshipStatus) internshipStatus.hidden = true;
        internshipForm.elements[missing].focus();
        return;
      }

      const email = String(data.get('email')).trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        internshipError.textContent = 'Please enter a valid email address.';
        internshipError.hidden = false;
        if (internshipStatus) internshipStatus.hidden = true;
        internshipForm.elements.email.focus();
        return;
      }

      const payload = {
        fullName: String(data.get('name') || '').trim(),
        phone: String(data.get('phone') || '').trim(),
        email,
        college: String(data.get('college') || '').trim(),
        qualification: String(data.get('qualification') || '').trim(),
        year: String(data.get('year') || '').trim(),
        area: String(data.get('area') || '').trim(),
        duration: String(data.get('duration') || '').trim(),
        message: String(data.get('message') || '').trim()
      };

      internshipError.hidden = true;
      if (internshipStatus) internshipStatus.hidden = true;
      internshipSubmit.disabled = true;
      internshipSubmit.dataset.originalText = internshipSubmit.textContent;
      internshipSubmit.textContent = 'Submitting application…';

      try {
        const response = await fetch(`${API_BASE_URL}/api/applications`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to submit your application. Please try again.');
        }

        internshipForm.reset();
        if (internshipStatus) {
          internshipStatus.textContent = 'Application submitted successfully! Your application reference is ' +
            result.applicationId + '. Our team will contact you after reviewing your details.';
          internshipStatus.hidden = false;
        }
        internshipStatus?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (error) {
        internshipError.textContent = error.message ||
          'We could not submit your application. Please check your internet connection and try again.';
        internshipError.hidden = false;
      } finally {
        internshipSubmit.disabled = false;
        internshipSubmit.textContent = 'Submit Internship Application ↗';
      }
    });
  }

})();
