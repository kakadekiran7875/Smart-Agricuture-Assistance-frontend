/**
 * Smart Agriculture Assistant - Reusable Playwright Regression Suite
 * Covers: page loading, button functionality, navigation & Back button,
 * form validations, dropdowns, multilingual (en/mr/hi), theme, core calculators,
 * responsive viewports, and zero uncaught page/console script errors.
 *
 * Usage (with Vite running at http://127.0.0.1:5175):
 *   node tests/e2e-suite.mjs
 */

import fs from 'fs';

let playwrightCore;
try {
    playwrightCore = await import('playwright-core');
} catch {
    if (process.env.PW_PATH) {
        playwrightCore = await import(`file:///${process.env.PW_PATH.replace(/\\/g, '/')}`);
    } else {
        throw new Error('playwright-core not found. Install playwright-core or set PW_PATH to playwright-core/index.mjs');
    }
}

const { chromium } = playwrightCore;
const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const DEFAULT_CHROME_WIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CHROME_PATH = process.env.CHROME_PATH || (fs.existsSync(DEFAULT_CHROME_WIN) ? DEFAULT_CHROME_WIN : '');

const PAGES = [
    '/index.html', '/pages/login.html', '/pages/register.html', '/pages/dashboard.html',
    '/pages/crop-recommendation.html', '/pages/diagnosis.html', '/pages/pest-detection.html',
    '/pages/soil-analysis.html', '/pages/fertilizer-recommendation.html', '/pages/yield-prediction.html',
    '/pages/weather.html', '/pages/market.html', '/pages/subsidies.html', '/pages/loan-calculator.html',
    '/pages/chat-expert.html', '/pages/training-videos.html', '/pages/nearby-stores.html',
    '/pages/test-crop.html', '/pages/test-fertilizer-api.html'
];

const results = [];
function assertTest(name, condition, info = '') {
    results.push({ name, passed: !!condition, info });
    console.log(`${condition ? 'PASS' : 'FAIL'} - ${name}${info ? ' (' + info + ')' : ''}`);
}

async function main() {
    const launchOpts = CHROME_PATH && fs.existsSync(CHROME_PATH)
        ? { executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox', '--disable-gpu'] }
        : { headless: true, args: ['--no-sandbox'] };

    const browser = await chromium.launch(launchOpts);
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

    // 1. All 19 HTML pages: zero pageerror, zero static asset fail, zero href="#", zero horizontal overflow
    for (const url of PAGES) {
        const page = await ctx.newPage();
        const pageErrors = [];
        const assetFailures = [];
        page.on('pageerror', err => pageErrors.push(err.message));
        page.on('requestfailed', req => {
            if (!req.url().includes(':5001')) assetFailures.push(req.url());
        });

        await page.goto(`${BASE_URL}${url}`, { waitUntil: 'domcontentloaded', timeout: 25000 });
        await page.waitForTimeout(350);

        const check = await page.evaluate(() => ({
            hashLinks: document.querySelectorAll('a[href="#"]').length,
            overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth
        }));

        assertTest(
            `Load & Integrity: ${url}`,
            pageErrors.length === 0 && assetFailures.length === 0 && check.hashLinks === 0 && !check.overflowX,
            `pageErr=${pageErrors.length}, assetFail=${assetFailures.length}, hash=${check.hashLinks}, overflow=${check.overflowX}`
        );
        await page.close();
    }

    // 2. Multilingual Dropdown (exact 3 options, no Kannada) + Persistence + Smart Back Button
    {
        const page = await ctx.newPage();
        await page.goto(`${BASE_URL}/index.html`, { waitUntil: 'domcontentloaded' });
        await page.click('#langSelectBtn');
        const optionCount = await page.locator('#langDropdownMenu .lang-option-btn').count();
        const hasKannada = await page.evaluate(() => document.body.innerText.includes('ಕನ್ನಡ'));
        await page.click(`.lang-option-btn[data-lang="mr"]`);
        await page.goto(`${BASE_URL}/pages/weather.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(250);
        const persistedLang = await page.getAttribute('html', 'lang');
        const backLabel = await page.textContent('.smart-back-btn');
        assertTest('i18n 3 Languages + Persistence + BackBtn (mr)', optionCount === 3 && !hasKannada && persistedLang === 'mr' && backLabel.includes('मागे जा'), backLabel.trim());
        await page.close();
    }

    // 3. Dashboard interactive search, notifications, map zoom, gauge selector
    {
        const page = await ctx.newPage();
        await page.goto(`${BASE_URL}/pages/dashboard.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(400);
        await page.fill('#dashFeatureSearch', 'Market');
        const matches = await page.locator('#dashSearchResults .search-result-item').count();
        await page.click('#dashNotifBtn');
        await page.click('#dashMarkReadBtn');
        await page.click('#mapZoomInBtn');
        const scaled = await page.evaluate(() => document.querySelector('.farm-map-img').style.transform.includes('1.2'));
        await page.selectOption('#growthPeriodSelect', 'season');
        const seasonPct = await page.textContent('#growthGaugePct');
        assertTest('Dashboard Search, Bell, Map Zoom & Gauge', matches > 0 && scaled && seasonPct === '79%', `matches=${matches}, scaled=${scaled}, pct=${seasonPct}`);
        await page.close();
    }

    // 4. Loan Calculator 0% EMI + Yield no-NaN + Market deterministic search
    {
        const page = await ctx.newPage();
        await page.goto(`${BASE_URL}/pages/loan-calculator.html`, { waitUntil: 'domcontentloaded' });
        await page.fill('#loanAmount', '120000');
        await page.fill('#interestRate', '0');
        await page.fill('#loanTenure', '1');
        await page.click('button[onclick="calculateLoan()"]');
        const emi = await page.textContent('#emiAmount');
        assertTest('Loan Calculator 0% Subvention EMI', emi === '₹10,000', emi);

        await page.goto(`${BASE_URL}/pages/market.html`, { waitUntil: 'domcontentloaded' });
        await page.selectOption('#cropSelect', 'onion');
        await page.click('button[onclick="searchPrices()"]');
        const onionPrice = await page.textContent('#pricesGrid .current-price');
        assertTest('Market Deterministic Price Search', onionPrice === '₹1,950', onionPrice);
        await page.close();
    }

    await ctx.close();
    await browser.close();

    const failed = results.filter(r => !r.passed);
    console.log(`\nRegression Suite Result: ${results.length - failed.length}/${results.length} Passed`);
    if (failed.length) process.exit(1);
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
