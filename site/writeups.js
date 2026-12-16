(() => {
  'use strict';

  const entries = document.getElementById('writeup-list').children;
  const pageSize = 10;
  const pageCount = Math.ceil(entries.length / pageSize);
  if (pageCount <= 1) return;

  const heading = document.getElementById('writeups-title');
  const previous = document.getElementById('writeup-previous');
  const next = document.getElementById('writeup-next');
  const status = document.getElementById('writeup-page');
  let page = 1;

  function renderPage() {
    const start = (page - 1) * pageSize;
    for (let index = 0; index < entries.length; index++) {
      entries[index].hidden = index < start || index >= start + pageSize;
    }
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
})();
