/**
 * Smart Agriculture Assistant - Reusable Smart Back Button Navigation Component
 * Provides consistent application-aware Back navigation across all subpages.
 * Automatically tracks valid internal routes (ignoring language switches, theme toggles & external origins).
 */
(function (window, document) {
  'use strict';

  const HISTORY_KEY = 'smartAgri_navStack_v1';
  const MAX_STACK = 25;

  function normalizePath(urlStr) {
    try {
      const u = new URL(urlStr || window.location.href, window.location.origin);
      if (u.origin !== window.location.origin) return null;
      return u.pathname;
    } catch (_) {
      return null;
    }
  }

  function isAuthRoute(pathname) {
    return /\/pages\/(login|register)\.html$/i.test(pathname || '');
  }

  function isHomepage(pathname) {
    return !pathname || pathname === '/' || /\/index\.html$/i.test(pathname);
  }

  function isAuthenticated() {
    try {
      return Boolean(window.AuthService && typeof window.AuthService.isAuthenticated === 'function' && window.AuthService.isAuthenticated());
    } catch (_) {
      return false;
    }
  }

  function readStack() {
    try {
      const raw = sessionStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeStack(stack) {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(stack.slice(-MAX_STACK)));
    } catch (_) {}
  }

  function recordCurrentVisit() {
    const path = normalizePath(window.location.href);
    if (!path) return;
    const stack = readStack();
    if (stack[stack.length - 1] !== path) {
      stack.push(path);
      writeStack(stack);
    }
  }

  // Logical parent fallback destinations when no internal previous route exists (e.g. direct URL load)
  function getLogicalFallback(currentPath) {
    const inPages = /\/pages\//i.test(currentPath);
    const homeHref = inPages ? '../index.html' : 'index.html';

    if (/\/pages\/test-crop\.html$/i.test(currentPath)) {
      return 'crop-recommendation.html';
    }
    if (/\/pages\/test-fertilizer-api\.html$/i.test(currentPath)) {
      return 'fertilizer-recommendation.html';
    }
    if (/\/pages\/(login|register|dashboard)\.html$/i.test(currentPath)) {
      return homeHref;
    }
    if (inPages) {
      return isAuthenticated() ? 'dashboard.html' : '../index.html#features';
    }
    return homeHref;
  }

  function resolveBackTarget() {
    const curPath = normalizePath(window.location.href);
    const stack = readStack();
    const loggedIn = isAuthenticated();

    // Pop current path and inspect prior valid internal routes
    const candidates = stack.slice(0, -1).reverse();
    for (const candidate of candidates) {
      if (!candidate || candidate === curPath) continue;
      // Avoid bouncing logged-in users back to expired/completed login or registration pages
      if (loggedIn && isAuthRoute(candidate)) continue;
      // Convert pathname back to safe relative path for current location
      if (/\/pages\//i.test(curPath)) {
        if (isHomepage(candidate)) return '../index.html';
        return candidate.startsWith('/') ? candidate : '/' + candidate;
      }
      return candidate;
    }

    // Check same-origin document.referrer if available
    if (document.referrer) {
      const refPath = normalizePath(document.referrer);
      if (refPath && refPath !== curPath && !(loggedIn && isAuthRoute(refPath))) {
        return refPath;
      }
    }

    return getLogicalFallback(curPath);
  }

  function goBack() {
    // Close active modal first if one is open on page
    const activeModal = document.querySelector('.auth-modal-backdrop.active, .video-modal.active');
    if (activeModal) {
      activeModal.classList.remove('active');
      if (activeModal.style.display === 'block') activeModal.style.display = 'none';
    }

    const target = resolveBackTarget();

    // Remove current route from stack before navigating back
    const curPath = normalizePath(window.location.href);
    const stack = readStack();
    if (stack[stack.length - 1] === curPath) {
      stack.pop();
      writeStack(stack);
    }

    window.location.href = target;
  }

  function getBackLabel() {
    if (window.AgriI18n && typeof window.AgriI18n.t === 'function') {
      return window.AgriI18n.t('common.back') || 'Back';
    }
    return 'Back';
  }

  function getBackAria() {
    if (window.AgriI18n && typeof window.AgriI18n.t === 'function') {
      return window.AgriI18n.t('common.backAria') || 'Go back to previous page';
    }
    return 'Go back to previous page';
  }

  function mountBackButton() {
    const path = normalizePath(window.location.href);
    // Homepage NEVER shows Back Button
    if (isHomepage(path)) return;

    // Remove any legacy inline back buttons to prevent duplicates
    document.querySelectorAll('.back-btn').forEach((legacy) => {
      if (!legacy.classList.contains('smart-back-btn')) {
        legacy.remove();
      }
    });

    if (document.getElementById('smartBackBtn')) {
      updateBackButtonLabel();
      return;
    }

    // Determine best mount target near top-left of main content below header
    const container = document.createElement('div');
    container.className = 'smart-back-bar';
    const isDark = document.body.classList.contains('dark-mode');
    container.innerHTML = `
      <button type="button" id="smartBackBtn" class="smart-back-btn" aria-label="${getBackAria()}">
        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
        <span class="smart-back-label">${getBackLabel()}</span>
      </button>
    `;

    const authCard = document.querySelector('.auth-page-wrapper .auth-card-container');
    const subpageHero = document.querySelector('.subpage-banner .container, .subpage-hero .container');
    const dashMain = document.querySelector('.dashboard-main');
    const mainEl = document.querySelector('main');
    const legacyContainer = document.querySelector('.fertilizer-container, .soil-container, .pest-container, .yield-container, .loan-container, .training-container, .container');

    if (subpageHero) {
      subpageHero.insertBefore(container, subpageHero.firstChild);
    } else if (authCard) {
      authCard.parentElement.insertBefore(container, authCard);
      container.classList.add('smart-back-bar--auth');
    } else if (dashMain) {
      dashMain.insertBefore(container, dashMain.firstChild);
      container.classList.add('smart-back-bar--dash');
    } else if (mainEl) {
      mainEl.insertBefore(container, mainEl.firstChild);
    } else if (legacyContainer) {
      legacyContainer.insertBefore(container, legacyContainer.firstChild);
    } else {
      document.body.insertBefore(container, document.body.firstChild);
    }

    const btn = document.getElementById('smartBackBtn');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        goBack();
      });
    }
    if (window.AgriI18n && typeof window.AgriI18n.ensureLanguageDropdowns === 'function') {
      window.AgriI18n.ensureLanguageDropdowns();
    }
    void isDark;
  }

  function updateBackButtonLabel() {
    const btn = document.getElementById('smartBackBtn');
    if (!btn) return;
    const lbl = btn.querySelector('.smart-back-label');
    if (lbl) lbl.textContent = getBackLabel();
    btn.setAttribute('aria-label', getBackAria());
  }

  recordCurrentVisit();

  window.AgriBackNav = {
    goBack,
    mountBackButton,
    updateBackButtonLabel,
    resolveBackTarget
  };
  // Upgrade legacy global goBack()
  window.goBack = goBack;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountBackButton);
  } else {
    mountBackButton();
  }

  window.addEventListener('languageChanged', updateBackButtonLabel);
})(window, document);
