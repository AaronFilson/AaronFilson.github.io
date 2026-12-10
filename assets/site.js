(function () {
  const root = document.documentElement;
  const btn = document.getElementById('theme-toggle');

  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function effectiveTheme() {
    const explicit = root.getAttribute('data-theme');
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return darkQuery.matches ? 'dark' : 'light';
  }

  function syncThemeButton() {
    if (!btn) return;
    const current = effectiveTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    btn.textContent = current === 'dark' ? 'Light theme' : 'Dark theme';
  }

  if (btn) {
    syncThemeButton();
    if (typeof darkQuery.addEventListener === 'function') {
      darkQuery.addEventListener('change', syncThemeButton);
    }
    btn.addEventListener('click', function () {
      const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('af-theme', next);
      } catch (_) {}
      syncThemeButton();
    });
  }

  const filterButtons = document.querySelectorAll('[data-filter]');
  const cards = document.querySelectorAll('[data-categories]');
  const countStatus = document.getElementById('filter-status');

  if (filterButtons.length && cards.length) {
    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const selected = button.getAttribute('data-filter');
        filterButtons.forEach(function (b) {
          b.setAttribute('aria-pressed', b === button ? 'true' : 'false');
        });
        let shown = 0;
        cards.forEach(function (card) {
          const cats = (card.getAttribute('data-categories') || '').split(/\s+/);
          const match = selected === 'all' || cats.indexOf(selected) !== -1;
          card.hidden = !match;
          if (match) shown += 1;
        });
        if (countStatus) {
          countStatus.textContent = 'Showing ' + shown + ' of ' + cards.length + ' flagship projects.';
        }
      });
    });
  }
})();
