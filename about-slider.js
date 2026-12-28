document.addEventListener('DOMContentLoaded', () => {
  const slider = document.querySelector('[data-about-slider]');

  if (!slider) return;

  const track = slider.querySelector('.aboutSliderTrack');
  const slides = [...slider.querySelectorAll('.aboutSliderSlide')];
  const prevButton = slider.querySelector('[data-slider-prev]');
  const nextButton = slider.querySelector('[data-slider-next]');
  const status = slider.querySelector('.aboutSliderStatus');
  const dots = [...slider.querySelectorAll('[data-slider-dot]')];

  if (!track || slides.length === 0 || !prevButton || !nextButton || !status) return;

  let currentIndex = 0;
  let touchStartX = 0;

  const showSlide = index => {
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
    status.textContent = `${currentIndex + 1} / ${slides.length}`;

    slides.forEach((slide, slideIndex) => {
      slide.setAttribute('aria-hidden', slideIndex !== currentIndex);
    });

    dots.forEach((dot, dotIndex) => {
      if (dotIndex === currentIndex) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  };

  prevButton.addEventListener('click', () => showSlide(currentIndex - 1));
  nextButton.addEventListener('click', () => showSlide(currentIndex + 1));

  dots.forEach(dot => {
    dot.addEventListener('click', () => showSlide(Number(dot.dataset.sliderDot)));
  });

  slider.addEventListener(
    'touchstart',
    event => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  slider.addEventListener(
    'touchend',
    event => {
      const distance = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(distance) < 50) return;
      showSlide(currentIndex + (distance < 0 ? 1 : -1));
    },
    { passive: true }
  );

  slider.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showSlide(currentIndex - 1);
    if (event.key === 'ArrowRight') showSlide(currentIndex + 1);
  });

  showSlide(0);
});
