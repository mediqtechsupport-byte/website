/**
 * Full-Screen 3D CoverFlow Carousel Controller (#activities — News & Events)
 * Mirrors components/ui/3-d-coverflow-carousel.tsx with responsive 3D spacing,
 * dynamic ambient blurred photo backdrop, hover-paused autoplay, swipe & keys.
 */
(function () {
  'use strict';

  var ITEMS = [
    {
      id: 'pao-2026-congress',
      category: 'education',
      tag: 'CONGRESS HIGHLIGHTS \u00b7 OCT 2026',
      titleLine1: 'PAO 2026 Annual Congress',
      titleLine2: 'Vision Beyond Boundaries',
      desc: 'MEDIQ exhibition participation, Lunch Symposium, and Peer-to-Peer scientific sessions featuring RayOne Galaxy and RayOne EMV.',
      img: 'assets/img/news-card-2-apvrs-manila.jpg',
      alt: 'PAO 2026 Annual Congress MEDIQ ophthalmic exhibition',
      objPos: 'center 38%',
      ctaText: 'View Official Post',
      url: 'https://www.facebook.com/reel/1860893325103157/',
      inquiry: 'Education',
    },
    {
      id: 'pao-2026-galaxy-symposium',
      category: 'launches',
      tag: 'LUNCH SYMPOSIUM \u00b7 SEP 30, 2026',
      titleLine1: 'RayOne Galaxy Symposium',
      titleLine2: 'A New Dimension of Vision',
      desc: 'Clinical outcomes symposium at SMX Convention Center with Dr. Victor Caparas, Prof. Justin Sherwin, and Dr. Keshia Duyongco-Lenon.',
      img: 'assets/img/news-spiral-optic-showcase.jpg?v=2.1',
      alt: 'RayOne Galaxy spiral optic intraocular lens showcase',
      objPos: 'center 30%',
      ctaText: 'View Symposium Post',
      url: 'https://www.facebook.com/permalink.php?story_fbid=pfbid02gWtsrLkpU6U2g7BvgP5aGLAB4TNxTjUZfH54RrQxRc3aoTid1BskDub2iRG58gZfl&id=61550980490409',
      inquiry: 'Education',
    },
    {
      id: 'pao-2026-peer-to-peer',
      category: 'education',
      tag: 'SCIENTIFIC DIALOGUE \u00b7 OCT 2026',
      titleLine1: 'Peer-to-Peer Clinical Sessions',
      titleLine2: 'PAO 2026 Scientific Discussions',
      desc: 'Clinical podcast discussions featuring Dr. Jay Vicencio, Dr. Ches Heredia, Dr. Katherine Francia, and Philippine ophthalmic specialists.',
      img: 'assets/img/news-card-4-clinical-orientation.jpg',
      alt: 'Ophthalmic specialist peer-to-peer clinical discussion',
      objPos: 'center 32%',
      ctaText: 'View Official Post',
      url: 'https://www.facebook.com/reel/1860893325103157/',
      inquiry: 'Education',
    },
    {
      id: 'apvrs-pao-2025',
      category: 'education',
      tag: 'JOINT CONGRESS \u00b7 DEC 2025',
      titleLine1: 'APVRS & PAO 2025 Manila',
      titleLine2: 'Ophthalmic Congress Highlights',
      desc: 'Official MEDIQ Pharma Philippines exhibition and clinical engagement during the joint APVRS and PAO Congress in Manila.',
      img: 'assets/img/news-card-5-national-network.jpg',
      alt: 'APVRS PAO 2025 Manila ophthalmic congress highlights',
      objPos: 'center 35%',
      ctaText: 'View on Facebook',
      url: 'https://www.facebook.com/share/1TFbDLgNAE/',
      inquiry: 'Education',
    },
    {
      id: 'aos-2023-congress',
      category: 'education',
      tag: 'REGIONAL CONGRESS \u00b7 OCT 2023',
      titleLine1: '6th AOS Congress Manila',
      titleLine2: 'SMX Convention Center',
      desc: 'MEDIQ Pharma and Rayner ophthalmic exhibition highlights recorded at SMX Convention Center, Manila, October 18\u201320, 2023.',
      img: 'assets/img/news-card-6-mediq-rayner-alignment.jpg',
      alt: '6th AOS Congress SMX Convention Center Manila highlights',
      objPos: 'center 28%',
      ctaText: 'View Official Reel',
      url: 'https://www.facebook.com/reel/900513781676888/',
      inquiry: 'Marketing/Partnership',
    },
    {
      id: 'mediq-pharma-fb',
      category: 'company',
      tag: 'OFFICIAL CHANNEL \u00b7 PHILIPPINES',
      titleLine1: 'MEDIQ Pharma Philippines',
      titleLine2: 'Exclusive Rayner IOL Distributor',
      desc: 'Official announcements, congress highlights, and authorized updates from the exclusive importer and distributor of Rayner IOL Ltd. (UK).',
      img: 'assets/img/news-card-1-rayner-portfolio.jpg?v=2.2',
      alt: 'Rayner RayOne Closed-Loop AVH Intraocular Lens Showcase',
      objPos: 'center 35%',
      ctaText: 'Visit Official Page',
      url: 'https://www.facebook.com/share/1TFbDLgNAE/',
      inquiry: 'Marketing/Partnership',
    },
  ];

  function initNewsCoverFlow() {
    var section = document.getElementById('activities');
    var stage = document.getElementById('news-cf-stage');
    var dotsWrap = document.getElementById('news-cf-dots');
    var ambImg = document.getElementById('news-cf-ambience-img');
    var prevBtn = document.getElementById('news-cf-prev');
    var nextBtn = document.getElementById('news-cf-next');

    if (!section || !stage || !dotsWrap) return;
    if (section.dataset.cfBound === 'true') return;
    section.dataset.cfBound = 'true';

    var activeItems = ITEMS.slice();
    var currentIndex = 0;
    var cardEls = [];
    var dotEls = [];
    var isHovered = false;
    var isInView = false;
    var autoplayTimer = 0;
    var pointerDownX = null;

    function getStageSpacing() {
      var cardW = (cardEls[0] && cardEls[0].offsetWidth) || 380;
      var inner1 = Math.round(cardW * 0.85);
      var outer2 = Math.round(cardW * 1.48);
      return { inner1: inner1, outer2: outer2 };
    }

    function updateLayout() {
      var total = activeItems.length;
      if (!total || !cardEls.length) return;
      if (currentIndex >= total) currentIndex = 0;

      var spacing = getStageSpacing();
      var current = activeItems[currentIndex];

      if (ambImg && current && ambImg.getAttribute('data-current-src') !== current.img) {
        ambImg.setAttribute('data-current-src', current.img);
        ambImg.style.opacity = '0.35';
        ambImg.src = current.img;
        ambImg.alt = current.alt;
        requestAnimationFrame(function () {
          ambImg.style.opacity = '1';
        });
      }

      for (var idx = 0; idx < cardEls.length; idx++) {
        var el = cardEls[idx];
        var overlay = el.querySelector('.news-cf-overlay');
        var offset = (idx - currentIndex + total) % total;

        var transform = 'translateX(0px) scale(0.4) rotateY(0deg)';
        var opacity = 0;
        var zIndex = 0;
        var filter = 'brightness(0.4) blur(2px)';
        var isCenter = false;
        var pointerEvents = 'none';

        if (offset === 0) {
          isCenter = true;
          transform = 'translateX(0px) scale(1) rotateY(0deg)';
          opacity = 1;
          zIndex = 30;
          filter = 'brightness(1)';
          pointerEvents = 'auto';
        } else if (offset === 1) {
          transform = 'translateX(' + spacing.inner1 + 'px) scale(0.84) rotateY(-24deg)';
          opacity = 0.65;
          zIndex = 20;
          filter = 'brightness(0.75)';
          pointerEvents = 'auto';
        } else if (total >= 3 && offset === total - 1) {
          transform = 'translateX(-' + spacing.inner1 + 'px) scale(0.84) rotateY(24deg)';
          opacity = 0.65;
          zIndex = 20;
          filter = 'brightness(0.75)';
          pointerEvents = 'auto';
        } else if (total >= 5 && offset === 2) {
          transform = 'translateX(' + spacing.outer2 + 'px) scale(0.68) rotateY(-38deg)';
          opacity = 0.38;
          zIndex = 10;
          filter = 'brightness(0.55) blur(1px)';
          pointerEvents = 'auto';
        } else if (total >= 5 && offset === total - 2) {
          transform = 'translateX(-' + spacing.outer2 + 'px) scale(0.68) rotateY(38deg)';
          opacity = 0.38;
          zIndex = 10;
          filter = 'brightness(0.55) blur(1px)';
          pointerEvents = 'auto';
        }

        el.style.transform = transform;
        el.style.opacity = String(opacity);
        el.style.zIndex = String(zIndex);
        el.style.filter = filter;
        el.style.pointerEvents = pointerEvents;
        el.style.cursor = isCenter ? 'default' : 'pointer';
        el.style.boxShadow = isCenter
          ? '0 25px 60px rgba(0, 0, 0, 0.9), 0 0 35px rgba(197, 168, 128, 0.25)'
          : '0 15px 35px rgba(0, 0, 0, 0.5)';
        el.setAttribute('data-center', isCenter ? 'true' : 'false');

        if (overlay) {
          overlay.style.opacity = isCenter ? '1' : '0';
          overlay.style.transform = isCenter ? 'translateY(0px)' : 'translateY(16px)';
          overlay.style.pointerEvents = isCenter ? 'auto' : 'none';
        }
      }

      for (var d = 0; d < dotEls.length; d++) {
        var activeDot = d === currentIndex;
        dotEls[d].style.width = activeDot ? '28px' : '8px';
        dotEls[d].style.backgroundColor = activeDot ? '#c5a880' : 'rgba(255, 255, 255, 0.25)';
        dotEls[d].style.boxShadow = activeDot ? '0 0 10px rgba(197, 168, 128, 0.7)' : 'none';
        dotEls[d].setAttribute('aria-current', activeDot ? 'true' : 'false');
      }
    }

    function createCardElement(item, idx) {
      var card = document.createElement('div');
      card.className = 'news-cf-card';
      card.setAttribute('data-news-id', item.id);
      card.style.cssText = [
        'position:absolute',
        'width:clamp(275px, 26vw, 405px)',
        'height:clamp(410px, 64vh, 600px)',
        'border-radius:18px',
        'overflow:hidden',
        'background-color:#171311',
        'border:1px solid rgba(255,255,255,0.12)',
        'transform-origin:center center',
        '-webkit-backface-visibility:hidden',
        'backface-visibility:hidden',
        'transition:all 800ms cubic-bezier(0.25, 1, 0.5, 1)',
        'will-change:transform,opacity,filter',
      ].join(';');

      card.addEventListener('click', function () {
        if (idx !== currentIndex) {
          goToSlide(idx);
        }
      });

      var img = document.createElement('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = item.img;
      img.alt = item.alt;
      img.draggable = false;
      img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;';
      img.style.objectPosition = item.objPos || 'center center';
      card.appendChild(img);

      var vignette = document.createElement('div');
      vignette.style.cssText = [
        'position:absolute',
        'inset:0',
        'background:linear-gradient(180deg, rgba(6,8,12,0.58) 0%, rgba(6,8,12,0.28) 28%, rgba(6,8,12,0.82) 52%, rgba(6,8,12,0.97) 100%)',
        'pointer-events:none',
        'z-index:10',
      ].join(';');
      card.appendChild(vignette);

      var overlay = document.createElement('div');
      overlay.className = 'news-cf-overlay';
      overlay.style.cssText = [
        'position:relative',
        'width:100%',
        'height:100%',
        'padding:24px 22px 26px',
        'display:flex',
        'flex-direction:column',
        'justify-content:space-between',
        'text-align:center',
        'z-index:20',
        'transition:opacity 500ms ease, transform 500ms ease',
      ].join(';');

      var tagRow = document.createElement('div');
      tagRow.style.cssText = 'text-align:right;width:100%;padding-right:4px;';
      var tagSpan = document.createElement('span');
      tagSpan.textContent = item.tag;
      tagSpan.style.cssText = [
        'display:inline-block',
        'font-family:"IBM Plex Mono",ui-monospace,monospace',
        'font-size:0.65rem',
        'font-weight:500',
        'letter-spacing:0.14em',
        'text-transform:uppercase',
        'color:rgba(243,240,234,0.92)',
        'background:rgba(8,12,22,0.88)',
        'border:1px solid rgba(255,255,255,0.24)',
        'padding:5px 12px',
        'border-radius:9999px',
        'box-shadow:0 4px 14px rgba(0,0,0,0.45)',
        'text-shadow:0 1px 3px rgba(0,0,0,0.85)',
      ].join(';');
      tagRow.appendChild(tagSpan);
      overlay.appendChild(tagRow);

      var body = document.createElement('div');
      body.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:auto;padding:0 6px 4px;';

      var h3 = document.createElement('h3');
      h3.textContent = item.titleLine1;
      h3.style.cssText = [
        'font-family:"Instrument Sans","Inter",sans-serif',
        'font-size:clamp(1.28rem, 1.62vw, 1.66rem)',
        'font-weight:600',
        'text-transform:none',
        'letter-spacing:-0.02em',
        'color:#ffffff',
        'margin:0',
        'line-height:1.16',
        'text-wrap:balance',
        'text-shadow:0 2px 10px rgba(0,0,0,0.85)',
      ].join(';');
      body.appendChild(h3);

      var sub = document.createElement('span');
      sub.textContent = item.titleLine2;
      sub.style.cssText = [
        'font-family:"IBM Plex Mono",ui-monospace,monospace',
        'font-size:clamp(0.68rem, 0.78vw, 0.78rem)',
        'font-weight:500',
        'text-transform:uppercase',
        'letter-spacing:0.16em',
        'color:#d8c3a2',
        'line-height:1.3',
        'text-shadow:0 2px 8px rgba(0,0,0,0.85)',
      ].join(';');
      body.appendChild(sub);

      var bar = document.createElement('div');
      bar.style.cssText = [
        'width:32px',
        'height:1px',
        'background-color:rgba(197,168,128,0.75)',
        'border-radius:2px',
        'margin:6px auto 6px',
      ].join(';');
      body.appendChild(bar);

      var desc = document.createElement('p');
      desc.textContent = item.desc;
      desc.style.cssText = [
        'font-family:"Inter",system-ui,sans-serif',
        'font-size:0.84rem',
        'font-weight:400',
        'font-style:normal',
        'color:rgba(236,242,248,0.88)',
        'max-width:320px',
        'margin:0 0 14px',
        'line-height:1.5',
        'text-wrap:balance',
        'text-shadow:0 2px 8px rgba(0,0,0,0.85)',
      ].join(';');
      body.appendChild(desc);

      var cta = document.createElement('a');
      if (item.url) {
        cta.href = item.url;
        cta.target = '_blank';
        cta.rel = 'noopener noreferrer';
      } else {
        cta.href = '#contact';
        cta.setAttribute('data-select-inquiry', item.inquiry);
      }
      cta.style.cssText = [
        'display:inline-flex',
        'align-items:center',
        'gap:7px',
        'padding:9px 20px',
        'border-radius:9999px',
        'background:linear-gradient(135deg, #c5a880 0%, #a48256 100%)',
        'color:#110d0c',
        'font-size:0.72rem',
        'font-weight:600',
        'letter-spacing:0.12em',
        'text-transform:uppercase',
        'text-decoration:none',
        'box-shadow:0 4px 14px rgba(0,0,0,0.4), 0 0 15px rgba(197,168,128,0.3)',
        'cursor:pointer',
        'transition:transform 200ms ease, box-shadow 200ms ease',
      ].join(';');
      var ctaSpan = document.createElement('span');
      ctaSpan.textContent = String(item.ctaText || '');
      cta.appendChild(ctaSpan);
      cta.insertAdjacentHTML('beforeend', '<svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>');
      cta.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (!item.url && window.navigateToSection) {
          ev.preventDefault();
          window.navigateToSection('#contact');
        }
      });
      body.appendChild(cta);

      overlay.appendChild(body);
      card.appendChild(overlay);
      return card;
    }

    function renderDeck() {
      stage.innerHTML = '';
      dotsWrap.innerHTML = '';
      cardEls = [];
      dotEls = [];

      activeItems.forEach(function (item, idx) {
        var card = createCardElement(item, idx);
        stage.appendChild(card);
        cardEls.push(card);

        var dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
        dot.style.cssText = [
          'height:8px',
          'width:8px',
          'border-radius:9999px',
          'border:none',
          'cursor:pointer',
          'transition:all 300ms ease',
        ].join(';');
        dot.addEventListener('click', function () {
          goToSlide(idx);
        });
        dotsWrap.appendChild(dot);
        dotEls.push(dot);
      });

      updateLayout();
    }

    function nextSlide() {
      if (activeItems.length <= 1) return;
      currentIndex = (currentIndex + 1) % activeItems.length;
      updateLayout();
    }

    function prevSlide() {
      if (activeItems.length <= 1) return;
      currentIndex = (currentIndex - 1 + activeItems.length) % activeItems.length;
      updateLayout();
    }

    function goToSlide(idx) {
      if (!activeItems.length) return;
      currentIndex = ((idx % activeItems.length) + activeItems.length) % activeItems.length;
      updateLayout();
    }

    function syncAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = 0;
      }
      if (isInView && !isHovered && !document.hidden && activeItems.length > 1) {
        autoplayTimer = setInterval(function () {
          if (!isInView || document.hidden || document.documentElement.classList.contains('mq-sim-open')) return;
          nextSlide();
        }, 5000);
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);

    section.addEventListener('mouseenter', function () {
      isHovered = true;
      syncAutoplay();
    });
    section.addEventListener('mouseleave', function () {
      isHovered = false;
      syncAutoplay();
    });

    var touchStartX = null;
    var touchStartY = null;
    var touchLastX = null;
    var touchLockedH = false;

    stage.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'touch') return;
      if (ev.target.closest('a, button')) return;
      pointerDownX = ev.clientX;
    });
    stage.addEventListener('pointerup', function (ev) {
      if (ev.pointerType === 'touch' || pointerDownX === null) return;
      var diff = ev.clientX - pointerDownX;
      pointerDownX = null;
      if (Math.abs(diff) > 45) {
        if (diff < 0) nextSlide();
        else prevSlide();
      }
    });
    stage.addEventListener('pointercancel', function () {
      pointerDownX = null;
    });

    stage.addEventListener('touchstart', function (ev) {
      if (!ev.touches || !ev.touches[0]) return;
      if (ev.target.closest('a, button')) return;
      touchStartX = ev.touches[0].clientX;
      touchStartY = ev.touches[0].clientY;
      touchLastX = touchStartX;
      touchLockedH = false;
    }, { passive: true });
    stage.addEventListener('touchmove', function (ev) {
      if (touchStartX === null || !ev.touches || !ev.touches[0]) return;
      var curX = ev.touches[0].clientX;
      var curY = ev.touches[0].clientY;
      touchLastX = curX;
      var dx = curX - touchStartX;
      var dy = curY - touchStartY;
      if (!touchLockedH) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
          touchLockedH = true;
        } else if (Math.abs(dy) > 12) {
          touchStartX = null;
          return;
        }
      }
      if (touchLockedH) {
        ev.preventDefault();
      }
    }, { passive: false });
    stage.addEventListener('touchend', function () {
      if (touchStartX === null) return;
      var dx = (touchLastX !== null ? touchLastX : touchStartX) - touchStartX;
      var wasLockedH = touchLockedH;
      touchStartX = null;
      touchStartY = null;
      touchLastX = null;
      touchLockedH = false;
      if (wasLockedH && Math.abs(dx) > 36) {
        if (dx < 0) nextSlide();
        else prevSlide();
      }
    }, { passive: true });
    stage.addEventListener('touchcancel', function () {
      touchStartX = null;
      touchStartY = null;
      touchLastX = null;
      touchLockedH = false;
    }, { passive: true });

    window.addEventListener('keydown', function (ev) {
      if (!isInView) return;
      if (ev.key === 'ArrowLeft') prevSlide();
      if (ev.key === 'ArrowRight') nextSlide();
    });

    window.addEventListener('resize', updateLayout, { passive: true });
    document.addEventListener('visibilitychange', syncAutoplay);

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          isInView = entry.isIntersecting;
          syncAutoplay();
        });
      }, { threshold: 0.2 });
      io.observe(section);
    } else {
      isInView = true;
    }

    window.__goToNewsSlide = function (idOrIdx) {
      if (!activeItems.length) return;
      var targetIdx = typeof idOrIdx === 'number'
        ? idOrIdx
        : activeItems.findIndex(function (it) { return it.id === idOrIdx; });
      if (targetIdx >= 0) {
        goToSlide(targetIdx);
        syncAutoplay();
      }
    };

    renderDeck();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNewsCoverFlow);
  } else {
    initNewsCoverFlow();
  }
})();
