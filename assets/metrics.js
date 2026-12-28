'use strict';
(() => {
  const ALLOWED_PARAMS = new Set([
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term'
  ]);

  function sanitizeUrl(raw) {
    try {
      const u = new URL(raw, location.origin);
      const kept = new URLSearchParams();
      for (const [k, v] of u.searchParams.entries()) {
        const key = k.toLowerCase();
        if (ALLOWED_PARAMS.has(key) && v) kept.set(key, v.slice(0, 100));
      }
      u.search = kept.toString();
      u.hash = '';
      return u.toString();
    } catch {
      return location.origin + location.pathname;
    }
  }

  function sanitizeReferrer(raw) {
    if (!raw) return '';
    try {
      const r = new URL(raw, location.origin);
      return r.origin === location.origin ? r.pathname : r.origin + r.pathname;
    } catch {
      return '';
    }
  }

  const initialUrl = sanitizeUrl(location.href);
  const initialReferrer = sanitizeReferrer(document.referrer);
  let pageviewSent = false;

  window.reharnessMetrics = function reharnessMetrics(type, payload) {
    if (!payload || typeof payload !== 'object') return false;
    if (type !== 'event') return payload;
    if (!payload.name) {
      if (pageviewSent) return false;
      pageviewSent = true;
    }
    return { ...payload, url: initialUrl, referrer: initialReferrer };
  };

  window.reharnessTrack = function reharnessTrack(name, data) {
    try {
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(name, data);
      }
    } catch {}
  };
})();
