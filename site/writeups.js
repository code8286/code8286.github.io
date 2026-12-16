(() => {
  'use strict';

  const pageSize = 10;
  const heading = document.querySelector('main h1');
  const target = document.getElementById(window.location.hash.slice(1));

  for (const archive of document.querySelectorAll('[data-archive]')) {
    const entries = Array.from(archive.querySelector('.archive-list').children);
    const pageCount = Math.ceil(entries.length / pageSize);
    if (pageCount <= 1) continue;

    const previous = archive.querySelector('[data-page-previous]');
    const next = archive.querySelector('[data-page-next]');
    const status = archive.querySelector('[data-page-status]');
    let page = Math.max(1, Math.floor(entries.indexOf(target) / pageSize) + 1);

    function renderPage() {
      const start = (page - 1) * pageSize;
      entries.forEach((entry, index) => {
        entry.hidden = index < start || index >= start + pageSize;
      });
      previous.disabled = page === 1;
      next.disabled = page === pageCount;
      status.textContent = `Page ${page} of ${pageCount}`;
    }

    previous.addEventListener('click', () => {
      page -= 1;
      renderPage();
      heading.focus();
    });

    next.addEventListener('click', () => {
      page += 1;
      renderPage();
      heading.focus();
    });

    renderPage();
    if (page > 1) target.scrollIntoView();
  }
})();
