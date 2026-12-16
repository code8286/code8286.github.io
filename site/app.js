(() => {
  'use strict';

  function openLegacyPostLink() {
    const post = document.getElementById(window.location.hash.slice(1));
    if (post?.matches('#blog-posts a')) window.location.replace(post.href);
  }

  window.addEventListener('hashchange', openLegacyPostLink);
  openLegacyPostLink();
})();
