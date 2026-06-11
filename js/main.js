'use strict';

(function () {
  initMarquee();
  initStagesSlider();
  initMembersSlider();
  initScrollAnimations();
  initSmoothAnchors();
})();

function isMobile() {
  return window.matchMedia('(max-width: 767px)').matches;
}

function isTablet() {
  return window.matchMedia('(min-width: 768px) and (max-width: 1365px)').matches;
}

function isDesktop() {
  return window.matchMedia('(min-width: 1366px)').matches;
}

function isSliderView() {
  return !isDesktop();
}

function initMarquee() {
  const template = document.getElementById('marquee-template');
  if (!template) return;

  document.querySelectorAll('.marquee__track').forEach((track) => {
    const fragment = document.createDocumentFragment();

    for (let copy = 0; copy < 2; copy += 1) {
      fragment.appendChild(template.content.cloneNode(true));
    }

    track.appendChild(fragment);
  });
}

function initStagesSlider() {
  const list = document.querySelector('.stages__list');
  const prevBtn = document.querySelector('.stages__prev');
  const nextBtn = document.querySelector('.stages__next');
  const dots = Array.from(document.querySelectorAll('.stages__dot'));

  if (!list || !prevBtn || !nextBtn || dots.length === 0) return;

  let currentSlide = 0;
  const maxSlide = dots.length - 1;

  function update() {
    if (isDesktop()) {
      list.style.transform = 'translateX(0)';
      return;
    }

    list.style.transform = `translateX(-${currentSlide * 100}%)`;

    dots.forEach((dot, index) => {
      const active = index === currentSlide;
      dot.classList.toggle('stages__dot_active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  prevBtn.addEventListener('click', () => {
    if (isDesktop() || currentSlide === 0) return;
    currentSlide -= 1;
    update();
  });

  nextBtn.addEventListener('click', () => {
    if (isDesktop() || currentSlide === maxSlide) return;
    currentSlide += 1;
    update();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      if (isDesktop()) return;
      currentSlide = index;
      update();
    });
  });

  window.addEventListener('resize', () => {
    if (isDesktop()) {
      currentSlide = 0;
    }
    update();
  });

  update();
}

function initMembersSlider() {
  const slider = document.querySelector('.members__slider');
  const track = document.querySelector('.members__track');
  const prevBtn = document.querySelector('.members__prev');
  const nextBtn = document.querySelector('.members__next');
  const currentEl = document.querySelector('.members__curr');
  const maxEl = document.querySelector('.members__max');

  if (!slider || !track || !prevBtn || !nextBtn || !currentEl || !maxEl) return;

  const originalCards = Array.from(track.querySelectorAll('.members__card:not([data-clone])'));
  let currentIndex = 0;
  let autoTimer = null;
  let isJumping = false;

  function visibleCount() {
    return isDesktop() ? 3 : 1;
  }

  function stepSize() {
    return isDesktop() ? 3 : 1;
  }

  function cloneCard(card) {
    const clone = card.cloneNode(true);
    clone.setAttribute('data-clone', 'true');
    clone.setAttribute('aria-hidden', 'true');
    return clone;
  }

  function rebuildClones() {
    track.querySelectorAll('[data-clone]').forEach((node) => node.remove());

    const count = visibleCount();
    originalCards.slice(-count).map(cloneCard).reverse().forEach((card) => {
      track.insertBefore(card, track.firstChild);
    });
    originalCards.slice(0, count).map(cloneCard).forEach((card) => track.appendChild(card));

    currentIndex = count;
    setPosition(false);
  }

  function cardWidth() {
    return slider.offsetWidth / visibleCount();
  }

  function setPosition(animate) {
    track.style.transition = animate ? 'transform 0.4s ease' : 'none';
    track.style.transform = `translateX(-${currentIndex * cardWidth()}px)`;
    updateCounter();
  }

  function updateCounter() {
    const total = originalCards.length;
    const count = visibleCount();
    const offset = currentIndex - count;
    const normalized = ((offset % total) + total) % total;

    if (!isDesktop()) {
      currentEl.textContent = String(normalized + 1);
      maxEl.textContent = String(total);
      return;
    }

    const page = Math.floor(normalized / count) + 1;
    const pages = Math.ceil(total / count);
    currentEl.textContent = String(page);
    maxEl.textContent = String(pages);
  }

  function normalizePosition() {
    const count = visibleCount();
    const total = originalCards.length;
    const maxIndex = count + total;

    if (currentIndex >= maxIndex) {
      isJumping = true;
      currentIndex -= total;
      setPosition(false);
      isJumping = false;
    } else if (currentIndex < count) {
      isJumping = true;
      currentIndex += total;
      setPosition(false);
      isJumping = false;
    }
  }

  function next() {
    currentIndex += stepSize();
    setPosition(true);
  }

  function prev() {
    currentIndex -= stepSize();
    setPosition(true);
  }

  function resetAutoPlay() {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 4000);
  }

  track.addEventListener('transitionend', () => {
    if (!isJumping) {
      normalizePosition();
    }
  });

  prevBtn.addEventListener('click', () => {
    prev();
    resetAutoPlay();
  });

  nextBtn.addEventListener('click', () => {
    next();
    resetAutoPlay();
  });

  window.addEventListener('resize', rebuildClones);

  rebuildClones();
  resetAutoPlay();
}

function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-in');

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      const target = document.querySelector(id);

      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}
