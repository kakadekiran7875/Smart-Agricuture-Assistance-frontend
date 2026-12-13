// ----------------------------
// Backend Configuration (from config.js)
// ----------------------------
// Configuration is loaded from config.js file
// Access via: window.API_CONFIG / window.CONFIG

function getConfig() {
    // Prefer loaded config.js (API_CONFIG + legacy CONFIG)
    if (window.API_CONFIG && window.CONFIG) {
        return {
            ...window.CONFIG,
            API_CONFIG: window.API_CONFIG
        };
    }
    // Fallback defaults if config.js not loaded yet
    const fallbackBase = 'http://localhost:5001';
    return {
        BACKEND_IP: 'localhost',
        BACKEND_PORT: '5001',
        FRONTEND_IP: 'localhost',
        DATABASE_IP: '172.17.75.120',
        API_BASE_URL: `${fallbackBase}/api`,
        API_CONFIG: {
            BASE_URL: fallbackBase,
            ENDPOINTS: {
                DISEASE_DETECT: '/detect',
                CROP_RECOMMEND: '/api/crop/recommend',
                SOIL_ANALYZE: '/api/soil/analyze',
                FERTILIZER_RECOMMEND: '/api/fertilizer/recommend',
                PEST_DETECT: '/api/pest/detect',
                WEATHER: '/api/weather',
                MARKET_PRICES: '/api/market/prices',
                CHATBOT: '/api/chatbot/chat',
                AI_CHAT: '/api/ai/chat',
                EXPERT_LIST: '/api/expert/list',
                STORES_NEARBY: '/api/stores/nearby',
                HEALTH: '/health'
            }
        }
    };
}

// Get current configuration
const config = getConfig();
const apiConfig = window.API_CONFIG || config.API_CONFIG || {};
const API_BASE_URL = apiConfig.BASE_URL ? `${apiConfig.BASE_URL}/api` : config.API_BASE_URL;

function apiUrl(path) {
    const base = apiConfig.BASE_URL || `http://${config.BACKEND_IP}:${config.BACKEND_PORT}`;
    return `${base}${path}`;
}

// Backward compatibility - keep window.appConfig
window.appConfig = {
    get BACKEND_IP() { return getConfig().BACKEND_IP; },
    get BACKEND_PORT() { return getConfig().BACKEND_PORT; },
    get FRONTEND_IP() { return getConfig().FRONTEND_IP; },
    get DATABASE_IP() { return getConfig().DATABASE_IP; },
    get API_BASE_URL() { return (getConfig().API_CONFIG?.BASE_URL || getConfig().API_BASE_URL); }
};

// Centralized i18n bridge (en, mr, hi only)
const languages = ['en', 'mr', 'hi'];
let currentLang = (window.AgriI18n && window.AgriI18n.getLang()) || 'en';
let currentLangIndex = Math.max(0, languages.indexOf(currentLang));

// ============================================
// BACKEND API FUNCTIONS
// ============================================

/**
 * Get Crop Recommendation from Backend
 */
async function getCropRecommendation(data) {
    try {
        const response = await fetch(`${apiConfig.BASE_URL}${apiConfig.ENDPOINTS.CROP_RECOMMEND}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...data,
                language: currentLang
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error getting crop recommendation:', error);
        throw error;
    }
}

/**
 * Get Soil Analysis from Backend
 */
async function getSoilAnalysis(data) {
    try {
        const response = await fetch(`${apiConfig.BASE_URL}${apiConfig.ENDPOINTS.SOIL_ANALYZE}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...data,
                language: currentLang
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error analyzing soil:', error);
        throw error;
    }
}

/**
 * Get Fertilizer Recommendation from Backend
 */
async function getFertilizerRecommendation(data) {
    try {
        const response = await fetch(`${apiConfig.BASE_URL}${apiConfig.ENDPOINTS.FERTILIZER_RECOMMEND}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...data,
                language: currentLang
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error getting fertilizer recommendation:', error);
        throw error;
    }
}

/**
 * Get Pest Control Information from Backend
 * Backend uses POST /api/pest/detect
 */
async function getPestControl(data) {
    try {
        // Backend expects: { crop: string, symptoms: array }
        const response = await fetch(`${apiConfig.BASE_URL}${apiConfig.ENDPOINTS.PEST_DETECT}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                crop: data.crop || 'tomato',
                symptoms: data.symptoms || ['brown spots']
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error getting pest control info:', error);
        throw error;
    }
}

/**
 * Get Market Prices from Backend
 * Backend uses GET /api/market/prices or /api/market/market-prices
 */
async function getMarketPrice(crop, location = null) {
    try {
        // Backend has GET /api/market/market-prices endpoint
        const response = await fetch(`${apiConfig.BASE_URL}${apiConfig.ENDPOINTS.MARKET_PRICES}`, {
            method: 'GET'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        // If specific crop requested, return that crop's data
        if (crop && result[crop.toLowerCase()]) {
            return result[crop.toLowerCase()];
        }
        return result; // Return all market prices
    } catch (error) {
        console.error('Error getting market price:', error);
        throw error;
    }
}

/**
 * Get Weather Information from Backend
 * Backend uses GET /api/weather/:location
 */
async function getWeatherInfo(location) {
    try {
        // Backend expects GET request with location in URL path
        const response = await fetch(`${apiConfig.BASE_URL}${apiConfig.ENDPOINTS.WEATHER}/${location}`, {
            method: 'GET'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error getting weather info:', error);
        throw error;
    }
}

/**
 * Available Weather Locations
 */
const weatherLocations = {
    karnataka: [
        'Bangalore', 'Bengaluru', 'Mysore', 'Mysuru', 'Hubli', 'Mangalore', 
        'Belgaum', 'Belagavi', 'Davangere', 'Ballari', 'Vijayapura', 
        'Shimoga', 'Shivamogga', 'Tumkur', 'Raichur', 'Bidar', 'Hospet',
        'Hassan', 'Gadag', 'Udupi', 'Chikmagalur', 'Mandya', 'Kolar'
    ],
    maharashtra: [
        'Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur',
        'Kolhapur', 'Amravati', 'Sangli', 'Jalgaon', 'Akola', 'Latur'
    ],
    tamilnadu: [
        'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem',
        'Tirunelveli', 'Erode', 'Vellore', 'Thanjavur', 'Dindigul'
    ],
    kerala: [
        'Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam',
        'Palakkad', 'Alappuzha', 'Kannur', 'Kottayam', 'Malappuram'
    ],
    andhrapradesh: [
        'Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool',
        'Rajahmundry', 'Tirupati', 'Kakinada', 'Anantapur', 'Vizianagaram'
    ],
    telangana: [
        'Hyderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar',
        'Mahbubnagar', 'Nalgonda', 'Adilabad', 'Suryapet', 'Miryalaguda'
    ]
};

/**
 * Get weather for multiple locations
 */
async function getWeatherForMultipleLocations(locations) {
    try {
        const weatherPromises = locations.map(location => getWeatherInfo(location));
        const results = await Promise.all(weatherPromises);
        return results;
    } catch (error) {
        console.error('Error getting weather for multiple locations:', error);
        throw error;
    }
}

/**
 * Get all Karnataka weather
 */
async function getKarnatakaWeather() {
    return await getWeatherForMultipleLocations(weatherLocations.karnataka.slice(0, 5)); // Top 5 cities
}

/**
 * Check Backend Health
 * NOTE: Disabled because backend doesn't have /health endpoint
 */
async function checkBackendHealth() {
    // Backend doesn't have /health endpoint, so skip this check
    console.log('ℹ️ Health check disabled - backend has no /health endpoint');
    return true; // Return true to avoid errors
    
    /* Original code (disabled):
    try {
        const response = await fetch(apiUrl('/health'));
        const data = await response.json();
        console.log('✅ Backend is healthy:', data);
        return true;
    } catch (error) {
        console.error('❌ Backend is not responding:', error);
        return false;
    }
    */
}

// ============================================
// EXAMPLE USAGE FUNCTIONS
// ============================================

/**
 * Example: Get crop recommendation with form data
 */
async function handleCropRecommendationForm(formData) {
    showLoading('resultContainer');
    
    try {
        const result = await getCropRecommendation({
            nitrogen: parseFloat(formData.nitrogen),
            phosphorus: parseFloat(formData.phosphorus),
            potassium: parseFloat(formData.potassium),
            temperature: parseFloat(formData.temperature),
            humidity: parseFloat(formData.humidity),
            ph: parseFloat(formData.ph),
            rainfall: parseFloat(formData.rainfall)
        });

        displayCropRecommendation(result);
    } catch (error) {
        displayError('resultContainer', error.message);
    }
}

/**
 * Example: Get soil analysis
 */
async function handleSoilAnalysisForm(formData) {
    showLoading('soilResultContainer');
    
    try {
        const result = await getSoilAnalysis({
            nitrogen: parseFloat(formData.nitrogen),
            phosphorus: parseFloat(formData.phosphorus),
            potassium: parseFloat(formData.potassium),
            ph: parseFloat(formData.ph),
            soil_type: formData.soilType
        });

        displaySoilAnalysis(result);
    } catch (error) {
        displayError('soilResultContainer', error.message);
    }
}

/**
 * Example: Get market prices for multiple crops
 */
async function loadMarketPrices() {
    const crops = ['rice', 'wheat', 'cotton', 'onion', 'potato'];
    const pricesContainer = document.getElementById('marketPrices');
    
    if (!pricesContainer) return;
    
    showLoading('marketPrices');
    
    try {
        const pricePromises = crops.map(crop => getMarketPrice(crop, 'Maharashtra'));
        const prices = await Promise.all(pricePromises);
        
        displayMarketPrices(prices);
    } catch (error) {
        displayError('marketPrices', error.message);
    }
}

// ============================================
// DISPLAY FUNCTIONS
// ============================================

function displayCropRecommendation(result) {
    const container = document.getElementById('resultContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="result-card success">
            <h3>🌾 ${currentLang === 'mr' ? 'शिफारस केलेली पिके' : currentLang === 'hi' ? 'अनुशंसित फसलें' : 'Recommended Crops'}</h3>
            <ul class="crop-list">
                ${result.recommended_crops.map(crop => `<li>✓ ${crop}</li>`).join('')}
            </ul>
            <p class="confidence">
                <strong>${currentLang === 'mr' ? 'आत्मविश्वास' : currentLang === 'hi' ? 'विश्वास' : 'Confidence'}:</strong> 
                ${(result.confidence * 100).toFixed(0)}%
            </p>
            <p class="explanation">${result.explanation}</p>
        </div>
    `;
}

function displaySoilAnalysis(result) {
    const container = document.getElementById('soilResultContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="result-card success">
            <h3>🌍 ${currentLang === 'mr' ? 'माती आरोग्य' : currentLang === 'hi' ? 'मिट्टी स्वास्थ्य' : 'Soil Health'}: ${result.soil_health}</h3>
            
            <div class="section">
                <h4>${currentLang === 'mr' ? 'कमतरता' : currentLang === 'hi' ? 'कमियां' : 'Deficiencies'}:</h4>
                <ul>
                    ${result.deficiencies.map(d => `<li>⚠️ ${d}</li>`).join('')}
                </ul>
            </div>
            
            <div class="section">
                <h4>${currentLang === 'mr' ? 'शिफारसी' : currentLang === 'hi' ? 'सिफारिशें' : 'Recommendations'}:</h4>
                <ul>
                    ${result.recommendations.map(r => `<li>✓ ${r}</li>`).join('')}
                </ul>
            </div>
        </div>
    `;
}

function displayMarketPrices(prices) {
    const container = document.getElementById('marketPrices');
    if (!container) return;
    
    container.innerHTML = prices.map(price => `
        <div class="price-card">
            <h4>${price.crop}</h4>
            <p class="price">${price.current_price}</p>
            <p class="trend">${price.price_trend}</p>
            <p class="location">📍 ${price.location}</p>
            <p class="advisory">${price.market_advisory}</p>
        </div>
    `).join('');
}

// ============================================
// UI HELPER FUNCTIONS
// ============================================

function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = '<div class="loading">⏳ Loading...</div>';
    }
}

function displayError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        const config = getConfig();
        element.innerHTML = `
            <div class="result-card error">
                <h3>❌ Error</h3>
                <p><strong>Message:</strong> ${message}</p>
                <div class="hint">
                    <p><strong>Backend URL:</strong> ${config.API_BASE_URL}</p>
                    <p><strong>Possible Issues:</strong></p>
                    <ul>
                        <li>Backend endpoint not implemented yet</li>
                        <li>Backend server stopped running</li>
                        <li>CORS not configured properly</li>
                        <li>Network connection changed</li>
                    </ul>
                    <p><strong>Check:</strong> Open browser console (F12) for detailed error</p>
                </div>
            </div>
        `;
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🌾 Smart Agriculture Assistant loaded!');
    console.log('📡 Backend configured at: ' + getConfig().API_BASE_URL);
    
    // Initialize unified i18n engine (handles kn->en migration cleanly)
    if (window.AgriI18n) {
        currentLang = window.AgriI18n.getLang();
        currentLangIndex = Math.max(0, languages.indexOf(currentLang));
        window.AgriI18n.applyTranslations(document.body);
    }
    
    // Setup mobile hamburger menu toggle
    setupMobileMenu();
    
    // Sync header login/logout buttons with current session
    syncHeaderAuthState();
    
    // Highlight active nav link dynamically
    highlightActiveNavLink();
    
    // Initialize expert form submission
    initializeExpertForm();
    
    // Fetch live weather for hero badge
    initHeroWeatherBadge();
    
    // Close modal when clicking outside & close language dropdown cleanly
    window.addEventListener('click', function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
        
        // Close language dropdown if clicking outside
        const langDropdown = document.getElementById('langDropdown');
        const langBtn = document.getElementById('langBtn');
        if (langDropdown && langBtn && !langBtn.contains(event.target) && !langDropdown.contains(event.target)) {
            langDropdown.classList.remove('show');
            langBtn.setAttribute('aria-expanded', 'false');
        }
    });
});

// Fetch and populate live weather data for the hero floating badge
async function initHeroWeatherBadge() {
    const tempEl = document.getElementById('heroWeatherTemp');
    const locEl = document.getElementById('heroWeatherLoc');
    const iconEl = document.getElementById('heroWeatherIcon');
    if (!tempEl || !locEl) return;

    try {
        if (typeof getWeatherInfo === 'function') {
            const weather = await getWeatherInfo('Pune');
            if (weather && weather.temperature !== undefined) {
                tempEl.textContent = `${weather.temperature}°C • ${weather.condition || 'Clear'}`;
                locEl.textContent = `${weather.location} • Live APMC Weather`;
                if (iconEl && weather.condition) {
                    const cond = weather.condition.toLowerCase();
                    if (cond.includes('rain')) {
                        iconEl.innerHTML = '<i class="fa-solid fa-cloud-showers-heavy"></i>';
                    } else if (cond.includes('cloud')) {
                        iconEl.innerHTML = '<i class="fa-solid fa-cloud-sun"></i>';
                    } else {
                        iconEl.innerHTML = '<i class="fa-solid fa-sun" style="color: #F59E0B;"></i>';
                    }
                }
            }
        }
    } catch (e) {
        console.log('Using default hero weather advisory:', e.message);
    }
}

// ============================================
// LANGUAGE FUNCTIONS (Delegated to AgriI18n)
// ============================================

function toggleLanguage() {
    currentLangIndex = (currentLangIndex + 1) % languages.length;
    changeLanguage(languages[currentLangIndex]);
}

function changeLanguage(langCode) {
    if (window.AgriI18n) {
        currentLang = window.AgriI18n.setLanguage(langCode);
        currentLangIndex = Math.max(0, languages.indexOf(currentLang));
        chatLanguage = currentLang;
        updateChatLanguage();
        syncHeaderAuthState();
        return;
    }
    const normalized = languages.includes(langCode) ? langCode : 'en';
    currentLang = normalized;
    currentLangIndex = languages.indexOf(normalized);
    localStorage.setItem('preferredLanguage', normalized);
    document.documentElement.lang = normalized;
}

function updateLangSelectorLabel() {
    if (window.AgriI18n) window.AgriI18n.ensureLanguageDropdowns();
}

function updateLanguage() {
    if (window.AgriI18n) window.AgriI18n.applyTranslations(document.body);
}

// Setup Hamburger Menu Drawer & Header Interactive Event Handlers
function setupMobileMenu() {
    // Modern Mobile Drawer Support
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const drawerCloseBtn = document.getElementById('drawerCloseBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileDrawerOverlay = document.getElementById('mobileDrawerOverlay');

    function openDrawer() {
        if (mobileDrawer) mobileDrawer.classList.add('active');
        if (mobileDrawerOverlay) mobileDrawerOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        if (drawerCloseBtn) drawerCloseBtn.focus();
    }

    function closeDrawer() {
        const wasOpen = mobileDrawer && mobileDrawer.classList.contains('active');
        if (mobileDrawer) mobileDrawer.classList.remove('active');
        if (mobileDrawerOverlay) mobileDrawerOverlay.classList.remove('active');
        document.body.style.overflow = '';
        if (wasOpen && mobileMenuBtn) mobileMenuBtn.focus();
    }

    window.openMobileDrawer = openDrawer;
    window.closeMobileDrawer = closeDrawer;

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openDrawer);
    if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
    if (mobileDrawerOverlay) mobileDrawerOverlay.addEventListener('click', closeDrawer);

    // Language dropdown interactions are managed centrally by assets/js/i18n/i18n.js

    // Close drawers and chatbox on Escape key for accessibility
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (typeof window.closeMobileDrawer === 'function') {
                window.closeMobileDrawer();
            }
            const chatbox = document.getElementById('aiChatbox');
            if (chatbox && chatbox.classList.contains('active')) {
                chatbox.classList.remove('active');
            }
        }
    });

    // Sticky Header Scroll Effect
    const siteHeader = document.getElementById('siteHeader');
    if (siteHeader) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                siteHeader.classList.add('scrolled');
            } else {
                siteHeader.classList.remove('scrolled');
            }
        });
    }

    // Legacy Hamburger & Menu fallback
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
}

// Highlight active navigation links based on current path
function highlightActiveNavLink() {
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
    
    const navLinks = document.querySelectorAll('.header-nav .nav-link, .drawer-nav .nav-link');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && (href === page || href.endsWith('/' + page) || (page === 'index.html' && (href === 'index.html' || href === '#home')))) {
            link.classList.add('active');
        } else if (href && !href.startsWith('#')) {
            link.classList.remove('active');
        }
    });
}

// ============================================
// NAVIGATION & MODAL FUNCTIONS
// ============================================

function navigateTo(page) {
    if (!page) return;
    const inPages = window.location.pathname.includes('/pages/');
    if (inPages) {
        if (page.startsWith('pages/')) {
            window.location.href = page.replace('pages/', '');
        } else if (page === 'index.html' || page === '../index.html') {
            window.location.href = '../index.html';
        } else {
            window.location.href = page;
        }
    } else {
        if (page.startsWith('pages/') || page === 'index.html') {
            window.location.href = page;
        } else {
            window.location.href = 'pages/' + page;
        }
    }
}

function goBack() {
    if (window.AgriBackNav && typeof window.AgriBackNav.goBack === 'function') {
        window.AgriBackNav.goBack();
        return;
    }
    window.history.back();
}

function showEmergencyHelp() {
    const el = document.getElementById('emergencyModal');
    if (el) el.style.display = 'block';
}

function showExpertContact() {
    const el = document.getElementById('expertModal');
    if (el) el.style.display = 'block';
}

function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.style.display = 'none';
}

// ============================================
// EXPERT FORM
// ============================================

function initializeExpertForm() {
    const expertForm = document.querySelector('.expert-form');
    if (expertForm) {
        expertForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('farmerName').value,
                phone: document.getElementById('farmerPhone').value,
                cropType: document.getElementById('cropType').value,
                issue: document.getElementById('issueDescription').value,
                language: currentLang,
                timestamp: new Date().toISOString()
            };
            
            // Disable submit button
            const submitBtn = document.getElementById('submitExpert');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';
            
            try {
                // Send to backend API
                const response = await fetch(apiUrl('/api/expert/request'), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                if (response.ok) {
                    const result = await response.json();
                    
                    const msg = window.AgriI18n
                        ? window.AgriI18n.t('validation.expertSuccess', { name: formData.name, phone: formData.phone })
                        : `Thank you ${formData.name}! Your request has been submitted successfully. An agricultural expert will call you within 30 minutes at ${formData.phone}.`;
                    showToast(msg);
                    closeModal('expertModal');
                    expertForm.reset();
                    
                } else {
                    throw new Error('Failed to submit request');
                }
                
            } catch (error) {
                console.error('Error submitting expert request:', error);
                
                // Fallback: Store locally and show message
                const fallbackMsg = window.AgriI18n
                    ? window.AgriI18n.t('validation.expertSavedLocally', { name: formData.name, phone: formData.phone })
                    : `Thank you ${formData.name}! Your request has been recorded. We'll call you at ${formData.phone} soon.`;
                
                // Store in localStorage as backup
                const requests = JSON.parse(localStorage.getItem('expertRequests') || '[]');
                requests.push(formData);
                localStorage.setItem('expertRequests', JSON.stringify(requests));
                
                showToast(fallbackMsg, 4500);
                closeModal('expertModal');
                expertForm.reset();
            } finally {
                // Re-enable submit button
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
}

// ============================================
// IMAGE UPLOAD
// ============================================

function handleImageUpload(inputElement, previewElement) {
    const file = inputElement.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewElement.src = e.target.result;
            previewElement.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

// ============================================
// EXPORT FOR GLOBAL USE
// ============================================

// Make functions available globally
window.agricultureAPI = {
    getCropRecommendation,
    getSoilAnalysis,
    getFertilizerRecommendation,
    getPestControl,
    getMarketPrice,
    getWeatherInfo,
    getWeatherForMultipleLocations,
    getKarnatakaWeather,
    weatherLocations  // Available locations list
    // checkBackendHealth - Disabled (backend has no /health endpoint)
};

console.log('✅ Agriculture API functions loaded. Access via window.agricultureAPI');

// ============================================
// DISEASE DETECTION API
// ============================================

/**
 * Detect crop disease from uploaded image
 */
async function detectCropDisease(imageFile) {
    try {
        console.log('🔍 Starting crop disease detection...');
        console.log('📁 Image file:', imageFile.name, imageFile.size, 'bytes');
        
        const formData = new FormData();
        formData.append('image', imageFile);
        
        // Try multiple possible endpoints
        const endpoints = ['/detect', '/api/detect', '/api/disease/detect'];
        let lastError = null;
        
        for (const endpoint of endpoints) {
            try {
                const url = apiUrl(endpoint);
                console.log(`🌐 Trying API URL: ${url}`);

                const response = await fetch(url, {
                    method: 'POST',
                    body: formData
                });
                
                console.log(`📡 Response status for ${endpoint}: ${response.status}`);

                if (response.status === 404) {
                    console.log(`⚠️ Endpoint ${endpoint} not found, trying next...`);
                    lastError = new Error(`Endpoint ${endpoint} not found (404)`);
                    continue;
                }

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('❌ Backend error:', errorText);
                    throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
                }

                const result = await response.json();
                console.log('✅ Detection result:', result);
                console.log(`✅ Working endpoint found: ${endpoint}`);
                return result;
                
            } catch (error) {
                if (error.message.includes('404')) {
                    lastError = error;
                    continue;
                }
                throw error;
            }
        }
        
        // If we get here, none of the endpoints worked
        throw new Error(`Disease detection endpoint not found. Tried: ${endpoints.join(', ')}. Please implement one of these endpoints on your backend server at ${apiUrl('')}`);
        
    } catch (error) {
        console.error('❌ Error detecting disease:', error);
        console.error('Error details:', {
            message: error.message,
            name: error.name,
            stack: error.stack
        });
        throw error;
    }
}

// Make disease detection available globally
window.agricultureAPI.detectCropDisease = detectCropDisease;

// ============================================
// AI CHAT ASSISTANT FUNCTIONALITY
// ============================================

let chatLanguage = 'en'; // Default chat language
let isVoiceActive = false;
let recognition = null;

// Initialize Speech Recognition
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
}

// Toggle AI Chat
function toggleAIChat() {
    const chatbox = document.getElementById('aiChatbox');
    if (!chatbox) return;
    chatbox.classList.toggle('active');
    
    // Update chat language to match current app language
    if (chatbox.classList.contains('active')) {
        chatLanguage = (window.AgriI18n && window.AgriI18n.getLang()) || currentLang;
        updateChatLanguage();
        const input = document.getElementById('chatInput');
        if (input) setTimeout(() => input.focus(), 120);
    }
}

// Cycle Chat Language
function cycleChatLanguage() {
    const langs = ['en', 'mr', 'hi'];
    const currentIndex = langs.indexOf(chatLanguage);
    const next = langs[(currentIndex + 1) % langs.length];
    changeLanguage(next);
}

// Update Chat Language
function updateChatLanguage() {
    const langNames = { en: 'English', mr: 'मराठी', hi: 'हिन्दी' };
    chatLanguage = (window.AgriI18n && window.AgriI18n.getLang()) || (languages.includes(chatLanguage) ? chatLanguage : 'en');

    const chatLangBtn = document.getElementById('chatLangBtn');
    if (chatLangBtn) {
        chatLangBtn.title = `Language: ${langNames[chatLanguage] || 'English'}`;
    }

    const welcomeMsg = document.getElementById('welcomeMsg');
    if (welcomeMsg && window.AgriI18n) {
        welcomeMsg.textContent = window.AgriI18n.t('home.aiChatWelcome');
    }
}

// Send Message
function sendMessage() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addChatMessage(message, 'user');
    input.value = '';
    
    // Simulate AI response
    setTimeout(() => {
        const response = getAIResponse(message);
        addChatMessage(response, 'bot');
        
        // Speak response if supported
        speakText(response);
    }, 500);
}

// Handle Chat Key Press
function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        sendMessage();
    }
}

// Add Chat Message (safe DOM creation + matches .chat-bubble styling)
function addChatMessage(text, sender) {
    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) return;
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-bubble ${sender} chat-message`;
    
    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = text;
    
    const timeEl = document.createElement('span');
    timeEl.className = 'message-time';
    timeEl.style.cssText = 'display:block;font-size:0.68rem;opacity:0.75;margin-top:0.25rem;';
    timeEl.textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.appendChild(p);
    messageDiv.appendChild(timeEl);
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Get AI Response in active interface language (en, mr, hi)
function getAIResponse(question) {
    const q = (question || '').toLowerCase();
    const activeLang = (window.AgriI18n && window.AgriI18n.getLang()) || currentLang || 'en';
    chatLanguage = activeLang;

    if (window.AgriI18n) {
        if (q.includes('disease') || q.includes('रोग') || q.includes('sick') || q.includes('blight') || q.includes('problem')) {
            return window.AgriI18n.t('validation.aiDisease', {}, activeLang);
        } else if (q.includes('price') || q.includes('market') || q.includes('mandi') || q.includes('बाजार') || q.includes('बाज़ार') || q.includes('किंमत') || q.includes('भाव')) {
            return window.AgriI18n.t('validation.aiMarket', {}, activeLang);
        } else if (q.includes('weather') || q.includes('मौसम') || q.includes('rain') || q.includes('हवामान')) {
            return window.AgriI18n.t('validation.aiWeather', {}, activeLang);
        } else if (q.includes('fertilizer') || q.includes('npk') || q.includes('उर्वरक') || q.includes('खत') || q.includes('खाद')) {
            return window.AgriI18n.t('validation.aiFertilizer', {}, activeLang);
        }
        return window.AgriI18n.t('validation.aiDefault', {}, activeLang);
    }
    return "I'm here to help with crop diseases, market prices, weather forecasts, and farming advice.";
}

// Ask Quick Question
function askQuestion(type) {
    const activeLang = (window.AgriI18n && window.AgriI18n.getLang()) || currentLang || 'en';
    chatLanguage = activeLang;
    const keyMap = {
        'crop-disease': 'validation.aiQuickDisease',
        'market-price': 'validation.aiQuickMarket',
        'weather': 'validation.aiQuickWeather',
        'fertilizer': 'validation.aiQuickFertilizer'
    };
    const question = window.AgriI18n ? window.AgriI18n.t(keyMap[type] || 'validation.aiQuickDisease', {}, activeLang) : type;
    const input = document.getElementById('chatInput');
    if (input) {
        input.value = question;
        sendMessage();
    }
}

// Toggle Voice Input (supports both floating chat #voiceBtn and chat-expert #pageVoiceBtn)
function toggleVoiceInput() {
    if (!recognition) {
        if (typeof showToast === 'function') {
            showToast('Voice input is not supported in this browser. Please type your question.', 3500);
        }
        return;
    }
    
    const voiceBtn = document.getElementById('voiceBtn') || document.getElementById('pageVoiceBtn');
    const voiceIndicator = document.getElementById('voiceIndicator');
    
    if (isVoiceActive) {
        try { recognition.stop(); } catch (_) {}
        isVoiceActive = false;
        if (voiceBtn) voiceBtn.classList.remove('active');
        if (voiceIndicator) voiceIndicator.style.display = 'none';
    } else {
        const langCodes = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };
        const activeLang = (window.AgriI18n && window.AgriI18n.getLang()) || chatLanguage || 'en';
        recognition.lang = langCodes[activeLang] || 'en-IN';
        try {
            recognition.start();
            isVoiceActive = true;
            if (voiceBtn) voiceBtn.classList.add('active');
            if (voiceIndicator) voiceIndicator.style.display = 'block';
        } catch (err) {
            isVoiceActive = false;
            if (typeof showToast === 'function') {
                showToast('Microphone unavailable. Please allow mic permission or type your question.', 3500);
            }
        }
    }
}

// Speech Recognition Events
if (recognition) {
    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        const widgetInput = document.getElementById('chatInput');
        const pageInput = document.getElementById('pageChatInput');
        isVoiceActive = false;
        const voiceBtn = document.getElementById('voiceBtn') || document.getElementById('pageVoiceBtn');
        const voiceIndicator = document.getElementById('voiceIndicator');
        if (voiceBtn) voiceBtn.classList.remove('active');
        if (voiceIndicator) voiceIndicator.style.display = 'none';
        
        if (pageInput && typeof window.sendPageMessage === 'function') {
            pageInput.value = transcript;
            setTimeout(() => window.sendPageMessage(), 300);
        } else if (widgetInput) {
            widgetInput.value = transcript;
            setTimeout(() => sendMessage(), 300);
        }
    };
    
    recognition.onerror = function(event) {
        console.warn('Speech recognition error:', event.error);
        isVoiceActive = false;
        const voiceBtn = document.getElementById('voiceBtn') || document.getElementById('pageVoiceBtn');
        const voiceIndicator = document.getElementById('voiceIndicator');
        if (voiceBtn) voiceBtn.classList.remove('active');
        if (voiceIndicator) voiceIndicator.style.display = 'none';
    };
    
    recognition.onend = function() {
        isVoiceActive = false;
        const voiceBtn = document.getElementById('voiceBtn') || document.getElementById('pageVoiceBtn');
        const voiceIndicator = document.getElementById('voiceIndicator');
        if (voiceBtn) voiceBtn.classList.remove('active');
        if (voiceIndicator) voiceIndicator.style.display = 'none';
    };
}

// Text to Speech
function speakText(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set language
        const langCodes = {
            en: 'en-IN',
            hi: 'hi-IN',
            mr: 'mr-IN'
        };
        utterance.lang = langCodes[chatLanguage] || 'en-US';
        utterance.rate = 0.9;
        utterance.pitch = 1;
        
        speechSynthesis.speak(utterance);
    }
}

console.log('✅ AI Chat Assistant loaded with voice support!');

// ============================================
// TOAST NOTIFICATION (Robust & Self-healing)
// ============================================

function showToast(message, duration = 4000) {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:999999;display:flex;flex-direction:column;gap:10px;pointer-events:none;';
        document.body.appendChild(container);
    }
    
    const toast = document.createElement('div');
    toast.className = 'custom-toast';
    toast.style.cssText = 'background:#1B4332;color:#FFFFFF;padding:12px 20px;border-radius:10px;box-shadow:0 10px 25px rgba(0,0,0,0.25);font-size:0.9rem;font-weight:600;display:flex;align-items:center;gap:10px;min-width:260px;max-width:400px;animation:slideInUp 0.3s cubic-bezier(0.16,1,0.3,1);pointer-events:auto;border-left:4px solid #52B788;';
    toast.innerHTML = `<span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}
window.showToast = showToast;

console.log('✅ Toast notification system loaded!');

function isUserLoggedIn() {
    if (window.AuthService && typeof window.AuthService.isAuthenticated === 'function') {
        return window.AuthService.isAuthenticated();
    }
    try {
        return !!(localStorage.getItem('smartAgriToken') || localStorage.getItem('AGRI_AUTH_TOKEN'));
    } catch (_) {
        return false;
    }
}

function syncHeaderAuthState() {
    if (!isUserLoggedIn()) return;

    const inPages = window.location.pathname.includes('/pages/');
    const dashUrl = inPages ? 'dashboard.html' : 'pages/dashboard.html';
    const homeUrl = inPages ? '../index.html' : 'index.html';

    let user = null;
    try {
        user = window.AuthService && typeof window.AuthService.getCurrentUser === 'function'
            ? window.AuthService.getCurrentUser()
            : JSON.parse(localStorage.getItem('smartAgriUser') || 'null');
    } catch (_) {}

    const rawName = (user && (user.fullName || user.name)) || 'Dashboard';
    const firstName = rawName.split(' ')[0];

    const loginBtns = document.querySelectorAll('#navLoginBtn, .header-actions .btn-login-header');
    loginBtns.forEach(btn => {
        btn.innerHTML = `<i class="fa-solid fa-gauge-high" style="margin-right: 0.35rem;"></i> ${firstName}`;
        btn.setAttribute('title', 'Open Farm Dashboard');
        if (btn.tagName === 'A') {
            btn.setAttribute('href', dashUrl);
        } else {
            btn.setAttribute('onclick', `window.location.href='${dashUrl}'`);
        }
    });

    const registerBtns = document.querySelectorAll('#navRegisterBtn, .header-actions .btn-register-header');
    registerBtns.forEach(btn => {
        const logoutText = window.AgriI18n ? window.AgriI18n.t('navigation.logout') : 'Logout';
        btn.innerHTML = `<i class="fa-solid fa-right-from-bracket" style="margin-right: 0.35rem;"></i> ${logoutText}`;
        btn.setAttribute('title', 'Logout from account');
        if (btn.tagName === 'A') {
            btn.setAttribute('href', '#logout');
        }
        btn.onclick = async function (e) {
            e.preventDefault();
            if (window.AuthService && typeof window.AuthService.logout === 'function') {
                await window.AuthService.logout();
            } else {
                try {
                    localStorage.removeItem('smartAgriToken');
                    localStorage.removeItem('smartAgriUser');
                    localStorage.removeItem('AGRI_AUTH_TOKEN');
                    localStorage.removeItem('AGRI_AUTH_USER');
                } catch (_) {}
            }
            window.location.href = homeUrl;
        };
    });
}
window.syncHeaderAuthState = syncHeaderAuthState;

// ============================================
// DARK MODE TOGGLE
// ============================================

function updateThemeIcon(isDarkMode) {
    const themeIcon = document.getElementById('themeIcon');
    if (themeIcon) {
        themeIcon.className = isDarkMode ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
}

function toggleDarkMode() {
    const body = document.body;
    body.classList.toggle('dark-mode');
    
    // Save preference to localStorage
    const isDarkMode = body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode ? 'enabled' : 'disabled');
    updateThemeIcon(isDarkMode);
    
    // Show toast notification
    const activeLang = (window.AgriI18n && window.AgriI18n.getLang()) || currentLang || 'en';
    const msg = window.AgriI18n
        ? window.AgriI18n.t(isDarkMode ? 'common.darkEnabled' : 'common.lightEnabled', {}, activeLang)
        : (isDarkMode ? 'Dark mode enabled' : 'Light mode enabled');
    showToast(msg, 2000);
}

// Load dark mode preference on page load
document.addEventListener('DOMContentLoaded', function() {
    const darkMode = localStorage.getItem('darkMode');
    const isDark = darkMode === 'enabled';
    if (isDark) {
        document.body.classList.add('dark-mode');
    }
    updateThemeIcon(isDark);
});

console.log('✅ Dark mode toggle loaded!');

// ============================================
// FAQ ACCORDION
// ============================================

function toggleFAQ(button) {
    const faqItem = button.parentElement;
    const isActive = faqItem.classList.contains('active');
    
    // Close all other FAQ items
    document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Toggle current item
    if (!isActive) {
        faqItem.classList.add('active');
    }
}

console.log('✅ FAQ accordion loaded!');

if (typeof window !== 'undefined') {
    window.updateChatLanguage = updateChatLanguage;
    window.addEventListener('languageChanged', () => {
        syncHeaderAuthState();
    });
}
