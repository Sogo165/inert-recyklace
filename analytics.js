/* Analytika webu - Umami na vlastním serveru (bez cookies, bez cookie lišty).
   Načítají index.html i ochrana-osobnich-udaju.html.
   Server: https://stats.oharek.cz (CT100), dashboard jen za přihlášením. */
window.UMAMI = {
  src: 'https://stats.inert-recyklace.cz/script.js', /* Umami na CT100 */
  websiteId: 'd9b1b43f-cbe8-4b35-b3bf-ad1e27e08506', /* inert-recyklace.cz v Umami */
  domains: 'inert-recyklace.cz'            /* počítá jen na ostré doméně, ne na *.github.io */
};

(function () {
  'use strict';

  var c = window.UMAMI;
  if (!c.websiteId) return;

  var queue = [];
  var sent = {};

  function ready() {
    return window.umami && typeof window.umami.track === 'function';
  }

  function track(name, data) {
    if (ready()) {
      try { window.umami.track(name, data); } catch (e) {}
    } else if (queue.length < 100) {
      queue.push([name, data]);
    }
  }

  function flush() {
    if (!ready()) return;
    while (queue.length) {
      var e = queue.shift();
      try { window.umami.track(e[0], e[1]); } catch (err) {}
    }
  }

  function once(name, data) {
    if (sent[name]) return;
    sent[name] = true;
    track(name, data);
  }

  /* --- načtení skriptu Umami --- */
  var s = document.createElement('script');
  s.src = c.src;
  s.setAttribute('data-website-id', c.websiteId);
  s.setAttribute('data-domains', c.domains);
  s.setAttribute('data-do-not-track', 'true');
  s.addEventListener('load', flush);
  document.head.appendChild(s);
  window.addEventListener('load', flush);

  /* --- odkud přišli: UTM parametry kampaní --- */
  (function () {
    var q = location.search;
    if (!q) return;
    var p = {};
    q.replace(/^\?/, '').split('&').forEach(function (pair) {
      var i = pair.indexOf('=');
      if (i < 0) return;
      var k = decodeURIComponent(pair.slice(0, i));
      if (/^utm_(source|medium|campaign|content|term)$/.test(k)) {
        p[k.replace('utm_', '')] = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
      }
    });
    if (Object.keys(p).length) once('kampan-utm', p);
  })();

  /* --- na co klikali --- */
  function secOf(el) {
    var sec = el.closest ? el.closest('section') : null;
    if (sec && sec.id) return sec.id;
    if (el.closest && el.closest('header')) return 'hlavicka';
    if (el.closest && el.closest('footer')) return 'paticka';
    if (sec) return 'hero';
    return 'jina';
  }

  function label(el) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target;
    while (el && el !== document && ['A', 'BUTTON', 'SUMMARY'].indexOf(el.tagName) < 0) {
      el = el.parentElement;
    }
    if (!el || el === document) return;

    if (el.tagName === 'A') {
      var href = el.getAttribute('href') || '';
      if (href.indexOf('tel:') === 0) {
        track('telefon', { misto: secOf(el) });
      } else if (href.indexOf('mailto:') === 0) {
        track('email', { misto: secOf(el) });
      } else if (href.charAt(0) === '#') {
        track('kotva', { cil: href, misto: secOf(el) });
      } else if (/^https?:/i.test(href) || el.target === '_blank') {
        var host = '';
        try { host = new URL(el.href, location.href).hostname; } catch (e) {}
        if (host && host !== location.hostname) {
          track('odkaz-ven', { cil: host, text: label(el), misto: secOf(el) });
        }
      }
      return;
    }

    if (el.tagName === 'BUTTON') {
      var mapKey = el.getAttribute('data-map');
      if (el.id === 'themeToggle') track('prepnuto-tema');
      else if (el.id === 'toTop') track('nahoru');
      else if (el.id === 'mapActivate') track('mapa-zapnuta');
      else if (mapKey) track('mapa-prepnuta', { mapa: mapKey });
      return;
    }

    if (el.tagName === 'SUMMARY') {
      var h3 = el.querySelector('h3');
      track('sluzba-otevrena', { sluzba: h3 ? h3.textContent.trim() : label(el) });
    }
  }, true);

  /* --- jak dlouho tam byli (Umami sám měří dobu; timery ji zpřesní) --- */
  [15, 60, 180].forEach(function (sec) {
    window.setTimeout(function () {
      if (document.visibilityState === 'visible') once('zustal-' + sec + 's');
    }, sec * 1000);
  });

  /* --- jak hluboko dočetli --- */
  var depths = [25, 50, 75, 100];
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      var doc = document.documentElement;
      var stack = Math.max(doc.scrollHeight, document.body.scrollHeight) - window.innerHeight;
      var pct = stack <= 0 ? 100 : Math.min(100, Math.round((window.scrollY / stack) * 100));
      for (var i = 0; i < depths.length; i++) {
        if (pct >= depths[i]) once('scroll-' + depths[i]);
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
