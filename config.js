/**
 * Application Configuration
 * Handles versioning and environment detection for cache-busting
 */

// Application version - bump this for each release to force cache invalidation
window.__APP_VERSION__ = "1.0.0";

// Production detection - true when not running on localhost
window.__IS_PROD__ = !location.hostname.includes("localhost");

// Log environment info
console.log(`🌍 Environment: ${window.__IS_PROD__ ? 'Production' : 'Development'}`);
console.log(`📦 App Version: ${window.__APP_VERSION__}`);