(() => {
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let storedTheme;

  try {
    storedTheme = localStorage.getItem('seerah-theme');
  } catch {
    // Theme switching remains available in this page if storage is blocked.
  }

  let explicitTheme = storedTheme === 'dark' || storedTheme === 'light';
  const root = document.documentElement;

  function applyTheme(theme) {
    const dark = theme === 'dark';
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#151d19' : '#f5f0e6');

    const button = document.querySelector('.theme-toggle');
    button?.setAttribute('aria-pressed', String(dark));
    button?.setAttribute('title', dark ? 'الوضع الفاتح' : 'الوضع الداكن');
  }

  function systemTheme() {
    return preference.matches ? 'dark' : 'light';
  }

  applyTheme(explicitTheme ? storedTheme : systemTheme());
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle');
    applyTheme(root.dataset.theme);
    toggle.hidden = false;

    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('theme-ready')));

    toggle.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      explicitTheme = true;
      applyTheme(theme);
      try {
        localStorage.setItem('seerah-theme', theme);
      } catch {
        // The active theme can still be used until the next navigation.
      }
    });

    preference.addEventListener('change', () => {
      if (!explicitTheme) applyTheme(systemTheme());
    });
    window.addEventListener('storage', (event) => {
      if (event.key !== 'seerah-theme') return;
      explicitTheme = event.newValue === 'dark' || event.newValue === 'light';
      applyTheme(explicitTheme ? event.newValue : systemTheme());
    });
  });
})();
