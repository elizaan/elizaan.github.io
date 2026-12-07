/* Visit notification: reports each visit to a Google Apps Script (tools/visit-notify.gs),
   which emails the site owner. Draws nothing on the page.
   Open the site once with ?notrack=1 to stop your own browser being reported (?notrack=0 undoes it). */
(function () {
  'use strict';

  // Paste the Apps Script web app URL here (ends in /exec). While empty, nothing is sent.
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxrzfrYZKXxLdfYZo-xo5YSdBcnmzTVjNF-CFU84mfFDh-pvIkMcMUbYYqe5COCmUan/exec';

  var SITE_HOST = 'elizaan.github.io';
  var GEO_URL = 'https://get.geojs.io/v1/ip/geo.json';
  var VISIT_GAP_MS = 30 * 60 * 1000; // reloads within 30 minutes are the same visit

  if (!ENDPOINT || location.hostname !== SITE_HOST) return;
  if (navigator.webdriver || /bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(navigator.userAgent)) return;

  var params = new URLSearchParams(location.search);
  var last = 0;
  try {
    if (params.get('notrack') === '1') localStorage.setItem('visit-notrack', '1');
    if (params.get('notrack') === '0') localStorage.removeItem('visit-notrack');
    if (localStorage.getItem('visit-notrack')) return;
    last = Number(localStorage.getItem('visit-last')) || 0;
    if (Date.now() - last < VISIT_GAP_MS) return;
    localStorage.setItem('visit-last', String(Date.now()));
  } catch (e) { /* storage blocked: still report the visit */ }

  var referrer = document.referrer;
  try {
    if (referrer && new URL(referrer).hostname === SITE_HOST) referrer = '';
  } catch (e) { referrer = ''; }

  var visit = {
    page: location.origin + location.pathname + location.hash,
    referrer: referrer,
    tag: params.get('ref') || params.get('utm_source') || '',
    time: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    language: navigator.language || '',
    userAgent: navigator.userAgent,
    screen: screen.width + 'x' + screen.height,
    returning: last > 0
  };

  function send(geo) {
    visit.city = geo.city || '';
    visit.region = geo.region || '';
    visit.country = geo.country || '';
    visit.network = geo.organization_name || '';
    // text/plain with no-cors avoids a preflight request, which Apps Script cannot answer.
    fetch(ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(visit)
    }).catch(function () {});
  }

  // Location is approximate (from the IP address). The IP itself is not forwarded.
  var abort = new AbortController();
  var timer = setTimeout(function () { abort.abort(); }, 4000);
  fetch(GEO_URL, { signal: abort.signal })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (geo) {
      clearTimeout(timer);
      send(geo || {});
    });
})();
