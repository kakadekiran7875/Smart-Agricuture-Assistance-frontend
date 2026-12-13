import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES_DIR = path.join(ROOT, 'assets', 'locales');
const SUPPORTED = ['en', 'mr', 'hi'];
const FORBIDDEN_DIRS = ['kn', 'te', 'ta', 'gu', 'bn'];

// Flatten nested JSON keys into dot notation
function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flatten(v, key, out);
    } else {
      out[key] = v;
    }
  }
  return out;
}

const errors = [];
const warnings = [];

// Ensure Kannada or other unsupported locale folders do not exist
for (const bad of FORBIDDEN_DIRS) {
  if (fs.existsSync(path.join(LOCALES_DIR, bad))) {
    errors.push(`Unsupported locale directory exists: assets/locales/${bad}`);
  }
}

const dataByLang = {};
const fileSets = {};

for (const lang of SUPPORTED) {
  const dir = path.join(LOCALES_DIR, lang);
  if (!fs.existsSync(dir)) {
    errors.push(`Missing locale directory: ${dir}`);
    continue;
  }
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  fileSets[lang] = files;
  dataByLang[lang] = {};

  for (const f of files) {
    const fullPath = path.join(dir, f);
    const ns = f.replace(/\.json$/, '');
    try {
      const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const flat = flatten(parsed, ns);
      for (const [k, v] of Object.entries(flat)) {
        if (typeof v !== 'string') {
          errors.push(`[${lang}/${f}] Non-string value at key "${k}"`);
        } else if (!v.trim()) {
          errors.push(`[${lang}/${f}] Empty translation at key "${k}"`);
        } else if (/[\u0C80-\u0CFF]/.test(v)) {
          errors.push(`[${lang}/${f}] Kannada script leakage at key "${k}": ${v}`);
        }
        dataByLang[lang][k] = v;
      }
    } catch (err) {
      errors.push(`[${lang}/${f}] Invalid JSON: ${err.message}`);
    }
  }
}

// Check 1:1 file and key parity across en, mr, hi
const enKeys = new Set(Object.keys(dataByLang.en || {}));
for (const lang of SUPPORTED) {
  if (JSON.stringify(fileSets[lang]) !== JSON.stringify(fileSets.en)) {
    errors.push(`File list mismatch for "${lang}": ${fileSets[lang]?.join(', ')}`);
  }
  const curKeys = new Set(Object.keys(dataByLang[lang] || {}));
  for (const k of enKeys) {
    if (!curKeys.has(k)) errors.push(`Missing key in "${lang}": ${k}`);
  }
  for (const k of curKeys) {
    if (!enKeys.has(k)) errors.push(`Extra key in "${lang}" missing from "en": ${k}`);
  }

  // Check interpolation placeholder parity {var}
  if (lang !== 'en') {
    for (const k of enKeys) {
      const enVal = dataByLang.en[k] || '';
      const langVal = dataByLang[lang]?.[k] || '';
      const enVars = (enVal.match(/\{[a-zA-Z0-9_]+\}/g) || []).sort();
      const langVars = (langVal.match(/\{[a-zA-Z0-9_]+\}/g) || []).sort();
      if (JSON.stringify(enVars) !== JSON.stringify(langVars)) {
        errors.push(`Placeholder mismatch at "${lang}:${k}": expected [${enVars}], got [${langVars}]`);
      }
    }
  }
}

console.log(`Validated locales [${SUPPORTED.join(', ')}]: ${enKeys.size} keys per language.`);
if (warnings.length) {
  console.warn('Warnings:', warnings.length);
}
if (errors.length) {
  console.error('I18N VALIDATION ERRORS:');
  errors.forEach(e => console.error('  -', e));
  process.exit(1);
}
console.log('✅ 100% key parity, valid JSON, zero empty/Kannada values verified.');
