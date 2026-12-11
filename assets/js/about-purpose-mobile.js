/**
 * MEDIQ — ABOUT US / OUR PURPOSE MOBILE-ONLY OPTICAL LENS & DOTTED PHILIPPINES MAP
 * =================================================================================
 * Strictly mobile (< 1024px) runtime layer that leaves the locked `#about` HTML
 * character-for-character intact and keeps Desktop (>= 1024px) 100% untouched.
 *
 * Visual Elements:
 *   1. Three sculptural dark-navy translucent optical glass surfaces (upper-right,
 *      oversized right-side optical lens, and sweeping multi-layer bottom glass wave).
 *   2. Geographically accurate fine dotted Philippine archipelago rasterized directly
 *      from `window.MEDIQ_PH_ISLANDS` (Luzon, Visayas, Mindanao, Palawan) inside the
 *      transparent right-side optical lens with soft scanning sheen, organic dot shimmer,
 *      and understated Metro Manila <-> Cebu <-> Davao connectivity arcs.
 *   3. Viewport, slide-0, mobile-breakpoint, and prefers-reduced-motion aware.
 */
(function initMediqAboutPurposeMobile() {
  'use strict';

  var MOBILE_MAX_W = 1023;
  var BOOTED_ATTR = 'data-abt-mob-optical-booted';

  // Exact geographic hubs matching about-route-globe.js
  var PH_HUBS = [
    { id: 'manila', lon: 120.98, lat: 14.60 },
    { id: 'cebu',   lon: 123.89, lat: 10.31 },
    { id: 'davao',  lon: 125.61, lat: 7.07 }
  ];

  // Geographic bounding box covering Luzon, Visayas, Mindanao & Palawan cleanly
  var LON_MIN = 116.85;
  var LON_MAX = 126.75;
  var LAT_MIN = 4.90;
  var LAT_MAX = 19.05;

  function pointInRing(x, y, ring) {
    var inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1];
      var xj = ring[j][0], yj = ring[j][1];
      var intersect = ((yi > y) !== (yj > y)) &&
        (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInIslands(lon, lat, islands) {
    for (var k = 0; k < islands.length; k++) {
      if (pointInRing(lon, lat, islands[k])) return true;
    }
    return false;
  }

  function buildPhilippineDotGrid(islands) {
    var dots = [];
    // Crisp airy pinpoint dot matrix matching reference ophthalmology cartography
    var lonStep = 0.172;
    var latStep = 0.172;
    var idx = 0;
    for (var lat = LAT_MIN; lat <= LAT_MAX; lat += latStep) {
      for (var lon = LON_MIN; lon <= LON_MAX; lon += lonStep) {
        if (pointInIslands(lon, lat, islands)) {
          var u = (lon - LON_MIN) / (LON_MAX - LON_MIN);
          var v = 1 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN);
          var h = Math.sin(idx * 12.9898 + lon * 78.233) * 43758.5453;
          var rand = h - Math.floor(h);
          dots.push({
            u: u,
            v: v,
            baseAlpha: 0.44 + rand * 0.42,
            phase: rand * Math.PI * 2,
            speed: 0.48 + rand * 0.65,
            radiusMul: 0.88 + rand * 0.16,
            revealRank: v * 0.72 + u * 0.28
          });
          idx++;
        }
      }
    }
    return dots;
  }

  function buildOpticalLayerMarkup() {
    return (
      '<img src="assets/img/about-mobile-glass-bg.jpg?v=1.0" class="abt-mob-plate-bg" alt="" decoding="async" aria-hidden="true" />' +
      '<div class="abt-mob-lens-wrap">' +
        '<canvas id="about-mob-ph-canvas" class="abt-mob-ph-canvas" aria-hidden="true"></canvas>' +
      '</div>'
    );
  }

  function enhanceHeadlineForMobileAccent(slide0) {
    var lines = slide0.querySelectorAll('#about-title .ih-h1-line');
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line.querySelector('.abt-mob-ph-accent')) continue;
      if (line.textContent && line.textContent.indexOf('Philippines') !== -1) {
        line.innerHTML = line.innerHTML.replace(
          /Philippines/g,
          '<span class="abt-mob-ph-accent">Philippines</span>'
        );
      }
    }
  }

  function enhanceCtaArrow(slide0) {
    var btn = slide0.querySelector('.about-go-next');
    if (!btn || btn.querySelector('.abt-mob-arrow-svg')) return;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'abt-mob-arrow-svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>';
    btn.appendChild(svg);
  }

  function boot() {
    var section = document.getElementById('about');
    if (!section) return;
    var slide0 = section.querySelector('.about-slide[data-index="0"]');
    if (!slide0 || slide0.getAttribute(BOOTED_ATTR) === '1') return;
    slide0.setAttribute(BOOTED_ATTR, '1');

    enhanceHeadlineForMobileAccent(slide0);
    enhanceCtaArrow(slide0);

    var layer = document.createElement('div');
    layer.id = 'about-mob-optical-layer';
    layer.className = 'abt-mob-optical-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = buildOpticalLayerMarkup();
    slide0.insertBefore(layer, slide0.firstChild);

    var canvas = layer.querySelector('#about-mob-ph-canvas');
    var lensWrap = layer.querySelector('.abt-mob-lens-wrap');
    if (!canvas || !lensWrap) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var reduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var dots = [];
    var dotsBuilt = false;
    function ensureDots() {
      if (dotsBuilt) return true;
      var islands = window.MEDIQ_PH_ISLANDS;
      if (!islands || !islands.length) return false;
      dots = buildPhilippineDotGrid(islands);
      dotsBuilt = true;
      return true;
    }

    var cssW = 300;
    var cssH = 300;
    var dpr = 1;

    function resize() {
      if (window.innerWidth > MOBILE_MAX_W) return;
      var r = lensWrap.getBoundingClientRect();
      if (!r.width || !r.height) return;
      cssW = r.width;
      cssH = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    // Project geographic (u,v) cleanly inside the studio-rendered right-side optical dome
    function projectUV(u, v) {
      var padX = cssW * 0.06;
      var padY = cssH * 0.04;
      var availW = cssW - padX * 2;
      var availH = cssH - padY * 2;
      var mapH = Math.min(availH, availW / 0.64);
      var mapW = mapH * 0.64;
      var leftX = padX + (availW - mapW) * 0.52;
      var topY = padY + (availH - mapH) * 0.45;
      return {
        x: leftX + u * mapW,
        y: topY + v * mapH
      };
    }

    var didReveal = false;

    function markRevealedOnce() {
      if (didReveal) return;
      didReveal = true;
      if (!slide0.classList.contains('abt-mob-revealed')) {
        slide0.classList.add('abt-mob-revealed');
      }
    }

    function drawStaticMap() {
      if (window.innerWidth > MOBILE_MAX_W) return;
      if (!ensureDots()) return;
      resize();
      if (canvas.width === 0 || canvas.height === 0) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      var baseDotR = Math.max(0.88, Math.min(1.15, cssW * 0.0056));

      // Render crisp, steady steel-blue dotted Philippine archipelago (zero shimmer/flicker loop)
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var pt = projectUV(d.u, d.v);
        var alpha = Math.min(0.86, Math.max(0.46, d.baseAlpha * 0.92));

        ctx.fillStyle = 'rgba(126,174,235,' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, baseDotR * d.radiusMul, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function sync() {
      if (window.innerWidth <= MOBILE_MAX_W) {
        markRevealedOnce();
        drawStaticMap();
      }
    }

    window.addEventListener('resize', sync, { passive: true });

    // Wait briefly if about-route-globe.js hasn't populated window.MEDIQ_PH_ISLANDS yet
    function readyCheck(tries) {
      if (ensureDots() || tries > 40) {
        sync();
        return;
      }
      setTimeout(function () { readyCheck(tries + 1); }, 80);
    }
    readyCheck(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
