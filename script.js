'use strict';

const supportedLanguages = ['ru', 'kk', 'be', 'ky', 'uz', 'tg'];
let carouselTimer;

function googleTranslateElementInit() {
  new google.translate.TranslateElement(
    {
      pageLanguage: 'ru',
      includedLanguages: supportedLanguages.join(','),
      autoDisplay: false,
    },
    'google_translate_element',
  );
}

function setLanguage(languageCode) {
  if (!supportedLanguages.includes(languageCode)) return;

  let attempts = 0;
  const timer = window.setInterval(() => {
    const selector = document.querySelector('.goog-te-combo');

    if (selector) {
      selector.value = languageCode;
      selector.dispatchEvent(new Event('change'));
      window.clearInterval(timer);
    }

    attempts += 1;
    if (attempts > 20) window.clearInterval(timer);
  }, 500);
}

function changeLanguage(languageCode) {
  if (!supportedLanguages.includes(languageCode)) languageCode = 'ru';

  document.documentElement.lang = languageCode;
  try {
    localStorage.setItem('swissAquaLanguage', languageCode);
  } catch (error) {
    // The page still works when the browser blocks local storage.
  }

  updateLanguageSlides(languageCode);
  setLanguage(languageCode);
}

function updateLanguageSlides(languageCode) {
  const slider = document.querySelector('.hero-slider');
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll('.slide'));
  const dotsBox = slider.querySelector('.slider-dots');
  if (!dotsBox) return;

  const currentSlideLabel = slider.querySelector('.current-slide');
  const totalSlidesLabel = slider.querySelector('.slider-count-total');

  slides.forEach((slide) => {
    slide.hidden = slide.dataset.lang !== languageCode;
    slide.classList.remove('is-active');
  });

  let visibleSlides = slides.filter((slide) => slide.dataset.lang === languageCode);
  if (visibleSlides.length === 0) {
    slides.forEach((slide) => {
      slide.hidden = slide.dataset.lang !== 'ru';
    });
    visibleSlides = slides.filter((slide) => slide.dataset.lang === 'ru');
  }

  dotsBox.innerHTML = '';
  visibleSlides.forEach((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Слайд ${index + 1}`);
    dot.addEventListener('click', () => {
      showSlide(index);
      restartCarousel();
    });
    dotsBox.appendChild(dot);
  });

  let activeSlideIndex = 0;

  function showSlide(index) {
    activeSlideIndex = (index + visibleSlides.length) % visibleSlides.length;

    visibleSlides.forEach((slide, slideIndex) => {
      slide.classList.toggle('is-active', slideIndex === activeSlideIndex);
    });

    Array.from(dotsBox.children).forEach((dot, dotIndex) => {
      dot.classList.toggle('active', dotIndex === activeSlideIndex);
    });

    if (currentSlideLabel) {
      currentSlideLabel.textContent = String(activeSlideIndex + 1).padStart(2, '0');
    }
    if (totalSlidesLabel) {
      totalSlidesLabel.textContent = String(visibleSlides.length).padStart(2, '0');
    }
  }

  function restartCarousel() {
    window.clearInterval(carouselTimer);
    if (visibleSlides.length > 1) {
      carouselTimer = window.setInterval(() => {
        showSlide(activeSlideIndex + 1);
      }, 6000);
    }
  }

  const previousButton = slider.querySelector('.prev');
  const nextButton = slider.querySelector('.next');

  if (previousButton) {
    previousButton.onclick = () => {
      showSlide(activeSlideIndex - 1);
      restartCarousel();
    };
  }
  if (nextButton) {
    nextButton.onclick = () => {
      showSlide(activeSlideIndex + 1);
      restartCarousel();
    };
  }

  slider.onmouseenter = () => window.clearInterval(carouselTimer);
  slider.onmouseleave = restartCarousel;

  showSlide(0);
  restartCarousel();
}

document.addEventListener('DOMContentLoaded', () => {
  let savedLanguage = 'ru';
  try {
    savedLanguage = localStorage.getItem('swissAquaLanguage') || 'ru';
  } catch (error) {
    // Use Russian when the browser blocks local storage.
  }

  if (!supportedLanguages.includes(savedLanguage)) savedLanguage = 'ru';
  document.documentElement.lang = savedLanguage;

  const languageSelector = document.getElementById('languageSelect');
  if (languageSelector) languageSelector.value = savedLanguage;

  updateLanguageSlides(savedLanguage);
  if (savedLanguage !== 'ru') setLanguage(savedLanguage);
});