document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector('[data-menu-button]');
  const navWrapper = document.querySelector('.nav_wrapper');

  if (!menuBtn || !navWrapper) return;

  let menuIsOpen = false;
  let menuScrollPosition = 0;

  const setMenuState = isOpen => {
    if (isOpen === menuIsOpen) return;

    if (isOpen) {
      menuScrollPosition = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${menuScrollPosition}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
    } else {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      window.scrollTo(0, menuScrollPosition);
    }

    menuIsOpen = isOpen;
    menuBtn.classList.toggle('is-open', isOpen);
    navWrapper.classList.toggle('is-open', isOpen);
    document.documentElement.classList.toggle('menu-open', isOpen);
    menuBtn.setAttribute('aria-expanded', isOpen);
    navWrapper.setAttribute('aria-hidden', !isOpen);
  };

  menuBtn.addEventListener('click', () => {
    setMenuState(!menuBtn.classList.contains('is-open'));
  });

  navWrapper.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenuState(false);
  });

  navWrapper.setAttribute('aria-hidden', 'true');
});
