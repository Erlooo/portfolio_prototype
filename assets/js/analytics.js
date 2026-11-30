/**
 * Analytics & Tracking Manager
 * Handles Microsoft Clarity custom events and general conversion tracking
 */

const Analytics = {
    // Replace with your real Clarity ID if you want to initialize via JS
    // Otherwise, the inline script in HTML handles initialization.
    
    init() {
        this.trackContactClicks();
        this.trackScrollDepth();
        this.trackSectionToggles();
        this.trackLanguageInteractions();
    },

    // Track Language usage and discovery
    trackLanguageInteractions() {
        // 1. Track initial language on load
        const initialLang = localStorage.getItem('lang') || 'pt';
        this.sendEvent('current_language', initialLang);

        // 2. Track when they manually switch
        document.addEventListener('click', (e) => {
            const langBtn = e.target.closest('.lang-btn');
            if (!langBtn) return;

            const selectedLang = langBtn.getAttribute('data-lang');
            this.sendEvent('language_switch', selectedLang);
            // Also update the current language tag
            this.sendEvent('current_language', selectedLang);
        });
    },

    // Track when recruiters collapse/expand sections to see what they skip
    trackSectionToggles() {
        document.addEventListener('click', (e) => {
            const toggle = e.target.closest('.section-toggle');
            if (!toggle) return;

            const sectionTitle = toggle.querySelector('.section-title')?.innerText || 'Unknown Section';
            const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
            
            // We track the state AFTER the click
            const newState = !isExpanded ? 'expanded' : 'collapsed';
            
            this.sendEvent('section_interaction', `${sectionTitle} | ${newState}`);
        });
    },

    // Track conversions (Email copy, LinkedIn clicks)
    trackContactClicks() {
        document.addEventListener('click', (e) => {
            const target = e.target;
            
            // Email Buttons
            if (target.id === 'cta-email-btn' || target.id === 'footer-email-btn') {
                this.sendEvent('conversion', 'copy_email');
            }

            // LinkedIn Links
            if (target.href && target.href.includes('linkedin.com')) {
                this.sendEvent('conversion', 'linkedin_click');
            }
        });
    },

    // Track how deep they go (25%, 50%, 75%, 100%)
    trackScrollDepth() {
        let reached = new Set();
        window.addEventListener('scroll', () => {
            const h = document.documentElement, 
                  b = document.body,
                  st = 'scrollTop',
                  sh = 'scrollHeight';
            const percent = (h[st]||b[st]) / ((h[sh]||b[sh]) - h.clientHeight) * 100;

            [25, 50, 75, 100].forEach(mark => {
                if (percent >= mark && !reached.has(mark)) {
                    reached.add(mark);
                    this.sendEvent('scroll_depth', mark + '%');
                }
            });
        });
    },

    // Send to Clarity (if available)
    sendEvent(name, value) {
        console.log(`[Analytics] Event: ${name} = ${value}`);
        if (window.clarity) {
            window.clarity("set", name, value);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => Analytics.init());
