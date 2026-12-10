/**
 * MEDIQ Pre-Launch Essentials:
 *   1. Minimal RA 10173 Cookie & Privacy Consent Banner (Essential Only / Accept All)
 *   2. Consent-Gated Privacy-First Analytics (Vercel Web Analytics + optional GA4 via /api/security-config)
 *   3. Single Clear Primary Call-to-Action Pill ("Request Inquiry ->") with smart non-overlapping visibility
 *   4. Zero-Broken-Link Anchor & Legal Link Routing (#top -> #hero, #news -> #activities, Privacy -> /privacy.html)
 *   5. Accessible aria-invalid Inline Validation Polish on #quote-form
 */
(function initMediqLaunchLayer() {
  'use strict';

  const CONSENT_KEY = 'mediq_cookie_consent_v1';
  let analyticsBooted = false;

  function readConsent() {
    try {
      const val = window.localStorage.getItem(CONSENT_KEY);
      return (val === 'all' || val === 'essential') ? val : null;
    } catch (_) {
      return null;
    }
  }

  function saveConsent(val) {
    try {
      window.localStorage.setItem(CONSENT_KEY, val);
    } catch (_) {}
  }

  function injectLaunchStyles() {
    if (document.getElementById('mediq-launch-styles')) return;
    const style = document.createElement('style');
    style.id = 'mediq-launch-styles';
    style.textContent = `
      /* Minimal Matte-Navy Cookie & Privacy Consent Banner */
      #mq-cookie-banner {
        position: fixed;
        left: 18px;
        bottom: 18px;
        z-index: 98;
        width: min(410px, calc(100vw - 36px));
        padding: 16px 18px;
        border-radius: 14px;
        background: #0b1120;
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.62);
        color: #f5f7fa;
        font-family: "Inter", system-ui, -apple-system, sans-serif;
        opacity: 0;
        transform: translate3d(0, 12px, 0);
        pointer-events: none;
        transition: opacity 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      #mq-cookie-banner.is-visible {
        opacity: 1;
        transform: translate3d(0, 0, 0);
        pointer-events: auto;
      }
      #mq-cookie-banner .mq-ck-eyebrow {
        font-family: "IBM Plex Mono", ui-monospace, monospace;
        font-size: 9.5px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: #72c5f8;
        margin: 0 0 6px;
      }
      #mq-cookie-banner .mq-ck-text {
        font-size: 12.5px;
        line-height: 1.55;
        color: #a1abbc;
        margin: 0 0 12px;
      }
      #mq-cookie-banner .mq-ck-text a {
        color: #d5dde8;
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      #mq-cookie-banner .mq-ck-text a:hover {
        color: #ffffff;
      }
      #mq-cookie-banner .mq-ck-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        flex-wrap: wrap;
      }
      #mq-cookie-banner .mq-ck-btn {
        appearance: none;
        border-radius: 9999px;
        padding: 7px 14px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        transition: transform 180ms ease, background-color 180ms ease, border-color 180ms ease, opacity 180ms ease;
      }
      #mq-cookie-banner .mq-ck-btn:hover {
        transform: translateY(-1px);
      }
      #mq-cookie-banner .mq-ck-btn--secondary {
        background: #0d172b;
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #e2e8f0;
      }
      #mq-cookie-banner .mq-ck-btn--secondary:hover {
        border-color: rgba(255, 255, 255, 0.4);
        color: #ffffff;
      }
      #mq-cookie-banner .mq-ck-btn--primary {
        background: linear-gradient(135deg, #ffffff 0%, #d5dde8 100%);
        border: 1px solid transparent;
        color: #070a13;
        font-weight: 600;
      }
      #mq-cookie-banner .mq-ck-btn--primary:hover {
        opacity: 0.94;
      }

      /* Single Clear Primary Call-to-Action Pill (Desktop & Tablet, Smart Visibility) */
      #mq-primary-cta {
        position: fixed;
        right: 22px;
        bottom: 20px;
        z-index: 44;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 18px;
        border-radius: 9999px;
        background: linear-gradient(135deg, #ffffff 0%, #d5dde8 100%);
        color: #070a13;
        font-family: "Inter", "Instrument Sans", system-ui, sans-serif;
        font-size: 12.5px;
        font-weight: 600;
        letter-spacing: 0.01em;
        text-decoration: none;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
        border: 1px solid rgba(255, 255, 255, 0.45);
        opacity: 0;
        transform: translate3d(0, 10px, 0);
        pointer-events: none;
        transition: opacity 220ms ease, transform 220ms ease, box-shadow 220ms ease;
      }
      #mq-primary-cta.is-visible {
        opacity: 1;
        transform: translate3d(0, 0, 0);
        pointer-events: auto;
      }
      #mq-primary-cta:hover {
        transform: translate3d(0, -2px, 0);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.56);
      }
      #mq-primary-cta .mq-cta-dot {
        width: 7px;
        height: 7px;
        border-radius: 9999px;
        background: #10b981;
        flex-shrink: 0;
      }
      @media (max-width: 1023px) {
        #mq-primary-cta {
          right: 14px;
          bottom: 14px;
          padding: 9px 14px;
          font-size: 12px;
        }
        /* Hide floating CTA when locked inside mobile subpages so bottom scroll docks stay uncluttered */
        html.mediq-subpage-locked #mq-primary-cta {
          opacity: 0 !important;
          pointer-events: none !important;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        #mq-cookie-banner, #mq-primary-cta {
          transition: none !important;
        }
      }
      /* Accessible invalid field underline highlight on #quote-form */
      #quote-form .cnt-field[aria-invalid="true"] {
        border-bottom-color: #f87171 !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Consent-gated privacy-first analytics (Vercel Web Analytics + optional GA4 if configured on Vercel)
  function bootConsentedAnalytics() {
    if (analyticsBooted) return;
    if (window.location.protocol === 'file:') return;
    analyticsBooted = true;

    const isLocal = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';

    // 1. Vercel Web Analytics (auto-served by Vercel at /_vercel/insights/script.js when enabled in Dashboard)
    if (!isLocal && !document.querySelector('script[data-mq-vercel-analytics]')) {
      window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
      const vaScript = document.createElement('script');
      vaScript.src = '/_vercel/insights/script.js';
      vaScript.defer = true;
      vaScript.setAttribute('data-mq-vercel-analytics', '1');
      vaScript.onerror = function () { vaScript.remove(); };
      document.head.appendChild(vaScript);
    }

    // 2. Optional GA4 (loads ONLY if GA_MEASUREMENT_ID is set in Vercel Environment Variables)
    if (typeof fetch === 'function') {
      fetch('/api/security-config', { method: 'GET', credentials: 'same-origin' })
        .then((r) => (r.ok ? r.json() : null))
        .then((cfg) => {
          const gaId = cfg && typeof cfg.gaMeasurementId === 'string' ? cfg.gaMeasurementId.trim() : '';
          if (!/^G-[A-Z0-9]{6,16}$/i.test(gaId)) return;
          if (document.querySelector('script[data-mq-ga4]')) return;
          window.dataLayer = window.dataLayer || [];
          window.gtag = function () { window.dataLayer.push(arguments); };
          window.gtag('js', new Date());
          window.gtag('config', gaId, { anonymize_ip: true });
          const gs = document.createElement('script');
          gs.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
          gs.async = true;
          gs.setAttribute('data-mq-ga4', '1');
          document.head.appendChild(gs);
        })
        .catch(() => {});
    }
  }

  function buildCookieBanner() {
    let banner = document.getElementById('mq-cookie-banner');
    if (banner) return banner;

    banner = document.createElement('aside');
    banner.id = 'mq-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie and privacy preferences');
    banner.innerHTML =
      '<p class="mq-ck-eyebrow">Privacy &amp; Cookies &middot; RA 10173</p>' +
      '<p class="mq-ck-text">' +
        'We use essential storage for site functionality and optional privacy-first analytics to improve performance. ' +
        'Review our <a href="/privacy.html">Privacy Policy</a> and <a href="/terms.html">Terms</a>.' +
      '</p>' +
      '<div class="mq-ck-actions">' +
        '<button type="button" class="mq-ck-btn mq-ck-btn--secondary" data-mq-consent="essential">Essential Only</button>' +
        '<button type="button" class="mq-ck-btn mq-ck-btn--primary" data-mq-consent="all">Accept All</button>' +
      '</div>';

    banner.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-mq-consent]') : null;
      if (!btn) return;
      const choice = btn.getAttribute('data-mq-consent');
      saveConsent(choice);
      banner.classList.remove('is-visible');
      if (choice === 'all') bootConsentedAnalytics();
    });

    document.body.appendChild(banner);
    return banner;
  }

  function initCookieConsent() {
    const existing = readConsent();
    window.openMediqCookiePreferences = function () {
      const banner = buildCookieBanner();
      requestAnimationFrame(() => banner.classList.add('is-visible'));
    };
    if (existing === 'all') {
      bootConsentedAnalytics();
      return;
    }
    if (existing === 'essential') {
      return;
    }
    setTimeout(() => {
      if (!readConsent()) {
        const banner = buildCookieBanner();
        requestAnimationFrame(() => banner.classList.add('is-visible'));
      }
    }, 1400);
  }

  function initPrimaryFloatingCta() {
    if (document.getElementById('mq-primary-cta')) return;
    const cta = document.createElement('a');
    cta.id = 'mq-primary-cta';
    cta.href = '#contact';
    cta.setAttribute('aria-label', 'Request an inquiry or product quote');
    cta.innerHTML =
      '<span class="mq-cta-dot" aria-hidden="true"></span>' +
      '<span>Request Inquiry</span>' +
      '<span aria-hidden="true">&rarr;</span>';

    cta.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof window.navigateToSection === 'function') {
        window.navigateToSection('#contact');
      } else {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
    document.body.appendChild(cta);

    const heroEl = document.getElementById('hero');
    const contactEl = document.getElementById('contact');
    const footerEl = document.getElementById('site-footer');

    function syncCtaVisibility() {
      const simOpen = document.getElementById('mediq-vision-sim-modal')?.classList.contains('is-open');
      const brochureOpen = document.getElementById('brochure-modal')?.classList.contains('opacity-100');
      const bannerOpen = document.getElementById('mq-cookie-banner')?.classList.contains('is-visible');
      const isMobile = window.innerWidth < 1024;
      if (simOpen || brochureOpen || (isMobile && bannerOpen)) {
        cta.classList.remove('is-visible');
        return;
      }

      const sy = window.scrollY;
      const vh = window.innerHeight || 800;
      const inHero = heroEl ? sy < Math.max(120, heroEl.offsetHeight * 0.55) : sy < 200;
      const contactTop = contactEl ? contactEl.offsetTop - vh * 0.45 : Infinity;
      const footerTop = footerEl ? footerEl.offsetTop - vh * 0.85 : Infinity;
      const inContactOrFooter = sy >= Math.min(contactTop, footerTop);

      cta.classList.toggle('is-visible', !inHero && !inContactOrFooter);
    }

    window.addEventListener('scroll', syncCtaVisibility, { passive: true });
    window.addEventListener('resize', syncCtaVisibility, { passive: true });
    const mo = new MutationObserver(syncCtaVisibility);
    const simModal = document.getElementById('mediq-vision-sim-modal');
    const brochureModal = document.getElementById('brochure-modal');
    if (simModal) mo.observe(simModal, { attributes: true, attributeFilter: ['class'] });
    if (brochureModal) mo.observe(brochureModal, { attributes: true, attributeFilter: ['class'] });
    setTimeout(syncCtaVisibility, 600);
  }

  // Eliminate broken #top / #news anchors and route locked #about footer Privacy link cleanly
  function initAnchorAndLegalGuards() {
    document.addEventListener('click', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!link) return;
      const href = (link.getAttribute('href') || '').trim();

      if (href === '#top') {
        e.preventDefault();
        if (typeof window.navigateToSection === 'function') window.navigateToSection('#hero');
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (href === '#news') {
        e.preventDefault();
        if (typeof window.navigateToSection === 'function') window.navigateToSection('#activities');
        else document.getElementById('activities')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      // Route locked #about footer "Privacy Policy" link directly to /privacy.html
      if (href === '#contact' && link.closest('#about footer') && /privacy\s+policy/i.test(link.textContent || '')) {
        e.preventDefault();
        window.location.href = '/privacy.html';
      }
    });
  }

  // Accessible inline aria-invalid feedback on #quote-form fields
  function initFormAriaValidation() {
    const form = document.getElementById('quote-form');
    if (!form) return;
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const fields = ['inq-name', 'inq-clinic', 'inq-email'];

    function checkField(el) {
      if (!el) return true;
      const val = el.value.trim();
      let valid = val.length >= 2;
      if (el.id === 'inq-email') valid = emailRe.test(val) && val.length <= 160;
      el.setAttribute('aria-invalid', valid ? 'false' : 'true');
      return valid;
    }

    fields.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('blur', () => {
        if (el.value.trim().length > 0) checkField(el);
      });
      el.addEventListener('input', () => {
        if (el.getAttribute('aria-invalid') === 'true') checkField(el);
      });
    });

    form.addEventListener('submit', () => {
      fields.forEach((id) => checkField(document.getElementById(id)));
    }, true);
  }

  function boot() {
    injectLaunchStyles();
    initAnchorAndLegalGuards();
    initFormAriaValidation();
    initCookieConsent();
    initPrimaryFloatingCta();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
