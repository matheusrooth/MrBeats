/**
 * Development Cache Busting Script
 * Forces cache invalidation during development
 * Only runs in development environment (not production)
 */

// Only run in development environment
if (!window.__IS_PROD__) {
    console.log('🔄 Dev cache busting script loaded');

    // Unregister any service workers
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(function(registrations) {
            for(let registration of registrations) {
                registration.unregister();
                console.log('🗑️ Service worker unregistered');
            }
        });
    }

    // Clear various caches
    if ('caches' in window) {
        caches.keys().then(function(names) {
            for (let name of names) {
                caches.delete(name);
                console.log('🗑️ Cache deleted:', name);
            }
        });
    }

    console.log('✅ Dev cache busting completed - relying on http-server no-cache headers');
} else {
    console.log('🏭 Production mode - dev cache busting disabled');
}