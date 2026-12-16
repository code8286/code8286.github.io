(() => {
  'use strict';

  for (const link of document.querySelectorAll('.post-link')) {
    const reader = document.getElementById(link.hash.slice(1));
    if (!reader?.showModal) continue;

    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      reader.showModal();
    });

    reader.querySelector('.reader-close').addEventListener('click', event => {
      if (!reader.open) return;
      event.preventDefault();
      reader.close();
    });

    reader.addEventListener('click', event => {
      if (event.target !== reader || !reader.open) return;
      const bounds = reader.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) reader.close();
    });

    reader.addEventListener('close', () => link.focus());
  }
})();
