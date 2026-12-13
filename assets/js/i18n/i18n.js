/**
 * Smart Agriculture Assistant - Unified Global Internationalization (i18n) Runtime
 * Supported Languages: English ('en'), Marathi ('mr'), Hindi ('hi')
 * Single source of truth across static markup, forms, alerts, navigation & dynamic API data.
 */
(function (window, document) {
  'use strict';

  const SUPPORTED_LOCALES = ['en', 'mr', 'hi'];
  const LANG_STORAGE_KEY = 'preferredLanguage';
  const NATIVE_LABELS = {
    en: 'English',
    mr: 'मराठी',
    hi: 'हिन्दी'
  };

  // Safe locale normalization & automatic Kannada ('kn') -> English ('en') migration
  function resolveValidLocale(raw) {
    if (!raw || typeof raw !== 'string') return 'en';
    const clean = raw.trim().toLowerCase().split('-')[0];
    if (SUPPORTED_LOCALES.includes(clean)) return clean;
    return 'en';
  }

  function migrateStoredPreferences() {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored !== null) {
        const resolved = resolveValidLocale(stored);
        if (resolved !== stored) {
          localStorage.setItem(LANG_STORAGE_KEY, resolved);
        }
      }
      // Also safely migrate saved user profile preference if it holds 'kn' or unsupported locale
      for (const store of [localStorage, sessionStorage]) {
        const userJson = store.getItem('smartAgriUser');
        if (userJson) {
          try {
            const user = JSON.parse(userJson);
            if (user && user.preferredLanguage && !SUPPORTED_LOCALES.includes(user.preferredLanguage)) {
              user.preferredLanguage = 'en';
              store.setItem('smartAgriUser', JSON.stringify(user));
            }
          } catch (_) {}
        }
      }
    } catch (_) {}
  }

  migrateStoredPreferences();

  let initialLang = 'en';
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved) {
      initialLang = resolveValidLocale(saved);
    } else {
      localStorage.setItem(LANG_STORAGE_KEY, 'en');
    }
  } catch (_) {}

  // Set document language immediately to avoid flash of wrong font/lang
  if (document.documentElement) {
    document.documentElement.lang = initialLang;
  }

  function norm(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
  }

  function getBundles() {
    return {
      locales: window.AGRI_LOCALES || { en: {}, mr: {}, hi: {} },
      sourceMap: window.AGRI_SOURCE_KEY_MAP || {}
    };
  }

  // Lookup dot-notation key in current locale (with English fallback, never leaking raw key)
  function t(key, vars = {}, langOverride = null) {
    const lang = langOverride ? resolveValidLocale(langOverride) : currentLang;
    const { locales } = getBundles();
    let val = (locales[lang] && locales[lang][key]) || (locales.en && locales.en[key]);
    if (typeof val !== 'string') {
      // Last-resort human readable fallback derived only if key missing
      return vars && typeof vars.fallback === 'string' ? vars.fallback : '';
    }
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach((vKey) => {
        if (vKey !== 'fallback') {
          val = val.replace(new RegExp(`\\{${vKey}\\}`, 'g'), String(vars[vKey]));
        }
      });
    }
    return val;
  }

  // Pre-build additional normalized lookup helpers for dynamic patterns & bilingual strings
  const LEADING_EMOJI_RE = /^([\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*)/u;
  const TRAILING_MIXED_PARENS_RE = /\s*\([^)]*[\u0900-\u097F\u0C80-\u0CFF][^)]*\)\s*$/g;

  // Map extra English aliases (legacy strings & stripped mixed labels -> canonical translation keys)
  const EXTRA_ALIASES = {
    'Secure Access • शेतकरी प्रवेश': 'authentication.loginBadge',
    'Farmer Onboarding • शेतकरी नोंदणी': 'authentication.regBadge',
    '(Optional)': 'common.optional',
    'Welcome Back Farmer': 'authentication.loginHeading',
    'Smart Agriculture Assistant | स्मार्ट कृषी सहाय्यक - AI Farming Platform': 'home.pageTitle',
    'Farmer Login | शेतकरी लॉगिन - Smart Agriculture Assistant': 'authentication.loginTitle',
    'Farmer Registration | शेतकरी नोंदणी - Smart Agriculture Assistant': 'authentication.registerTitle',
    'Crop Recommendation - Smart Agriculture Assistant | पीक शिफारस': 'crop.cropPageTitle',
    'Plant Disease Detection - Smart Agriculture Assistant | पीक रोग निदान': 'disease.diagPageTitle',
    'Crop Pest Identification & Management - Smart Agriculture Assistant | कीड नियंत्रण': 'disease.pestPageTitle',
    'Soil Health Analysis & IoT Monitoring - Smart Agriculture Assistant | माती परीक्षण': 'crop.soilPageTitle',
    'Fertilizer Recommendation - Smart Agriculture Assistant | खत शिफारस': 'crop.fertPageTitle',
    'Crop Harvest Yield Prediction - Smart Agriculture Assistant | उत्पन्न अंदाज': 'crop.yieldPageTitle',
    'Agricultural Weather Forecast - Smart Agriculture Assistant | हवामान अंदाज': 'weather.pageTitle',
    'Mandi Market Prices - Smart Agriculture Assistant | बाजार भाव': 'market.marketPageTitle',
    'Government Agricultural Schemes & Subsidies - Smart Agriculture Assistant | शासकीय योजना': 'market.subsidiesPageTitle',
    'Kisan Agriculture Loan EMI Calculator - Smart Agriculture Assistant | कृषी कर्ज कॅल्क्युलेटर': 'market.loanPageTitle',
    'AI Farming Assistant & Expert Consultation - Smart Agriculture Assistant | तज्ञांशी संवाद': 'contact.expertPageTitle',
    'Farmer Video Tutorials & Training - Smart Agriculture Assistant | शेती प्रशिक्षण व्हिडिओ': 'contact.videosPageTitle',
    'Find Nearby Krushi Kendra & Fertilizer Stores - Smart Agriculture Assistant | कृषी केंद्र शोधा': 'market.storesPageTitle',
    'Test Crop Recommendation': 'crop.testCropTitle',
    'Test Fertilizer API': 'crop.testFertTitle',
    'Smart Agriculture Assistant - स्मार्ट कृषी सहाय्यक': 'common.brandTitle',
    'होय! (Yes). Smart Agriculture Assistant is fully localized in Marathi (मराठी) as well as Hindi and English. Click the language button in the header or the language section on this page to toggle instantly.': 'home.faq5A',
    'नमस्कार! मी तुमचा Smart Farm AI Assistant आहे. तुमच्या शेताबद्दल काय जाणून घ्यायचे आहे?': 'dashboard.aiWelcomeBubble',
    'नमस्कार शेतकरी बंधूंनो! (Hello!)': 'contact.chatGreeting',
    '● Online • Speaks Marathi, Hindi, English': 'contact.specialistOnline',
    'Available in English, मराठी and हिन्दी': 'home.heroChip2Desc',
    'Login to Farm Dashboard (लॉगिन करा)': 'authentication.loginSubmit',
    'Create Free Farmer Account (नवीन नोंदणी करा)': 'authentication.createFreeFarmer',
    'Open Multi-Step Registration (नोंदणी करा)': 'authentication.openMultiStepReg',
    'Complete Registration (नोंदणी पूर्ण करा)': 'authentication.completeRegBtn',
    'Login here (येथे लॉगिन करा)': 'authentication.loginHere',
    '← Back to Home': 'common.backToHome',
    'Back to Home': 'common.backToHome',
    'Go Home': 'navigation.goHome',
    'Gov Schemes': 'navigation.govSchemes',
    'Rice (ಭತ್ತ / चावल / तांदूळ)': 'domain.crops.rice',
    'Rice (तांदूळ / भात)': 'domain.crops.rice',
    'Paddy / Rice (भात)': 'domain.crops.rice',
    'Wheat (ಗೋಧಿ / गेहूं / गहू)': 'domain.crops.wheat',
    'Wheat (गहू)': 'domain.crops.wheat',
    'Maize (ಮೆಕ್ಕೆಜೋಳ / मक्का / मका)': 'domain.crops.maize',
    'Cotton (ಹತ್ತಿ / कपास / कापूस)': 'domain.crops.cotton',
    'Cotton (कापूस)': 'domain.crops.cotton',
    'Sugarcane (ಕಬ್ಬು / गन्ना / ऊस)': 'domain.crops.sugarcane',
    'Sugarcane (ऊस)': 'domain.crops.sugarcane',
    'Tomato (ಟೊಮೇಟೊ / टमाटर / टोमॅटो)': 'domain.crops.tomato',
    'Tomato (टोमॅटो)': 'domain.crops.tomato',
    'Soybean (सोयाबीन)': 'domain.crops.soybean',
    'Onion (कांदा)': 'domain.crops.onion',
    'Onion (ಈರುಳ್ಳಿ / प्याज / कांदा)': 'domain.crops.onion',
    'Potato (ಆಲೂಗಡ್ಡೆ / आलू / बटाटा)': 'domain.crops.potato',
    'Chili (ಮೆಣಸಿನಕಾಯಿ / मिर्च / मिरची)': 'domain.crops.chili',
    'Chili (मिरची)': 'domain.crops.chili',
    'Brinjal (ಬದನೆಕಾಯಿ / बैंगन / वांगी)': 'domain.crops.brinjal',
    'Cabbage (ಎಲೆಕೋಸು / पत्तागोभी / कोबी)': 'domain.crops.cabbage',
    'Cauliflower (ಹೂಕೋಸು / फूलगोभी / फ्लॉवर)': 'domain.crops.cauliflower',
    'ऊस (Sugarcane)': 'domain.crops.sugarcane',
    'कापूस (Cotton)': 'domain.crops.cotton',
    'सोयाबीन (Soybean)': 'domain.crops.soybean',
    'कांदा (Onion)': 'domain.crops.onion',
    'गहू (Wheat)': 'domain.crops.wheat',
    'भात (Rice / Paddy)': 'domain.crops.rice',
    'मका (Maize)': 'domain.crops.maize',
    'टोमॅटो (Tomato)': 'domain.crops.tomato',
    'डाळिंब (Pomegranate)': 'domain.crops.pomegranate',
    'द्राक्षे (Grapes)': 'domain.crops.grapes',
    'हळद (Turmeric)': 'domain.crops.turmeric',
    'हरभरा (Gram / Harbara)': 'domain.crops.chickpea',
    'केळी (Banana)': 'domain.crops.banana',
    'भुईमूग (Groundnut)': 'domain.crops.groundnut',
    'Black Soil (काळी माती / Regur)': 'domain.soils.black',
    'Black Soil (काळी / रेगुर माती)': 'domain.soils.black',
    'Loamy Soil (लोमी / सुपीक माती)': 'domain.soils.loamy',
    'Other / Mixed (इतर)': 'domain.soils.otherMixed',
    'Other / इतर': 'authentication.userOther',
    'Select Soil Type (पर्यायी)': 'authentication.selectSoilType',
    'Select Irrigation Type (पर्यायी)': 'authentication.selectIrrigation',
    'Select Experience (पर्यायी)': 'authentication.selectExperience',
    'Less than 1 year (< १ वर्ष)': 'domain.experience.lt1',
    '1–5 years (१–५ वर्षे)': 'domain.experience.y1_5',
    '5–10 years (५–१० वर्षे)': 'domain.experience.y5_10',
    'More than 10 years (१० वर्षांपेक्षा जास्त)': 'domain.experience.gt10',
    'Other Crop / इतर पीक (e.g. Ginger, Papaya)': 'authentication.customCropPh',
    'मराठी (Marathi)': 'common.langNameMr',
    'हिन्दी (Hindi)': 'common.langNameHi',
    'English (इंग्रजी)': 'common.langNameEn',
    '🌾 Rice': 'domain.crops.rice',
    '🍅 Tomato': 'domain.crops.tomato',
    '🌿 Cotton': 'domain.crops.cotton',
    '🎋 Sugarcane': 'domain.crops.sugarcane',
    '🌾 Rice Weather Advisory': 'domain.extra.Rice Weather Advisory',
    '🍅 Tomato Weather Advisory': 'domain.extra.Tomato Weather Advisory',
    '🌿 Cotton Weather Advisory': 'domain.extra.Cotton Weather Advisory',
    '🎋 Sugarcane Weather Advisory': 'domain.extra.Sugarcane Weather Advisory',
    '🌾 Crop Disease': 'home.aiChatQ1',
    '💰 Mandi Prices': 'home.aiChatQ2',
    '🌤️ Weather Info': 'home.aiChatQ3',
    '🧪 Fertilizer': 'home.aiChatQ4',
    'Rice': 'domain.crops.rice',
    'Wheat': 'domain.crops.wheat',
    'Maize': 'domain.crops.maize',
    'Cotton': 'domain.crops.cotton',
    'Sugarcane': 'domain.crops.sugarcane',
    'Soybean': 'domain.crops.soybean',
    'Onion': 'domain.crops.onion',
    'Potato': 'domain.crops.potato',
    'Tomato': 'domain.crops.tomato',
    'Turmeric': 'domain.crops.turmeric',
    'Groundnut': 'domain.crops.groundnut',
    'Chilli': 'domain.crops.chili'
  };

  function resolveKeyBySource(rawText) {
    const n = norm(rawText);
    if (!n) return null;
    if (EXTRA_ALIASES[n]) return EXTRA_ALIASES[n];
    const { sourceMap } = getBundles();
    if (sourceMap[n]) return sourceMap[n];

    // Try stripping mixed parenthetical or leading emoji
    const noParens = norm(n.replace(TRAILING_MIXED_PARENS_RE, ''));
    if (EXTRA_ALIASES[noParens]) return EXTRA_ALIASES[noParens];
    if (sourceMap[noParens]) return sourceMap[noParens];

    const noEmoji = norm(n.replace(LEADING_EMOJI_RE, ''));
    if (noEmoji && noEmoji !== n) {
      if (EXTRA_ALIASES[noEmoji]) return EXTRA_ALIASES[noEmoji];
      if (sourceMap[noEmoji]) return sourceMap[noEmoji];
    }
    return null;
  }

  // Dynamic pattern translator for composite strings (cities, rainfall, views, steps, copyright, etc.)
  function translateDynamicPattern(origText, targetLang) {
    const n = norm(origText);
    if (!n) return null;

    const { locales } = getBundles();
    const dict = locales[targetLang] || {};

    // Check explicit dynamic domain maps (cities, states, districts, crops)
    const cityKey = `domain.cities.${n}`;
    if (dict[cityKey]) return dict[cityKey];
    const stateKey = `domain.states.${n}`;
    if (dict[stateKey]) return dict[stateKey];
    const distName = n.replace(TRAILING_MIXED_PARENS_RE, '').trim();
    if (dict[`domain.districts.${distName}`]) return dict[`domain.districts.${distName}`];
    if (dict[`domain.states.${distName}`]) return dict[`domain.states.${distName}`];

    // City with icon prefix ("📍 Bangalore", "🏛️ Karnataka")
    if (n.startsWith('📍 ')) {
      const rest = n.slice(2).trim();
      if (dict[`domain.cities.${rest}`]) return `📍 ${dict[`domain.cities.${rest}`]}`;
    }
    if (n.startsWith('🏛️ ')) {
      const rest = n.slice(3).trim();
      if (dict[`domain.states.${rest}`]) return `🏛️ ${dict[`domain.states.${rest}`]}`;
    }

    // "Current Weather - <City>"
    const curMatch = n.match(/^Current Weather - (.+)$/);
    if (curMatch) {
      const parts = curMatch[1].split(',').map((s) => {
        const p = s.trim();
        return dict[`domain.cities.${p}`] || dict[`domain.states.${p}`] || p;
      });
      return t('weather.currentWeatherCity', { city: parts.join(', ') }, targetLang);
    }

    // "Step X of 4 • ..."
    const stepMatch = n.match(/^Step (\d) of 4/);
    if (stepMatch) {
      const sNum = stepMatch[1];
      if (targetLang === 'mr') return `टप्पा ${toDevanagariDigits(sNum)} / ४`;
      if (targetLang === 'hi') return `चरण ${toDevanagariDigits(sNum)} / ४`;
      return `Step ${sNum} of 4`;
    }

    // "Rain: 15mm"
    const rainMatch = n.match(/^Rain:\s*(\d+)\s*mm$/i);
    if (rainMatch) {
      if (targetLang === 'mr') return `पाऊस: ${rainMatch[1]} मिमी`;
      if (targetLang === 'hi') return `वर्षा: ${rainMatch[1]} मिमी`;
      return `Rain: ${rainMatch[1]}mm`;
    }

    // "12.5K views"
    const viewsMatch = n.match(/^([\d.]+K?)\s+views$/i);
    if (viewsMatch) {
      if (targetLang === 'mr') return `${viewsMatch[1]} वेळा पाहिले`;
      if (targetLang === 'hi') return `${viewsMatch[1]} बार देखा गया`;
      return `${viewsMatch[1]} views`;
    }

    // "8 days"
    const daysMatch = n.match(/^(\d+)\s+days$/i);
    if (daysMatch) {
      if (targetLang === 'mr') return `${daysMatch[1]} दिवस`;
      if (targetLang === 'hi') return `${daysMatch[1]} दिन`;
      return `${daysMatch[1]} days`;
    }

    // "5 km", "10 km"
    const kmMatch = n.match(/^(\d+)\s+km$/i);
    if (kmMatch) {
      return `${kmMatch[1]} ${t('common.unitKm', {}, targetLang)}`;
    }

    // "Valid until: ..."
    if (n.startsWith('Valid until:')) {
      const datePart = n.replace('Valid until:', '').trim();
      if (targetLang === 'mr') return `वैध दिनांक: ${datePart}`;
      if (targetLang === 'hi') return `वैध तिथि: ${datePart}`;
      return n;
    }

    // Benchmark table units ("< 280 kg/ha", "280 - 560 kg/ha", "250.0 kg/ha")
    if (n.endsWith('kg/ha')) {
      return n.replace('kg/ha', t('common.unitKgHa', {}, targetLang));
    }
    if (n === '0 quintals' || /^\d+(\.\d+)?\s+quintals$/i.test(n)) {
      if (targetLang === 'mr') return n.replace(/quintals/i, 'क्विंटल');
      if (targetLang === 'hi') return n.replace(/quintals/i, 'क्विंटल');
      return n;
    }

    // "© 2026 Smart Agriculture Assistant (स्मार्ट कृषी सहाय्यक). All rights reserved."
    if (n.includes('All rights reserved') && n.includes('Smart Agriculture Assistant')) {
      return t('common.copyrightAll', {}, targetLang);
    }

    // "0 stores found"
    const storeMatch = n.match(/^(\d+)\s+stores found$/i);
    if (storeMatch) {
      if (targetLang === 'mr') return `${storeMatch[1]} दुकाने आढळली`;
      if (targetLang === 'hi') return `${storeMatch[1]} दुकानें मिलीं`;
      return n;
    }

    // "₹50,000/ha" or "₹6,000/year"
    if (n === '₹50,000/ha') {
      if (targetLang === 'mr') return '₹५०,०००/हेक्टर';
      if (targetLang === 'hi') return '₹५०,०००/हेक्टेयर';
      return n;
    }
    if (n === '₹6,000/year') {
      if (targetLang === 'mr') return '₹६,०००/वर्ष';
      if (targetLang === 'hi') return '₹६,०००/वर्ष';
      return n;
    }
    if (n === '₹15,000 Cr') {
      if (targetLang === 'mr') return '₹१५,००० कोटी';
      if (targetLang === 'hi') return '₹१५,००० करोड़';
      return n;
    }
    if (n === '2.5L+') {
      if (targetLang === 'mr') return '२.५ लाख+';
      if (targetLang === 'hi') return '२.५ लाख+';
      return n;
    }

    return null;
  }

  function toDevanagariDigits(str) {
    const map = { '0': '०', '1': '१', '2': '२', '3': '३', '4': '४', '5': '५', '6': '६', '7': '७', '8': '८', '9': '९' };
    return String(str).replace(/[0-9]/g, (d) => map[d]);
  }

  let currentLang = initialLang;
  let dropdownMenuKeyboardBound = false;
  let isApplying = false;
  let observerRaf = null;
  const pendingRoots = new Set();

  function scheduleSubtreeTranslate(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.closest && node.closest('.lang-dropdown-menu, #toastContainer, .smart-back-bar')) return;
    pendingRoots.add(node);
    if (observerRaf) return;
    observerRaf = window.requestAnimationFrame(() => {
      observerRaf = null;
      const targets = Array.from(pendingRoots);
      pendingRoots.clear();
      targets.forEach((tNode) => {
        if (document.body && document.body.contains(tNode)) {
          applyTranslations(tNode);
        }
      });
    });
  }

  let domObserver = null;

  function startDynamicObserver() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    domObserver = new MutationObserver((mutations) => {
      if (isApplying || currentLang === 'en') return;
      for (const m of mutations) {
        if (m.type === 'childList' && m.addedNodes.length > 0) {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1) scheduleSubtreeTranslate(n);
          });
        }
      }
    });
    domObserver.observe(document.body, { childList: true, subtree: true });
  }

  // Preserve leading icon element if an anchor/button only contains <i> + text
  function setLeafElementText(el, translatedText) {
    if (!translatedText) return;
    const childElements = Array.from(el.children);
    if (childElements.length === 0) {
      el.textContent = translatedText;
      return;
    }
    // Check if children are purely decorative icons / required asterisk / spans already handled separately
    const hasOnlyIcons = childElements.every((c) => c.tagName === 'I' || c.classList.contains('required-star'));
    if (hasOnlyIcons) {
      // Find first meaningful text node and update it, clearing duplicate trailing text nodes
      let textUpdated = false;
      const nodes = Array.from(el.childNodes);
      nodes.forEach((node) => {
        if (node.nodeType === 3) {
          const stripped = norm(node.nodeValue);
          if (stripped && !textUpdated) {
            // Preserve surrounding whitespace spacing around icon
            const leadingSpace = /^\s/.test(node.nodeValue) ? ' ' : '';
            const trailingSpace = /\s$/.test(node.nodeValue) && !leadingSpace ? ' ' : '';
            node.nodeValue = `${leadingSpace}${translatedText}${trailingSpace}`;
            textUpdated = true;
          } else if (stripped) {
            node.nodeValue = '';
          }
        }
      });
    }
  }

  /**
   * Standardize EVERY page header language dropdown to contain strictly [en, mr, hi]
   * and inject one cleanly on pages like login.html and dashboard.html where missing.
   */
  function ensureLanguageDropdowns() {
    const makeMenuHtml = () => SUPPORTED_LOCALES.map((code) => {
      const isActive = code === currentLang;
      return `<button type="button" class="lang-option-btn${isActive ? ' active' : ''}" data-lang="${code}" role="menuitemradio" aria-checked="${isActive}"><span>${NATIVE_LABELS[code]}</span>${isActive ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : ''}</button>`;
    }).join('');

    // Inject wrapper into login.html header (.header-actions) if missing
    const headerActions = document.querySelector('.site-header .header-actions');
    if (headerActions && !headerActions.querySelector('.lang-dropdown-wrapper')) {
      const wrapper = document.createElement('div');
      wrapper.className = 'lang-dropdown-wrapper';
      wrapper.innerHTML = `
        <button type="button" class="lang-select-btn" id="langSelectBtn" aria-haspopup="menu" aria-expanded="false" title="${t('common.changeLanguage')}">
          <i class="fa-solid fa-globe" style="color: var(--primary);" aria-hidden="true"></i>
          <span id="currentLangLabel">${NATIVE_LABELS[currentLang]}</span>
          <i class="fa-solid fa-chevron-down" style="font-size: 0.65em; opacity: 0.7;" aria-hidden="true"></i>
        </button>
        <div class="lang-dropdown-menu" id="langDropdownMenu" role="menu"></div>
      `;
      headerActions.insertBefore(wrapper, headerActions.firstChild);
    }

    // Inject wrapper into dashboard.html header (.dash-header-right) if missing
    const dashHeaderRight = document.querySelector('.dash-header .dash-header-right');
    if (dashHeaderRight && !dashHeaderRight.querySelector('.lang-dropdown-wrapper')) {
      const wrapper = document.createElement('div');
      wrapper.className = 'lang-dropdown-wrapper';
      wrapper.innerHTML = `
        <button type="button" class="lang-select-btn" id="langSelectBtn" aria-haspopup="menu" aria-expanded="false" title="${t('common.changeLanguage')}" style="background: var(--bg-card); border: 1.5px solid var(--border); padding: 7px 12px; border-radius: 999px; font-size: 0.84rem; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; color: var(--text-main);">
          <i class="fa-solid fa-globe" style="color: var(--primary);" aria-hidden="true"></i>
          <span id="currentLangLabel">${NATIVE_LABELS[currentLang]}</span>
          <i class="fa-solid fa-chevron-down" style="font-size: 0.65em; opacity: 0.7;" aria-hidden="true"></i>
        </button>
        <div class="lang-dropdown-menu" id="langDropdownMenu" role="menu"></div>
      `;
      dashHeaderRight.insertBefore(wrapper, dashHeaderRight.firstChild);
    }

    // Inject compact language dropdown inside .smart-back-bar on standalone utility pages without .site-header/.dash-header
    if (!document.querySelector('.site-header') && !document.querySelector('.dash-header')) {
      const smartBackBar = document.querySelector('.smart-back-bar');
      if (smartBackBar && !smartBackBar.querySelector('.lang-dropdown-wrapper')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'lang-dropdown-wrapper';
        wrapper.innerHTML = `
          <button type="button" class="lang-select-btn" id="langSelectBtn" aria-haspopup="menu" aria-expanded="false" title="${t('common.changeLanguage')}">
            <i class="fa-solid fa-globe" style="color: var(--primary);" aria-hidden="true"></i>
            <span id="currentLangLabel">${NATIVE_LABELS[currentLang]}</span>
            <i class="fa-solid fa-chevron-down" style="font-size: 0.65em; opacity: 0.7;" aria-hidden="true"></i>
          </button>
          <div class="lang-dropdown-menu" id="langDropdownMenu" role="menu"></div>
        `;
        smartBackBar.appendChild(wrapper);
      }
    }

    // Replace all .lang-dropdown-menu contents once strictly with 3 languages, then update active states in place
    document.querySelectorAll('.lang-dropdown-menu').forEach((menu) => {
      menu.setAttribute('aria-label', t('common.changeLanguage'));
      if (menu.dataset.i18nMenuBuilt !== '1') {
        menu.innerHTML = makeMenuHtml();
        menu.dataset.i18nMenuBuilt = '1';
        menu.querySelectorAll('.lang-option-btn').forEach((optBtn) => {
          optBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const code = optBtn.getAttribute('data-lang');
            setLanguage(code);
            closeAllLangDropdowns(true);
          });
        });
      } else {
        menu.querySelectorAll('.lang-option-btn').forEach((optBtn) => {
          const isActive = optBtn.getAttribute('data-lang') === currentLang;
          optBtn.classList.toggle('active', isActive);
          optBtn.setAttribute('aria-checked', String(isActive));
          const chk = optBtn.querySelector('.fa-check');
          if (isActive && !chk) {
            const ic = document.createElement('i');
            ic.className = 'fa-solid fa-check';
            ic.setAttribute('aria-hidden', 'true');
            optBtn.appendChild(ic);
          } else if (!isActive && chk) {
            chk.remove();
          }
        });
      }
    });

    // Ensure currentLangLabel displays native script
    document.querySelectorAll('#currentLangLabel').forEach((el) => {
      el.textContent = NATIVE_LABELS[currentLang];
    });

    // Bind dropdown toggle & keyboard accessibility once per trigger
    document.querySelectorAll('#langSelectBtn').forEach((btn) => {
      if (btn.dataset.i18nBound) return;
      btn.dataset.i18nBound = '1';
      btn.setAttribute('aria-haspopup', 'menu');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = btn.parentElement?.querySelector('.lang-dropdown-menu');
        if (!menu) return;
        const willShow = !menu.classList.contains('show');
        closeAllLangDropdowns(false);
        if (willShow) {
          menu.classList.add('show');
          btn.setAttribute('aria-expanded', 'true');
        }
      });

      btn.addEventListener('keydown', (e) => {
        const menu = btn.parentElement?.querySelector('.lang-dropdown-menu');
        if (!menu) return;
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          if (!menu.classList.contains('show')) {
            e.preventDefault();
            menu.classList.add('show');
            btn.setAttribute('aria-expanded', 'true');
            const firstOpt = menu.querySelector('.lang-option-btn.active') || menu.querySelector('.lang-option-btn');
            if (firstOpt) firstOpt.focus();
          }
        }
      });
    });

    if (!dropdownMenuKeyboardBound) {
      dropdownMenuKeyboardBound = true;
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.lang-dropdown-wrapper')) {
          closeAllLangDropdowns(false);
        }
      });
      document.addEventListener('keydown', (e) => {
        const openMenu = document.querySelector('.lang-dropdown-menu.show');
        if (!openMenu) return;
        const items = Array.from(openMenu.querySelectorAll('.lang-option-btn'));
        const idx = items.indexOf(document.activeElement);
        if (e.key === 'Escape') {
          e.preventDefault();
          closeAllLangDropdowns(true);
        } else if (e.key === 'ArrowDown' && items.length) {
          e.preventDefault();
          items[(idx + 1) % items.length].focus();
        } else if (e.key === 'ArrowUp' && items.length) {
          e.preventDefault();
          items[(idx - 1 + items.length) % items.length].focus();
        } else if (e.key === 'Home' && items.length) {
          e.preventDefault();
          items[0].focus();
        } else if (e.key === 'End' && items.length) {
          e.preventDefault();
          items[items.length - 1].focus();
        }
      });
    }

    // Also remove any Kannada language card if accidentally left anywhere
    document.querySelectorAll('[onclick*="changeLanguage(\'kn\')"], [data-lang="kn"]').forEach((el) => el.remove());
  }

  function closeAllLangDropdowns(restoreFocus) {
    document.querySelectorAll('.lang-dropdown-menu.show').forEach((menu) => {
      menu.classList.remove('show');
      const btn = menu.parentElement?.querySelector('#langSelectBtn');
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        if (restoreFocus) btn.focus();
      }
    });
  }

  /**
   * Apply full-page & dynamic subtree translation cleanly using:
   *  1) Explicit [data-i18n*] keys
   *  2) Snapshot source-key mapping across visible elements, attributes, titles & options
   *  3) Pattern fallback (cities, weather strings, units, steps)
   */
  function applyTranslations(root = document.body) {
    if (!root || isApplying) return;
    isApplying = true;
    try {
    const lang = currentLang;

    // 1. Update HTML lang attribute and global runtime markers
    document.documentElement.lang = lang;
    if (document.body) {
      document.body.dataset.lang = lang;
    }
    window.currentLang = lang;
    window.chatLanguage = lang;

    // 2. Remove redundant second-language sub-labels (e.g. .label-mr, .auth-title-mr, .step-label-mr) to avoid mixed-language UI
    root.querySelectorAll('.label-mr, .auth-title-mr, .step-label-mr').forEach((el) => {
      el.style.display = 'none';
    });

    // 3. Single-language clean header brand & subtitle across header & mobile drawer
    document.querySelectorAll('.header-brand .brand-title, #appTitle').forEach((el) => {
      el.textContent = t('common.brandTitle');
    });
    document.querySelectorAll('.header-brand .brand-subtitle-mr, #appSubtitle').forEach((el) => {
      el.textContent = t('common.brandSubtitle');
    });
    document.querySelectorAll('a.header-brand').forEach((el) => {
      el.setAttribute('title', t('common.brandTitle'));
    });

    // 4. Document <title> translation (snapshot initial title cleanly)
    if (root === document.body) {
      if (!document.documentElement.dataset.i18nTitleOrig) {
        document.documentElement.dataset.i18nTitleOrig = norm(document.title);
      }
      const titleKey = resolveKeyBySource(document.documentElement.dataset.i18nTitleOrig);
      if (titleKey) {
        document.title = t(titleKey);
      }
    }

    // 5. Explicit [data-i18n] attributes
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n'));
      if (val) setLeafElementText(el, val);
    });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-html'));
      if (val) el.innerHTML = val;
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-placeholder'));
      if (val) el.setAttribute('placeholder', val);
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-title'));
      if (val) el.setAttribute('title', val);
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-aria'));
      if (val) el.setAttribute('aria-label', val);
    });
    root.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const val = t(el.getAttribute('data-i18n-alt'));
      if (val) el.setAttribute('alt', val);
    });

    // 6. Special ID bindings for homepage hero / buttons so animations & icons preserve cleanly
    const heroTitle = document.getElementById('heroTitle');
    if (heroTitle) {
      heroTitle.innerHTML = t('home.heroTitleHtml');
    }

    // 7. WeakMap-cached TreeWalker across ALL visible text nodes (covers div, em, strong, mixed inline p, options, badges)
    if (!window.__agriTextNodeCache) window.__agriTextNodeCache = new WeakMap();
    const textCache = window.__agriTextNodeCache;
    const SKIP_TREE_RE = 'SCRIPT, STYLE, NOSCRIPT, CODE, PRE';
    const SKIP_PARENT_CLS = '.lang-dropdown-menu, .lang-select-btn, #currentLangLabel, .brand-subtitle-mr, #appTitle, #heroTitle';

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let txtNode;
    while ((txtNode = walker.nextNode())) {
      const parent = txtNode.parentElement;
      if (!parent) continue;
      if (parent.closest(SKIP_TREE_RE) || parent.closest(SKIP_PARENT_CLS)) continue;
      if (parent.hasAttribute('data-i18n') || parent.hasAttribute('data-i18n-html')) continue;
      if (parent.closest('.lang-card') && (parent.tagName === 'H4' || parent.classList.contains('lang-card-native'))) continue;

      let meta = textCache.get(txtNode);
      if (!meta) {
        const raw = txtNode.nodeValue || '';
        const cleaned = norm(raw);
        if (!cleaned || /^[\d\s.,:%+\-₹/°•]+$/.test(cleaned)) continue;
        const leadSpace = /^\s/.test(raw) ? ' ' : '';
        const trailSpace = /\s$/.test(raw) ? ' ' : '';
        const key = resolveKeyBySource(cleaned);
        meta = { orig: cleaned, key, leadSpace, trailSpace };
        textCache.set(txtNode, meta);
      }

      let targetText = null;
      if (meta.key) {
        targetText = t(meta.key);
      } else {
        const retryKey = resolveKeyBySource(meta.orig);
        if (retryKey) {
          meta.key = retryKey;
          targetText = t(retryKey);
        } else {
          targetText = translateDynamicPattern(meta.orig, lang);
        }
      }

      if (targetText) {
        const nextVal = `${meta.leadSpace}${targetText}${meta.trailSpace}`;
        if (txtNode.nodeValue !== nextVal) {
          txtNode.nodeValue = nextVal;
        }
      }
    }

    // 8. Also handle inputs, textareas, selects, buttons, anchors, imgs for placeholder/title/aria-label/alt
    root.querySelectorAll('[placeholder], [title], [aria-label], img[alt]').forEach((el) => {
      if (el.closest('.lang-dropdown-menu, code, pre, script, style')) return;
      ['placeholder', 'title', 'aria-label', 'alt'].forEach((attr) => {
        const curVal = el.getAttribute(attr);
        if (!curVal) return;
        const dataAttrKey = `i18nAttr_${attr.replace('-', '_')}`;
        if (!el.dataset[dataAttrKey]) {
          el.dataset[dataAttrKey] = norm(curVal);
        }
        const origAttr = el.dataset[dataAttrKey];
        const attrKey = resolveKeyBySource(origAttr);
        if (attrKey) {
          el.setAttribute(attr, t(attrKey));
        } else {
          const dyn = translateDynamicPattern(origAttr, lang);
          if (dyn) el.setAttribute(attr, dyn);
        }
      });
    });

    // 9. Update .lang-option-btn active states + footer language active cards
    ensureLanguageDropdowns();
    document.querySelectorAll('.lang-card').forEach((card) => {
      const oc = card.getAttribute('onclick') || '';
      card.classList.toggle('active', oc.includes(`'${lang}'`));
    });
    } finally {
      if (domObserver) domObserver.takeRecords();
      isApplying = false;
    }
  }

  function setLanguage(langCode) {
    const resolved = resolveValidLocale(langCode);
    const prevLang = currentLang;
    currentLang = resolved;
    window.currentLang = resolved;
    window.chatLanguage = resolved;

    try {
      localStorage.setItem(LANG_STORAGE_KEY, resolved);
    } catch (_) {}

    if (document.body) {
      applyTranslations(document.body);
    } else if (document.documentElement) {
      document.documentElement.lang = resolved;
    }

    // Also update legacy register.js preferredLanguage select if not yet touched manually
    const regLangSelect = document.getElementById('preferredLanguage');
    if (regLangSelect && SUPPORTED_LOCALES.includes(resolved) && regLangSelect.dataset.userEdited !== '1') {
      regLangSelect.value = resolved;
    }

    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: resolved, prevLang } }));
    return resolved;
  }

  // Indian locale-aware formatters (en-IN, mr-IN, hi-IN)
  function getIntlLocale() {
    if (currentLang === 'mr') return 'mr-IN';
    if (currentLang === 'hi') return 'hi-IN';
    return 'en-IN';
  }

  function formatNumber(val, opts = {}) {
    const num = Number(val);
    if (Number.isNaN(num)) return String(val ?? '');
    return new Intl.NumberFormat(getIntlLocale(), opts).format(num);
  }

  function formatCurrency(val) {
    const num = Number(val);
    if (Number.isNaN(num)) return String(val ?? '');
    return new Intl.NumberFormat(getIntlLocale(), {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num);
  }

  function formatDate(dateInput = new Date(), opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(getIntlLocale(), opts);
  }

  function localizeDomainTerm(term) {
    if (!term) return '';
    const key = resolveKeyBySource(term);
    if (key) return t(key);
    const dyn = translateDynamicPattern(term, currentLang);
    if (dyn) return dyn;
    return term;
  }

  function localizeError(errOrCode) {
    const msg = typeof errOrCode === 'string' ? errOrCode : (errOrCode && errOrCode.message) || '';
    const lower = msg.toLowerCase();
    if (lower.includes('invalid') && (lower.includes('password') || lower.includes('credential') || lower.includes('mobile') || lower.includes('email'))) {
      return t('errors.invalidCredentials');
    }
    if (lower.includes('failed to fetch') || lower.includes('network')) {
      return t('errors.networkError');
    }
    if (lower.includes('authentication service')) {
      return t('errors.authServiceMissing');
    }
    if (errOrCode && errOrCode.code && t(`errors.${errOrCode.code}`)) {
      return t(`errors.${errOrCode.code}`);
    }
    return msg || t('errors.unknownError');
  }

  const AgriI18n = {
    supportedLocales: SUPPORTED_LOCALES,
    labels: NATIVE_LABELS,
    getLang: () => currentLang,
    setLanguage,
    t,
    applyTranslations,
    ensureLanguageDropdowns,
    translateDynamicPattern,
    localizeDomainTerm,
    localizeError,
    formatNumber,
    formatCurrency,
    formatDate,
    resolveValidLocale
  };

  window.AgriI18n = AgriI18n;
  window.t = t;
  window.currentLang = currentLang;
  window.chatLanguage = currentLang;
  window.changeLanguage = (langCode) => {
    setLanguage(langCode);
    // Invoke script.js chat sync if loaded
    if (typeof window.updateChatLanguage === 'function') {
      try { window.updateChatLanguage(); } catch (_) {}
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      applyTranslations(document.body);
      startDynamicObserver();
      // Track user manual edits on register preferredLanguage
      const regLangSelect = document.getElementById('preferredLanguage');
      if (regLangSelect) {
        regLangSelect.addEventListener('change', () => { regLangSelect.dataset.userEdited = '1'; });
      }
    });
  } else {
    applyTranslations(document.body);
    startDynamicObserver();
  }
})(window, document);
