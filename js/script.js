(() => {
  'use strict';

  const desktopMQ = window.matchMedia('(min-width: 992px)');
  const isDesktop = () => desktopMQ.matches;

  /* ---------------------------------------------------------
     1. Inject the same enquiry form in side panel + mobile
  --------------------------------------------------------- */
  const tpl = document.getElementById('enquiryTpl');
  document.querySelectorAll('[data-enquiry-form]').forEach((host, i) => {
    host.innerHTML = tpl.innerHTML.replace(/__ID__/g, '-' + i);
  });

  /* ---------------------------------------------------------
     2. Phone field: digits only, max 10
        (Submit is handled by the CRM script in index.html)
  --------------------------------------------------------- */
  document.querySelectorAll('.enquiry-form').forEach((form) => {
    const phone = form.querySelector('input[name="phone"]');
    if (phone) {
      phone.addEventListener('input', () => {
        phone.value = phone.value.replace(/\D/g, '').slice(0, 10);
      });
    }
  });

  /* ---------------------------------------------------------
     2b. Floating WhatsApp + Call buttons
         - hide while desktop side form is open
         - hide while mobile form section is on screen
  --------------------------------------------------------- */
  const fab = document.querySelector('.floating-contact');
  const mobileForm = document.getElementById('enquiryMobile');
  let panelOpen = false;
  let mobileInView = false;

  const updateFab = () => {
    if (fab) fab.classList.toggle('fc-hidden', panelOpen || mobileInView);
  };

  if (fab && mobileForm && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      mobileInView = entries[0].isIntersecting && getComputedStyle(mobileForm).display !== 'none';
      updateFab();
    }, { threshold: 0.1 }).observe(mobileForm);
  }

  /* ---------------------------------------------------------
     3. Side enquiry panel (desktop)
        - hero me: auto open, button form ke saath
        - hero ke baad scroll: form close, sirf button
        - button click: form open, next scroll pe close
  --------------------------------------------------------- */
  const panel = document.getElementById('enquiryPanel');
  const box = document.getElementById('enquiryBox');
  const toggle = document.getElementById('enquiryToggle');
  const hero = document.getElementById('hero');
  const header = document.getElementById('siteHeader');

  const inHero = () => hero.getBoundingClientRect().bottom > header.offsetHeight + 100;

  const setOpen = (open) => {
    panel.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) box.removeAttribute('inert');
    else box.setAttribute('inert', '');

    panelOpen = open;   // floating buttons follow the panel
    updateFab();
  };

  let wasInHero = inHero();
  setOpen(false);

  // initial slide-in (thoda delay taaki animation dikhe)
  window.addEventListener('load', () => {
    setTimeout(() => { if (isDesktop() && inHero()) setOpen(true); }, 700);
  });

  toggle.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (isDesktop()) {
        const now = inHero();
        if (now && !wasInHero) setOpen(true);   // wapas hero me aaye
        else if (!now) setOpen(false);          // hero ke bahar scroll
        wasInHero = now;
      }
      ticking = false;
    });
  }, { passive: true });

  desktopMQ.addEventListener('change', () => {
    wasInHero = inHero();
    setOpen(isDesktop() && wasInHero);
  });

  /* ---------------------------------------------------------
     4. Any [data-enquiry] button
        desktop -> side form open | mobile -> scroll to form
  --------------------------------------------------------- */
  document.querySelectorAll('[data-enquiry]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (isDesktop()) {
        setOpen(true);
        setTimeout(() => {
          const first = box.querySelector('input');
          if (first) first.focus({ preventScroll: true });
        }, 450);
      } else {
        document.getElementById('enquiryMobile').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ---------------------------------------------------------
     5. Videos: autoplay muted for non-testi videos only,
        pause when off-screen
  --------------------------------------------------------- */
  const nonTestiVideos = document.querySelectorAll('video:not(.testi-video)');
  nonTestiVideos.forEach((v) => {
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    const p = v.play();
    if (p && p.catch) p.catch(() => { });
  });

  if ('IntersectionObserver' in window) {
    const vo = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const v = en.target;
        if (en.isIntersecting) {
          const p = v.play();
          if (p && p.catch) p.catch(() => { });
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.1 });
    nonTestiVideos.forEach((v) => vo.observe(v));
  }

  /* ---------------------------------------------------------
     6. Scroll reveal
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach((el) => ro.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------
     7. "Why parents choose SSI" Swiper
        infinite loop + autoplay + draggable + custom arrows/dots
  --------------------------------------------------------- */
  const whyEl = document.querySelector('.why-swiper');
  if (whyEl && window.Swiper) {
    new Swiper(whyEl, {
      loop: true,
      speed: 700,
      grabCursor: true,
      simulateTouch: true,
      allowTouchMove: true,
      slidesPerView: 1,
      slidesPerGroup: 1,
      spaceBetween: 16,
      autoplay: {
        delay: 3500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      navigation: {
        nextEl: document.querySelector('.why-next'),
        prevEl: document.querySelector('.why-prev')
      },
      pagination: {
        el: document.querySelector('.why-dots'),
        clickable: true
      },
      breakpoints: {
        640: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 20 },
        992: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 32 },
        1200: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 40 }
      }
    });
  }

  /* ---------------------------------------------------------
     8. Life at SSI – vertical marquee
  --------------------------------------------------------- */
  const tracks = document.querySelectorAll('.marquee-track');
  if (tracks.length) {
    tracks.forEach((track) => {
      [...track.children].forEach((item) => {
        const copy = item.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('img').forEach((img) => (img.alt = ''));
        track.appendChild(copy);
      });
    });

    const PX_PER_SEC = 38; // scroll speed (same on every column)
    const setSpeed = () => {
      tracks.forEach((track) => {
        const oneSet = track.scrollHeight / 2;
        track.style.setProperty('--dur', (oneSet / PX_PER_SEC).toFixed(2) + 's');
      });
    };
    setSpeed();
    document.querySelector('.life').classList.add('marquee-ready');

    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(setSpeed, 200);
    });
  }

  /* ---------------------------------------------------------
     9. Testimonials Swiper + video logic
  --------------------------------------------------------- */
  const testiEl = document.querySelector('.testi-swiper');
  if (testiEl && window.Swiper) {
    // loop needs enough slides to fill very wide screens: repeat the set up to 12
    const wrap = testiEl.querySelector('.swiper-wrapper');
    const originals = [...wrap.children];
    let n = originals.length;
    while (n < 12) {
      originals.forEach((s) => {
        const c = s.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('button').forEach((b) => (b.tabIndex = -1));
        wrap.appendChild(c);
        n++;
      });
    }

    const testiSwiper = new Swiper(testiEl, {
      loop: true,
      loopAdditionalSlides: 3,
      slidesPerView: 'auto',
      spaceBetween: 16,
      speed: 700,
      grabCursor: true,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      breakpoints: {
        768: { spaceBetween: 20 },
        1200: { spaceBetween: 24 }
      }
    });

    const isTestiVideo = (el) => el && el.classList && el.classList.contains('testi-video');
    const allVideos = () => [...testiEl.querySelectorAll('.testi-video')];
    const anyPlaying = () => allVideos().some((v) => !v.paused && !v.ended);

    allVideos().forEach((v) => {
      v.muted = false;     // sound on when played
      v.controls = false;  // never show native controls
      v.preload = 'none';  // only load when user asks
    });

    testiEl.addEventListener('click', (e) => {
      const card = e.target.closest('.testi-card');
      if (!card) return;

      const video = card.querySelector('.testi-video');

      // Toggle off: card is playing → pause it
      if (card.classList.contains('is-playing') && !video.paused) {
        video.pause();
        return;
      }

      // Must be a play-button click to start playing
      const btn = e.target.closest('.testi-play');
      if (!btn) return;

      // Pause any currently playing video first
      allVideos().forEach((v) => {
        if (v !== video && !v.paused) {
          v.pause();
          const otherCard = v.closest('.testi-card');
          if (otherCard) {
            otherCard.classList.remove('is-playing');
            otherCard.classList.remove('swiper-no-swiping');
          }
        }
      });

      video.muted = false;
      video.controls = false;
      const p = video.play();
      if (p && p.catch) p.catch(() => { });
    });

    testiEl.addEventListener('play', (e) => {
      const video = e.target;
      if (!isTestiVideo(video)) return;

      const card = video.closest('.testi-card');
      card.classList.add('is-playing');
      testiSwiper.allowTouchMove = false;
      testiSwiper.autoplay.stop();
      card.classList.add('swiper-no-swiping');
    }, true);

    testiEl.addEventListener('pause', (e) => {
      const video = e.target;
      if (!isTestiVideo(video) || video.ended) return;

      const card = video.closest('.testi-card');
      card.classList.remove('is-playing');
      card.classList.remove('swiper-no-swiping');

      if (!anyPlaying()) {
        testiSwiper.allowTouchMove = true;
        testiSwiper.autoplay.start();
      }
    }, true);

    testiEl.addEventListener('ended', (e) => {
      const video = e.target;
      if (!isTestiVideo(video)) return;

      const card = video.closest('.testi-card');
      card.classList.remove('is-playing');
      card.classList.remove('swiper-no-swiping');
      video.controls = false;
      video.load(); // resets to poster frame

      if (!anyPlaying()) {
        testiSwiper.allowTouchMove = true;
        testiSwiper.autoplay.start();
      }
    }, true);
  }
})();