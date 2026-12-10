/**
 * MEDIQ — PRODUCTS SHOWCASE INTERACTIVE 3D LENS & SCROLL REVEAL
 * ============================================================================
 * Animates the official RayOne Galaxy Spiral IOL asset (`lens_galaxy.png`)
 * with restrained 8s floating & +/-8 deg perspective oscillation, natural
 * moving specular light reflection, desktop pointer parallax, mobile touch-drag
 * tilt, viewport/slide pausing, and prefers-reduced-motion compliance.
 */
(function initMediqProductsShowcase() {
  'use strict';

  function boot() {
    var section = document.getElementById('products');
    var root = document.getElementById('products-editorial-showcase');
    var card = document.getElementById('prod-galaxy-card');
    var lensWrap = document.getElementById('prod-galaxy-lens-3d');
    if (!section || !root || !card || !lensWrap) return;
    if (root.dataset.pshowBooted === '1') return;
    root.dataset.pshowBooted = '1';

    var reduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Immediate reveal fallback if reduced motion or already in view
    function triggerReveal() {
      root.classList.add('is-revealed');
    }

    var slide0 = section.querySelector('.product-slide[data-product-index="0"]');
    var inView = false;
    var rafId = 0;
    var lastTs = 0;
    var elapsed = 0;

    // Interactive tilt offsets (desktop parallax + mobile drag)
    var targetPtrX = 0;
    var targetPtrY = 0;
    var curPtrX = 0;
    var curPtrY = 0;

    var dragging = false;
    var dragStartX = 0;
    var dragStartY = 0;
    var didDragMove = false;

    card.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      didDragMove = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    }, { passive: true });

    window.addEventListener('pointermove', function (e) {
      if (reduced) return;
      if (dragging) {
        var dx = e.clientX - dragStartX;
        var dy = e.clientY - dragStartY;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) didDragMove = true;
        targetPtrY = Math.max(-11, Math.min(11, dx * 0.12));
        targetPtrX = Math.max(-9, Math.min(9, -dy * 0.10));
        return;
      }
      if (e.pointerType === 'mouse' && inView) {
        var r = section.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        var ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        targetPtrY = Math.max(-1, Math.min(1, nx)) * 5.2;
        targetPtrX = Math.max(-1, Math.min(1, -ny)) * 4.0;
      }
    }, { passive: true });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      targetPtrX = 0;
      targetPtrY = 0;
    }
    window.addEventListener('pointerup', endDrag, { passive: true });
    window.addEventListener('pointercancel', endDrag, { passive: true });

    section.addEventListener('pointerleave', function () {
      if (!dragging) {
        targetPtrX = 0;
        targetPtrY = 0;
      }
    }, { passive: true });

    // Prevent opening slide 1 when user intentionally dragged the lens on mobile
    card.addEventListener('click', function (e) {
      if (didDragMove) {
        e.preventDefault();
        e.stopImmediatePropagation();
        didDragMove = false;
      }
    }, true);

    var cardHasWidth = (card.offsetWidth || 0) > 10;
    function refreshCardWidth() {
      cardHasWidth = (card.offsetWidth || 0) > 10;
    }
    window.addEventListener('resize', refreshCardWidth, { passive: true });

    function isSlide0Active() {
      return cardHasWidth && (!slide0 || !slide0.classList.contains('opacity-0'));
    }

    function applyFrame(dt) {
      if (!reduced) elapsed += dt;

      // 8-second gentle floating (5px) + oscillating perspective tilt (-7.5 to +7.5 deg)
      var omega = (Math.PI * 2) / 8.0;
      var floatY = reduced ? 0 : Math.sin(elapsed * omega) * 5.0;
      var oscY = reduced ? 0 : Math.sin(elapsed * omega * 0.95) * 7.2;
      var oscX = reduced ? 0 : Math.cos(elapsed * omega * 0.72) * 4.4;

      var ease = 1 - Math.exp(-6.5 * Math.max(0.016, dt));
      curPtrX += (targetPtrX - curPtrX) * ease;
      curPtrY += (targetPtrY - curPtrY) * ease;

      var rx = oscX + curPtrX;
      var ry = oscY + curPtrY;

      lensWrap.style.transform =
        'translate3d(0,' + floatY.toFixed(2) + 'px,0) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';

      // Shift subtle studio highlight position naturally across card
      var lx = 64 + ry * 1.15;
      var ly = 36 - rx * 1.15;
      card.style.setProperty('--pshow-lx', lx.toFixed(1) + '%');
      card.style.setProperty('--pshow-ly', ly.toFixed(1) + '%');
    }

    function loop(ts) {
      rafId = 0;
      if (!inView || document.hidden || !isSlide0Active()) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      applyFrame(dt);
      if (!reduced) {
        rafId = requestAnimationFrame(loop);
      }
    }

    function sync() {
      if (inView && !document.hidden && isSlide0Active()) {
        triggerReveal();
        if (reduced) {
          applyFrame(0);
        } else if (!rafId) {
          lastTs = 0;
          rafId = requestAnimationFrame(loop);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    if (typeof IntersectionObserver !== 'undefined') {
      var io = new IntersectionObserver(
        function (entries) {
          inView = entries.some(function (en) { return en.isIntersecting; });
          if (inView) refreshCardWidth();
          sync();
        },
        { rootMargin: '0px', threshold: 0.12 }
      );
      io.observe(section);
    } else {
      inView = true;
      sync();
    }

    if (slide0 && typeof MutationObserver !== 'undefined') {
      new MutationObserver(sync).observe(slide0, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
    document.addEventListener('visibilitychange', sync);

    var r0 = section.getBoundingClientRect();
    inView = r0.bottom > -120 && r0.top < (window.innerHeight || 900) + 120;
    if (inView || reduced) triggerReveal();
    applyFrame(0);
    sync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
