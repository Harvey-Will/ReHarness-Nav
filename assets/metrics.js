'use strict';
(() => {
  if (location.origin !== 'https://harvey-will.github.io') return;

  const root = '/ReHarness-Nav/';
  const missing = root + '404';
  const pages = new Set([root, root + 'zh/', root + 'leaderboard/', root + 'zh/leaderboard/']);
  const campaigns = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']);

  function pagePath(path) {
    const normalized = path.replace(/\/index\.html$/, '/');
    return pages.has(normalized) ? normalized : missing;
  }

  function referrer(raw) {
    if (!raw) return '';
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
      return url.origin === location.origin ? pagePath(url.pathname) : url.origin;
    } catch {
      return '';
    }
  }

  const entry = new URL(pagePath(location.pathname), location.origin);
  if (entry.pathname !== missing) {
    for (const [key, value] of new URLSearchParams(location.search)) {
      const name = key.toLowerCase();
      if (campaigns.has(name) && value) entry.searchParams.set(name, value.slice(0, 100));
    }
  }
  const source = referrer(document.referrer);
  let pageviewSent = false;

  window.reharnessMetrics = (type, payload) => {
    if (type !== 'event' || !payload || typeof payload !== 'object') return false;
    if (!payload.name) {
      if (pageviewSent) return false;
      pageviewSent = true;
    }
    return { ...payload, url: entry.href, referrer: source };
  };

  window.reharnessTrack = (name, data) => {
    try {
      window.umami?.track(name, data);
    } catch {}
  };

  // Only load the tracker after the privacy filter is ready.
  const websiteId = document.currentScript.dataset.websiteId;
  if (!websiteId) return;
  const tracker = document.createElement('script');
  tracker.src = 'https://cloud.umami.is/script.js';
  tracker.referrerPolicy = 'no-referrer';
  Object.assign(tracker.dataset, {
    websiteId, domains: location.hostname, beforeSend: 'reharnessMetrics',
    excludeSearch: 'true', excludeHash: 'true'
  });
  document.head.append(tracker);
})();
