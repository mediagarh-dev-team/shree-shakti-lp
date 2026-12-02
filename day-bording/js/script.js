function bindScrollProgress(el, { start = 0.85, span = 0.5 } = {}) {
  if (!el) return;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.style.setProperty('--p', 1);
    return;
  }

  let ticking = false;

  const update = () => {
    const vh = window.innerHeight;
    const top = el.getBoundingClientRect().top;
    const raw = Math.min(Math.max((vh * start - top) / (vh * span), 0), 1);
    const eased = raw * raw * (3 - 2 * raw); // smoothstep
    el.style.setProperty('--p', eased.toFixed(3));
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
document.addEventListener('DOMContentLoaded', () => {
  AOS.init({ duration: 800, easing: 'ease-out-cubic', once: true, offset: 60 });

  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const video = document.querySelector('.hero-media video');
  if (video) {
    const show = () => video.classList.add('loaded');
    video.addEventListener('loadeddata', show);
    if (video.readyState >= 2) show();
    video.play().catch(() => { });
  }

  const nav = document.getElementById('mainNav');
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    if (nav.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(nav).hide();
  }));

  const counters = document.querySelectorAll('[data-count]');
  const run = el => {
    const end = +el.dataset.count, start = performance.now(), dur = 1800;
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
  }), { threshold: .6 });
  counters.forEach(c => io.observe(c));
});
document.addEventListener('DOMContentLoaded', () => {
  if (window.AOS) {
    AOS.init({ duration: 700, once: true, offset: 60 });
  }

  document.querySelectorAll('.why-swiper').forEach((swiperEl) => {
    if (!window.Swiper) return;

    // Nearest container or section jisme .why-prev / .why-next buttons hain
    const sectionEl = swiperEl.closest('.why-section') || document;
    const prevBtn = sectionEl.querySelector('.why-prev');
    const nextBtn = sectionEl.querySelector('.why-next');

    new Swiper(swiperEl, {
      slidesPerView: 1.15,
      spaceBetween: 14,
      grabCursor: true,
      watchOverflow: false,
      navigation: {
        prevEl: prevBtn,
        nextEl: nextBtn,
        disabledClass: 'swiper-button-disabled',
      },
      breakpoints: {
        576: { slidesPerView: 1.8, spaceBetween: 24 },
        768: { slidesPerView: 2.2, spaceBetween: 24 },
        1200: { slidesPerView: 2.6, spaceBetween: 48 },
        1640: { slidesPerView: 3.1, spaceBetween: 48 },
      },
    });
  });
  const dayVideos = document.querySelectorAll('.day-panel__video');
  if (dayVideos.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) target.play().catch(() => { });
        else target.pause();
      });
    }, { threshold: 0.25 });

    dayVideos.forEach((v) => io.observe(v));
  }
  // Admission: cards slide out of the folder as the section scrolls into view
  const stage = document.querySelector('.adm-stage');
  if (stage) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.style.setProperty('--p', 1);
    } else {
      let ticking = false;

      const update = () => {
        const vh = window.innerHeight;
        const top = stage.getBoundingClientRect().top;
        // 0 when the stage is at 85% of the viewport height, 1 after scrolling half a screen more
        const raw = Math.min(Math.max((vh * 0.85 - top) / (vh * 0.5), 0), 1);
        const eased = raw * raw * (3 - 2 * raw);          // smoothstep
        stage.style.setProperty('--p', eased.toFixed(3));
        ticking = false;
      };

      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();
    }
  }
  const testi = document.querySelector('.testi-section');
  if (testi) {
    const video = testi.querySelector('#testiVideo');
    const wrap = testi.querySelector('#testiVideoWrap');
    const playBtn = testi.querySelector('#testiPlay');
    const quoteEl = testi.querySelector('#testiQuote');
    const nameEl = testi.querySelector('#testiName');
    const gradeEl = testi.querySelector('#testiGrade');
    const thumbs = testi.querySelectorAll('.testi-thumb');

    const showPlay = (playing) => {
      wrap.classList.toggle('is-playing', playing);
      video.controls = playing;       // native controls only while playing
    };

    playBtn.addEventListener('click', () => video.play().catch(() => { }));
    video.addEventListener('play', () => showPlay(true));
    video.addEventListener('pause', () => showPlay(false));
    video.addEventListener('ended', () => showPlay(false));

    // Preload the big right-side images so switching is instant
    thumbs.forEach((t) => {
      if (t.dataset.poster) new Image().src = t.dataset.poster;
    });

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        if (thumb.classList.contains('is-active')) return;

        thumbs.forEach((t) => {
          const on = t === thumb;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-pressed', on);
        });

        testi.classList.add('is-changing');          // fade image + text out

        setTimeout(() => {
          const { video: src, poster, name, grade, quote } = thumb.dataset;

          video.pause();
          if (poster) video.poster = poster;         // right-side image
          if (src) {
            video.src = src;
            video.load();
          }

          quoteEl.textContent = `\u201C${quote}\u201D`;
          nameEl.textContent = name;
          gradeEl.textContent = grade;

          testi.classList.remove('is-changing');     // fade image + text in
        }, 250);
      });
    });
  }
  bindScrollProgress(document.querySelector('.adm-stage'), { start: 0.85, span: 0.5 });

  // Vision: corner L-lines scale up
  bindScrollProgress(document.querySelector('.vision-wrap'), { start: 0.9, span: 0.7 });

});