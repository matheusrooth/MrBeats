/**
 * Production Cache Busting Script
 * Adds version parameters to CSS and JS assets in production
 */

(function() {
    // Only run in production and when version is available
    if (!window.__IS_PROD__ || !window.__APP_VERSION__) {
        console.log('🔧 Production cache-busting skipped (dev mode or no version)');
        return;
    }

    console.log('🚀 Applying production cache-busting...');

    // Helper function to add version parameter to URLs
    const withVersion = (url) => {
        if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url;
        return url.includes('?') 
            ? `${url}&v=${window.__APP_VERSION__}` 
            : `${url}?v=${window.__APP_VERSION__}`;
    };

    // Apply cache-busting to all script and stylesheet elements
    document.querySelectorAll('script[src], link[rel="stylesheet"][href]').forEach(element => {
        const attribute = element.tagName === 'SCRIPT' ? 'src' : 'href';
        const currentUrl = element.getAttribute(attribute);
        
        if (currentUrl && !currentUrl.includes('v=')) {
            const newUrl = withVersion(currentUrl);
            element.setAttribute(attribute, newUrl);
            console.log(`📦 Cache-busted: ${currentUrl} → ${newUrl}`);
        }
    });

    console.log('✅ Production cache-busting completed');
})();