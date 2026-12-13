/**
 * Smart Agriculture Assistant - ESM Multilingual Localization Bridge
 * Supported Languages: English (en), Marathi (mr), Hindi (hi)
 * Kannada (kn) removed; unsupported saved locales auto-migrate to English ('en').
 */

export const SUPPORTED_LOCALES = ['en', 'mr', 'hi'];
const LANG_STORAGE_KEY = 'preferredLanguage';

export const labels = {
    en: 'English',
    mr: 'मराठी',
    hi: 'हिन्दी'
};

export function resolveValidLocale(code) {
    if (!code || typeof code !== 'string') return 'en';
    const normalized = code.trim().toLowerCase().split('-')[0];
    return SUPPORTED_LOCALES.includes(normalized) ? normalized : 'en';
}

export class I18nManager {
    constructor() {
        const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(LANG_STORAGE_KEY) : 'en';
        this.currentLang = resolveValidLocale(saved);
        if (saved && saved !== this.currentLang && typeof localStorage !== 'undefined') {
            localStorage.setItem(LANG_STORAGE_KEY, this.currentLang);
        }
        this.labels = labels;
    }

    setLanguage(langCode) {
        const next = resolveValidLocale(langCode);
        this.currentLang = next;
        if (typeof window !== 'undefined' && window.AgriI18n) {
            window.AgriI18n.setLanguage(next);
            return;
        }
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(LANG_STORAGE_KEY, next);
        }
        if (typeof document !== 'undefined' && document.documentElement) {
            document.documentElement.lang = next;
        }
    }

    t(key, vars = {}) {
        if (typeof window !== 'undefined' && window.AgriI18n) {
            return window.AgriI18n.t(key, vars, this.currentLang);
        }
        return vars.fallback || '';
    }
}

export const i18n = new I18nManager();
export default i18n;
