// ======================== SCROLL RESTORATION ========================
// Отключаем автоматическое восстановление позиции скролла браузером
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

// При загрузке страницы убираем хэш из адреса и скроллим в начало
window.addEventListener('load', () => {
  if (window.location.hash) {
    const cleanUrl = window.location.pathname + window.location.search;
    history.replaceState(null, document.title, cleanUrl);
  }

  window.scrollTo(0, 0);
});

// ======================== ОСНОВНОЙ СКРИПТ ========================
document.addEventListener('DOMContentLoaded', () => {
  // ======================== ПЛАВНЫЙ СКРОЛЛ ПО ЯКОРЯМ ========================
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const targetId = href.slice(1); 
      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault(); 
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  });

  // ======================== ФУНКЦИЯ СЛАЙДЕРА ========================
  const createSlider = (options) => {
    const track = document.getElementById(options.trackId);
    if (!track) return;

    const hostSection = track.closest('section');

    const prevBtn = options.prevBtnId
      ? document.getElementById(options.prevBtnId)
      : hostSection?.querySelector('.prev-button');

    const nextBtn = options.nextBtnId
      ? document.getElementById(options.nextBtnId)
      : hostSection?.querySelector('.next-button');

    const indicator = options.indicatorId
      ? document.getElementById(options.indicatorId)
      : hostSection?.querySelector('.progress-indicator');

    const bar = options.progressBarId
      ? document.getElementById(options.progressBarId)
      : hostSection?.querySelector('.progress-bar');

    const visibleCount = options.slidesToShow || 1;
    const step = options.slidesToScroll || 1;
    const duration = 500;

    const baseSlides = Array.from(track.children);
    const totalSlides = baseSlides.length;

    // Клонируем хвост в начало
    for (let i = 0; i < visibleCount; i += 1) {
      const tailIndex = totalSlides - visibleCount + i;
      const cloneTail = baseSlides[tailIndex].cloneNode(true);
      track.prepend(cloneTail);
    }

    // Клонируем начало в конец
    for (let i = 0; i < visibleCount; i += 1) {
      const cloneHead = baseSlides[i].cloneNode(true);
      track.appendChild(cloneHead);
    }

    let activeIndex = visibleCount;
    let locked = false;

    const getItemSize = () => {
      const firstChild = track.children[0];
      if (!firstChild) return 0;

      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.gap) || 0;

      return firstChild.offsetWidth + gap;
    };

    const updateUi = () => {
      let pageIndex = activeIndex - visibleCount;

      if (pageIndex < 0) pageIndex = totalSlides - 1;
      if (pageIndex >= totalSlides) pageIndex = 0;

      if (!indicator && !bar) return;

      if (visibleCount === 3 && totalSlides === 6) {
        const totalPages = Math.ceil(totalSlides / visibleCount); 
        const page = pageIndex < 3 ? 1 : 2;

        if (indicator) {
          const currentStr = page < 10 ? `0${page}` : String(page);
          const totalStr = totalPages < 10 ? `0${totalPages}` : String(totalPages);
          indicator.textContent = `${currentStr}/${totalStr}`;
        }

        if (bar) {
          const percentage =
            totalPages > 1 ? ((page - 1) / (totalPages - 1)) * 100 : 100;
          bar.style.width = `${percentage}%`;
        }

        return;
      }

      // Общая логика для остальных слайдеров
      const current = pageIndex + 1;
      const currentStr = current < 10 ? `0${current}` : String(current);
      const totalStr = totalSlides < 10 ? `0${totalSlides}` : String(totalSlides);

      if (indicator) {
        indicator.textContent = `${currentStr}/${totalStr}`;
      }

      if (bar) {
        const maxSteps = totalSlides - 1;
        const percent = maxSteps > 0 ? (pageIndex / maxSteps) * 100 : 100;
        bar.style.width = `${percent}%`;
      }
    };

    const applyOffset = () => {
      const width = getItemSize();
      const shift = -activeIndex * width;

      track.style.transition = 'none';
      track.style.transform = `translateX(${shift}px)`;

      updateUi();
    };

    const normalizeIndex = () => {
      const width = getItemSize();
      let teleport = false;

      if (activeIndex >= totalSlides + visibleCount) {
        activeIndex = visibleCount;
        teleport = true;
      } else if (activeIndex < visibleCount) {
        activeIndex = totalSlides + visibleCount - 1;
        teleport = true;
      }

      if (teleport) {
        track.style.transition = 'none';
        const shift = -activeIndex * width;
        track.style.transform = `translateX(${shift}px)`;
        updateUi();
      }
    };

    const animateToIndex = () => {
      if (locked) return;
      locked = true;

      const width = getItemSize();
      const shift = -activeIndex * width;

      track.style.transition = `transform ${duration}ms ease-in-out`;
      track.style.transform = `translateX(${shift}px)`;

      updateUi();

      setTimeout(() => {
        normalizeIndex();
        locked = false;
      }, duration);
    };

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (locked) return;
        activeIndex += step;
        animateToIndex();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (locked) return;
        activeIndex -= step;
        animateToIndex();
      });
    }

    applyOffset();

    window.addEventListener('resize', () => {
      setTimeout(applyOffset, 100);
    });
  };

  // ======================== ЗАПУСК СЛАЙДЕРОВ ========================
  createSlider({
    trackId: 'sliderTrack',
    indicatorId: 'progressIndicator',
    progressBarId: 'progressBar',
    slidesToShow: 3,
    slidesToScroll: 3,
  });

  createSlider({
    trackId: 'partnersTrack',
    prevBtnId: 'partnersPrev',
    nextBtnId: 'partnersNext',
    indicatorId: 'partnersIndicator',
    progressBarId: 'partnersProgressBar',
    slidesToShow: 1,
    slidesToScroll: 1,
  });

  // ======================== АНИМАЦИЯ ПОЯВЛЕНИЯ БЛОКОВ ========================
  const observableBlocks = document.querySelectorAll('section, footer');

  const ioOptions = {
    root: null,
    rootMargin: '0px 0px -15%',
    threshold: 0,
  };

  const io = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, ioOptions);

  observableBlocks.forEach((block, index) => {
    block.classList.add('fade-in-section');

    const delay = Math.min(index, 4) * 60;
    block.style.transitionDelay = `${delay}ms`;

    io.observe(block);
  });

  // ======================== КНОПКА "НАВЕРХ" ========================
  const scrollBtn = document.getElementById('scrollToTop');
  const aboutSection = document.getElementById('about');

  if (scrollBtn && aboutSection) {
    window.addEventListener('scroll', () => {
      const triggerPoint = aboutSection.offsetTop - 100;

      if (window.scrollY >= triggerPoint) {
        scrollBtn.classList.add('visible');
      } else {
        scrollBtn.classList.remove('visible');
      }
    });

    scrollBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    });
  }
});