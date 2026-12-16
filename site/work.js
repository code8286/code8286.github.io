(() => {
  'use strict';

  const limit = 6;
  const template = document.getElementById('work-preview-entry');

  function readEntry(item, archiveURL) {
    const heading = item.querySelector('h2');
    if (!heading) return null;

    const date = heading.querySelector('time, .entry-date');
    const datetime = date?.getAttribute('datetime') ?? '';
    const dateLabel = date?.textContent.trim() || 'Undated';
    const timestamp = /^\d{4}-\d{2}(?:$|-\d{2}(?:$|T))/.test(datetime) ? Date.parse(datetime) : NaN;
    date?.remove();

    const title = heading.textContent.trim();
    if (!title) return null;

    const href = heading.querySelector('a[href]')?.getAttribute('href');
    const destination = href && URL.canParse(href, archiveURL) ? new URL(href, archiveURL) : null;
    const fallback = new URL(archiveURL);
    if (item.id) fallback.hash = encodeURIComponent(item.id);

    return {
      title,
      destination: destination && ['http:', 'https:'].includes(destination.protocol) ? destination : fallback,
      dateLabel,
      datetime,
      timestamp: Number.isFinite(timestamp) ? timestamp : Number.MIN_SAFE_INTEGER,
      summary: item.querySelector('.entry-summary')?.textContent.trim() ?? ''
    };
  }

  function renderEntry(entry) {
    const row = template.content.firstElementChild.cloneNode(true);
    const title = row.querySelector('a');
    title.href = entry.destination;
    title.textContent = entry.title;

    const placeholder = row.querySelector('.entry-date');
    if (entry.datetime) {
      const date = document.createElement('time');
      date.dateTime = entry.datetime;
      date.textContent = entry.dateLabel;
      placeholder.replaceWith(date);
    } else {
      placeholder.textContent = entry.dateLabel;
    }

    const summary = row.querySelector('p');
    summary.textContent = entry.summary;
    summary.hidden = !entry.summary;
    return row;
  }

  async function loadPreview(card) {
    const archiveLink = card.querySelector('.card-link');
    const list = card.querySelector('.entry-list');
    const status = card.querySelector('[role="status"]');

    try {
      const response = await fetch(archiveLink.href, { cache: 'no-cache' });
      if (!response.ok) throw new Error('Archive request failed');

      const content = document.createElement('template');
      content.innerHTML = await response.text();
      const source = content.content.getElementById(card.dataset.workPreview);
      if (!source) throw new Error('Archive list missing');

      const entries = Array.from(source.children, item => readEntry(item, response.url)).filter(Boolean);
      entries.sort((a, b) => b.timestamp - a.timestamp);
      if (entries.length === 0) {
        status.textContent = 'No entries yet.';
        return;
      }

      list.replaceChildren(...entries.slice(0, limit).map(renderEntry));
      list.hidden = false;
    } catch {
      status.textContent = 'Could not load recent entries.';
    }
  }

  for (const card of document.querySelectorAll('[data-work-preview]')) loadPreview(card);
})();
