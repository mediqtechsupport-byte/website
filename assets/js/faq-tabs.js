/**
 * MEDIQ Animated FAQ Tabs & Accordion Controller
 * Zero-dependency interactive controller for .mq-faq-section blocks.
 * Preserves 100% static HTML crawlability for Googlebot & AI assistants.
 */
(function initMediqFaqTabs() {
  'use strict';

  function mountSection(section) {
    if (!section || section.dataset.faqMounted === '1') return;
    section.dataset.faqMounted = '1';

    const tabs = Array.from(section.querySelectorAll('.mq-faq-tab[data-faq-tab]'));
    const panels = Array.from(section.querySelectorAll('.mq-faq-panel[data-faq-panel]'));

    function activateTab(key) {
      tabs.forEach((btn) => {
        const active = btn.getAttribute('data-faq-tab') === key;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.setAttribute('tabindex', active ? '0' : '-1');
      });
      panels.forEach((panel) => {
        const match = panel.getAttribute('data-faq-panel') === key;
        if (match) {
          panel.hidden = false;
          // Retrigger subtle upward reveal on category switch
          panel.style.animation = 'none';
          void panel.offsetWidth;
          panel.style.animation = '';
        } else {
          panel.hidden = true;
        }
      });
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-faq-tab');
        if (key) activateTab(key);
      });
      btn.addEventListener('keydown', (e) => {
        const idx = tabs.indexOf(btn);
        if (idx < 0) return;
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        if (nextIdx >= 0) {
          e.preventDefault();
          tabs[nextIdx].focus();
          activateTab(tabs[nextIdx].getAttribute('data-faq-tab'));
        }
      });
    });

    const items = Array.from(section.querySelectorAll('.mq-faq-item'));
    items.forEach((item) => {
      const trigger = item.querySelector('.mq-faq-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const nextOpen = !item.classList.contains('is-open');
        item.classList.toggle('is-open', nextOpen);
        trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });
    });

    // Activate initial selected tab cleanly
    const initial = tabs.find((t) => t.classList.contains('is-active')) || tabs[0];
    if (initial) activateTab(initial.getAttribute('data-faq-tab'));
  }

  function boot() {
    document.querySelectorAll('.mq-faq-section').forEach(mountSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
