/**
 * App.js - Main application controller for MR.Beats
 * Coordinates all modules and manages UI state
 */

class BeatLibraryApp {
    constructor() {
        this.currentFilter = {
            genre: null,
            search: '',
            favorites: false
        };
        
        this.debounceTimer = null;
        this.isInitialized = false;
        
        // UI elements
        this.elements = {};
        
        // Bind methods
        this.handleSearch = this.handleSearch.bind(this);
        this.handleGenreFilter = this.handleGenreFilter.bind(this);
        this.handleFavoritesFilter = this.handleFavoritesFilter.bind(this);
        this.handlePlayerEvents = this.handlePlayerEvents.bind(this);
        this.handleAuthEvents = this.handleAuthEvents.bind(this);
    }

    async init() {
        if (this.isInitialized) return;
        
        try {
            // Cache DOM elements
            this.cacheElements();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Setup module event listeners
            this.setupModuleListeners();
            
            // Setup sticky header
            this.setupStickyHeader();
            
            // Setup menu actions
            this.setupMenuActions();
            
            // Initial render
            this.renderBeats();
            this.updateAuthUI();
            this.updateFavoritesUI();
            
            this.isInitialized = true;
            console.log('MR.Beats App initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
        }
    }

    cacheElements() {
        this.elements = {
            // Header elements
            hamburgerBtn: document.getElementById('hamburgerBtn'),
            sideMenu: document.getElementById('sideMenu'),
            sideMenuOverlay: document.getElementById('sideMenuOverlay'),
            sideMenuClose: document.getElementById('sideMenuClose'),
            homeBtn: document.getElementById('homeBtn'),
            searchBtn: document.getElementById('searchBtn'),
            searchBar: document.getElementById('searchBar'),
            searchInput: document.querySelector('#searchBar input'),
            favoritesBtn: document.getElementById('favoritesBtn'),
            favoritesBadge: document.getElementById('favoritesBadge'),
            loginBtn: document.getElementById('loginBtn'),
            userMenu: document.getElementById('userMenu'),
            userAvatar: document.getElementById('userAvatar'),
            userName: document.getElementById('userName'),
            userEmail: document.getElementById('userEmail'),
            logoutBtn: document.getElementById('logoutBtn'),
            
            // Genre buttons
            genreButtons: document.querySelectorAll('.genre-btn'),
            
            // Beat grid
            beatGrid: document.getElementById('beatGrid'),
            
            // Modals
            authOverlay: document.getElementById('authOverlay'),
            authModal: document.getElementById('authModal'),
            authTabs: document.querySelectorAll('.auth-tab'),
            authForms: document.querySelectorAll('.auth-form'),
            loginForm: document.getElementById('loginForm'),
            registerForm: document.getElementById('registerForm'),
            closeAuthModal: document.getElementById('closeAuthModal'),
            
            // Empty states
            emptyState: document.getElementById('emptyState'),
            emptyStateTitle: document.getElementById('emptyStateTitle'),
            emptyStateMessage: document.getElementById('emptyStateMessage')
        };
    }

    setupEventListeners() {
        // Hamburger menu
        if (this.elements.hamburgerBtn) {
            this.elements.hamburgerBtn.addEventListener('click', () => this.openSideMenu(this.elements.hamburgerBtn));
        }
        
        if (this.elements.sideMenuClose) {
            this.elements.sideMenuClose.addEventListener('click', () => this.closeSideMenu());
        }
        
        if (this.elements.sideMenuOverlay) {
            this.elements.sideMenuOverlay.addEventListener('click', () => this.closeSideMenu());
        }

        // Home button
        if (this.elements.homeBtn) {
            this.elements.homeBtn.addEventListener('click', () => this.handleHomeClick());
        }

        // Search
        if (this.elements.searchBtn) {
            this.elements.searchBtn.addEventListener('click', () => this.toggleSearch());
        }
        
        if (this.elements.searchInput) {
            this.elements.searchInput.addEventListener('input', this.handleSearch);
        }

        // Favorites filter
        if (this.elements.favoritesBtn) {
            this.elements.favoritesBtn.addEventListener('click', this.handleFavoritesFilter);
        }

        // Genre filters
        this.elements.genreButtons.forEach(btn => {
            btn.addEventListener('click', () => this.handleGenreFilter(btn.dataset.genre));
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.handleGenreFilter(btn.dataset.genre);
                }
            });
        });

        // Auth UI
        if (this.elements.loginBtn) {
            this.elements.loginBtn.addEventListener('click', () => this.showAuthModal());
        }
        
        if (this.elements.logoutBtn) {
            this.elements.logoutBtn.addEventListener('click', () => this.logout());
        }

        // Modal handling
        if (this.elements.closeAuthModal) {
            this.elements.closeAuthModal.addEventListener('click', () => this.hideAuthModal());
        }
        
        if (this.elements.authModal) {
            this.elements.authModal.addEventListener('click', (e) => {
                if (e.target === this.elements.authModal) {
                    this.hideAuthModal();
                }
            });
        }

        // Auth tabs
        this.elements.authTabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchAuthTab(tab.dataset.tab));
            
            // Keyboard navigation for tabs
            tab.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const tabs = Array.from(this.elements.authTabs);
                    const currentIndex = tabs.indexOf(tab);
                    let nextIndex;
                    
                    if (e.key === 'ArrowLeft') {
                        nextIndex = currentIndex === 0 ? tabs.length - 1 : currentIndex - 1;
                    } else {
                        nextIndex = currentIndex === tabs.length - 1 ? 0 : currentIndex + 1;
                    }
                    
                    const nextTab = tabs[nextIndex];
                    this.switchAuthTab(nextTab.dataset.tab);
                    nextTab.focus();
                }
            });
        });

        // Auth forms
        if (this.elements.loginForm) {
            this.elements.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        if (this.elements.registerForm) {
            this.elements.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    setupModuleListeners() {
        // Audio player events
        audioPlayer.on('play', this.handlePlayerEvents);
        audioPlayer.on('pause', this.handlePlayerEvents);
        audioPlayer.on('timeupdate', this.handlePlayerEvents);
        audioPlayer.on('ended', this.handlePlayerEvents);
        audioPlayer.on('volumechange', this.handlePlayerEvents);
        audioPlayer.on('error', this.handlePlayerEvents);

        // Auth events
        authManager.on('login', this.handleAuthEvents);
        authManager.on('logout', this.handleAuthEvents);
        authManager.on('register', this.handleAuthEvents);
    }

    // Search functionality
    handleSearch(e) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            this.currentFilter.search = e.target.value.toLowerCase().trim();
            this.renderBeats();
        }, 200);
    }

    toggleSearch() {
        if (this.elements.searchBar) {
            this.elements.searchBar.classList.toggle('hidden');
            if (!this.elements.searchBar.classList.contains('hidden')) {
                this.elements.searchInput.focus();
            }
        }
    }

    // Genre filtering
    handleGenreFilter(genre) {
        // Check if clicking on already active genre (deselect)
        if (this.currentFilter.genre === genre) {
            this.currentFilter.genre = null;
            this.clearGenreSelection();
        } else {
            // Update filter
            this.currentFilter.genre = genre;
            this.updateGenreSelection(genre);
        }
        
        // Re-render
        this.renderBeats();
    }

    updateGenreSelection(genre) {
        // Clear all active states
        this.elements.genreButtons.forEach(btn => {
            btn.setAttribute('data-active', 'false');
            btn.setAttribute('aria-pressed', 'false');
        });
        
        // Set active state for selected genre
        const activeBtn = document.querySelector(`[data-genre="${genre}"]`);
        if (activeBtn) {
            activeBtn.setAttribute('data-active', 'true');
            activeBtn.setAttribute('aria-pressed', 'true');
        }
    }

    clearGenreSelection() {
        // Clear all active states
        this.elements.genreButtons.forEach(btn => {
            btn.setAttribute('data-active', 'false');
            btn.setAttribute('aria-pressed', 'false');
        });
    }



    // Favorites filtering
    handleFavoritesFilter() {
        this.currentFilter.favorites = !this.currentFilter.favorites;
        
        // Update button state
        if (this.elements.favoritesBtn) {
            this.elements.favoritesBtn.classList.toggle('text-red-500', this.currentFilter.favorites);
        }
        
        this.renderBeats();
    }

    // Home button - clear all filters
    handleHomeClick() {
        // Clear any pending debounced search
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = null;
        }

        // Reset all filters
        this.currentFilter = {
            search: '',
            genre: 'all',
            favorites: false
        };

        // Clear search input
        if (this.elements.searchInput) {
            this.elements.searchInput.value = '';
        }

        // Hide search bar if visible
        if (this.elements.searchBar && !this.elements.searchBar.classList.contains('hidden')) {
            this.toggleSearch();
        }

        // Clear genre selection
        this.clearGenreSelection();
        
        // Reset carousel
        this.carousel.activeGenreId = null;
        this.renderCarousel();

        // Clear favorites filter
        if (this.elements.favoritesBtn) {
            this.elements.favoritesBtn.classList.remove('text-red-500');
        }

        // Re-render beats
        this.renderBeats();

        // Close sidebar if open
        this.closeSidebar();
    }

    // Side Menu
    populateSideMenu() {
        const me = store.getCurrentUser();
        const userEl = document.getElementById('menuUser');
        const logoutBtn = document.querySelector('[data-action="logout"]');
        const loginBtn = document.querySelector('[data-action="login"]');

        if (me) {
            userEl.textContent = me.email || 'Inloggad';
            loginBtn.classList.add('hidden');
            logoutBtn.classList.remove('hidden');
        } else {
            userEl.textContent = 'Ej inloggad';
            loginBtn.classList.remove('hidden');
            logoutBtn.classList.add('hidden');
        }

        // Update favorite count
        const favCountEl = document.getElementById('favCount');
        const count = me ? store.getFavorites(me.id).length : 0;
        favCountEl.textContent = count ? `(${count})` : '';
    }

    openSideMenu(opener) {
        this.menuOpenerEl = opener || document.getElementById('hamburgerBtn');
        
        if (this.elements.sideMenu && this.elements.sideMenuOverlay) {
            this.elements.sideMenu.classList.remove('hidden');
            this.elements.sideMenu.classList.remove('-translate-x-full');
            this.elements.sideMenuOverlay.classList.remove('hidden');
            document.body.classList.add('overflow-hidden');
            
            this.populateSideMenu();
            this.updateMenuByAuth();
            this.trapFocusIn('#sideMenu');
            
            // Update aria-expanded for accessibility
            if (this.elements.hamburgerBtn) {
                this.elements.hamburgerBtn.setAttribute('aria-expanded', 'true');
            }
        }
    }

    closeSideMenu() {
        if (this.elements.sideMenu && this.elements.sideMenuOverlay) {
            this.elements.sideMenu.classList.add('hidden');
            this.elements.sideMenu.classList.add('-translate-x-full');
            this.elements.sideMenuOverlay.classList.add('hidden');
            document.body.classList.remove('overflow-hidden');
            
            this.releaseFocusTrap();
            
            // Update aria-expanded for accessibility
            if (this.elements.hamburgerBtn) {
                this.elements.hamburgerBtn.setAttribute('aria-expanded', 'false');
            }
            
            // Restore focus
            if (this.menuOpenerEl) {
                this.menuOpenerEl.focus();
            }
        }
    }

    trapFocusIn(selector) {
        const element = document.querySelector(selector);
        if (!element) return;
        
        const focusableElements = element.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        // Focus first element
        if (firstElement) {
            setTimeout(() => firstElement.focus(), 100);
        }
        
        this.focusTrapHandler = (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            }
        };
        
        document.addEventListener('keydown', this.focusTrapHandler);
    }

    releaseFocusTrap() {
        if (this.focusTrapHandler) {
            document.removeEventListener('keydown', this.focusTrapHandler);
            this.focusTrapHandler = null;
        }
    }

    setupMenuActions() {
        const menu = document.getElementById('sideMenu');
        if (!menu) return;

        menu.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const action = btn.getAttribute('data-action');

            if (action === 'go-home') {
                this.resetAllFilters();
                this.applyFilters();
            }
            if (action === 'open-upload') {
                const me = store.getCurrentUser();
                if (!me) return openAuthModal();
                openUploadModal();
            }
            if (action === 'show-favorites') {
                this.setFavoritesOnly(true);
                this.applyFilters();
            }
            if (action === 'open-search') this.openSearchOverlay();
            if (action === 'login') openAuthModal();
            if (action === 'logout') {
                auth.logout();
                this.applyFilters();
            }
            this.closeSideMenu();
        });

        // ESC key handling
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeSideMenu();
        }, { passive: true });
    }

    resetAllFilters() {
        this.currentFilter.genre = null;
        this.currentFilter.search = '';
        this.currentFilter.favorites = false;
        this.clearGenreSelection();
        if (this.elements.searchInput) {
            this.elements.searchInput.value = '';
        }
    }

    setFavoritesOnly(value) {
        this.favoritesOnly = value;
    }

    openSearchOverlay() {
        if (this.elements.searchOverlay) {
            this.elements.searchOverlay.classList.remove('hidden');
            if (this.elements.searchInput) {
                this.elements.searchInput.focus();
            }
        }
    }

    applyFilters() {
        this.renderBeats();
        this.updateGenreSelection(this.currentFilter.genre);
        this.updateFavoritesUI();
    }

    updateMenuByAuth() {
        const me = store.getCurrentUser();
        
        // Toggle visibility of menu items based on auth status
        document.querySelectorAll('[data-auth="in"]').forEach(el => {
            el.classList.toggle('hidden', !me);
        });
        document.querySelectorAll('[data-auth="out"]').forEach(el => {
            el.classList.toggle('hidden', !!me);
        });
        
        // Update user info display
        const userEl = document.getElementById('menuUser');
        if (userEl) {
            userEl.textContent = me ? (me.email || 'Inloggad') : 'Ej inloggad';
        }
        
        // Update favorites count
        const favCountEl = document.getElementById('favCount');
        if (favCountEl) {
            const count = me ? store.getFavorites(me.id).length : 0;
            favCountEl.textContent = count ? `(${count})` : '';
        }
    }

    setupStickyHeader() {
        const headerEl = document.getElementById('siteHeader');
        if (!headerEl) return;
        
        // Function to set header height CSS variable
        const setHeaderOffsetVar = () => {
            const h = headerEl.getBoundingClientRect().height;
            document.documentElement.style.setProperty('--header-h', `${Math.ceil(h)}px`);
        };
        
        const onScroll = () => {
            headerEl.classList.toggle('header--scrolled', window.scrollY > 8);
            setHeaderOffsetVar(); // Update height when header state changes
        };
        
        // Set up event listeners
        window.addEventListener('load', setHeaderOffsetVar);
        window.addEventListener('resize', setHeaderOffsetVar);
        window.addEventListener('scroll', onScroll, { passive: true });
        
        // Initial setup
        setHeaderOffsetVar();
        onScroll();
    }

    // Beat rendering
    renderBeats() {
        const filteredBeats = this.getFilteredBeats();
        
        // Tillfällig debug-loggning för att verifiera funktionalitet
        console.debug('[beats]', {
            activeGenreId: this.currentFilter.genre,
            favoritesOnly: this.currentFilter.favorites,
            searchQuery: this.currentFilter.search,
            total: window.beatsData.getAllBeats().length,
            filtered: filteredBeats.length
        });
        
        if (filteredBeats.length === 0) {
            this.showEmptyState();
        } else {
            this.hideEmptyState();
            this.renderBeatGrid(filteredBeats);
        }
    }

    getFilteredBeats() {
        // Always start from the complete dataset
        let filtered = [...window.beatsData.getAllBeats()];
        
        // Apply genre filter first
        if (this.currentFilter.genre) {
            filtered = filtered.filter(beat => {
                // Direct match
                if (beat.genre === this.currentFilter.genre) return true;
                
                // Check if beat genre normalizes to the same ID as filter
                const normalizedBeatGenre = window.normalizeGenre && window.normalizeGenre(beat.genre);
                const normalizedFilterGenre = window.normalizeGenre && window.normalizeGenre(this.currentFilter.genre);
                
                return normalizedBeatGenre === normalizedFilterGenre && normalizedBeatGenre !== null;
            });
        }
        
        // Apply favorites filter
        if (this.currentFilter.favorites) {
            const userId = authManager.getUserId();
            if (userId) {
                const favorites = store.getFavorites(userId);
                filtered = filtered.filter(beat => favorites.includes(beat.id));
            } else {
                filtered = [];
            }
        }
        
        // Apply search filter last (search across title, artist, and genre)
        if (this.currentFilter.search && this.currentFilter.search.trim()) {
            const query = this.currentFilter.search.trim().toLowerCase();
            filtered = filtered.filter(beat => 
                (beat.title || '').toLowerCase().includes(query) ||
                (beat.artist || '').toLowerCase().includes(query) ||
                (beat.genre || '').toLowerCase().includes(query)
            );
        }
        
        return filtered;
    }

    renderBeatGrid(beats) {
        if (!this.elements.beatGrid) return;
        
        const userId = authManager.getUserId();
        
        this.elements.beatGrid.innerHTML = beats.map(beat => {
            const isFavorite = userId ? store.isFavorite(userId, beat.id) : false;
            const isPlaying = audioPlayer.isCurrentlyPlaying(beat.id);
            
            return this.createBeatCard(beat, isFavorite, isPlaying);
        }).join('');
        
        // Add event listeners to new cards
        this.attachBeatCardListeners();
    }

    createBeatCard(beat, isFavorite, isPlaying) {
        const cardClass = isPlaying ? 'playing-card' : '';
        const playIcon = isPlaying ? 'pause' : 'play';
        const heartClass = isFavorite ? 'text-red-500 fill-current' : 'text-fg-1 hover:text-red-500';
        
        return `
            <article class="bg-[--bg-1] rounded-2xl ring-1 ring-[color:var(--line)] shadow-[0_10px_30px_rgba(0,0,0,.35)] hover:-translate-y-[2px] transition ${cardClass}" data-beat-id="${beat.id}">
                <!-- Cover Image -->
                <div class="aspect-video bg-[--bg-2] rounded-t-2xl overflow-hidden">
                    <div class="w-full h-full bg-gradient-to-br from-accent to-fg-1 flex items-center justify-center">
                        <svg class="w-12 h-12 text-fg-0 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM15.657 6.343a1 1 0 011.414 0A9.972 9.972 0 0119 12a9.972 9.972 0 01-1.929 5.657 1 1 0 11-1.414-1.414A7.971 7.971 0 0017 12a7.971 7.971 0 00-1.343-4.243 1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                    </div>
                </div>
                
                <!-- Content -->
                <div class="p-4 md:p-5">
                    <h3 class="text-[--fg-0] font-semibold leading-tight line-clamp-1">${beat.title}</h3>
                    <p class="text-sm text-[--fg-1] mt-1 line-clamp-1">av ${beat.artist}</p>
                    <div class="mt-3 flex items-center gap-2 text-xs text-[--fg-1]">
                        <span>${beat.bpm} BPM</span>
                        <span class="bg-[--bg-2] text-[--fg-1] px-2 py-1 rounded-full">${window.beatsData.getGenreDisplayName(beat.genre)}</span>
                    </div>
                    
                    <!-- Control Dock -->
                    <div class="mt-4 bg-[--bg-2] rounded-xl ring-1 ring-[color:var(--line)] px-3 py-2 flex items-center gap-2">
                        <!-- Left: Play/Pause -->
                        <button class="play-btn w-10 h-10 bg-accent hover:bg-fg-1 rounded-xl flex items-center justify-center transition-colors" 
                                data-beat-id="${beat.id}" data-src="${beat.src}" aria-label="${isPlaying ? 'Pausa' : 'Spela'} ${beat.title}">
                            ${this.getPlayIcon(playIcon)}
                        </button>
                        
                        <!-- Center: Progress -->
                        <div class="flex-1 mx-4">
                            <div class="text-xs text-fg-1 mb-1 flex justify-between">
                                <span class="current-time">0:00</span>
                                <span class="duration">${window.beatsData.formatTime(beat.duration || 0)}</span>
                            </div>
                            <div class="progress-container w-full h-1 bg-line rounded-full cursor-pointer" data-beat-id="${beat.id}">
                                <div class="progress-bar h-full bg-accent rounded-full transition-all duration-100" style="width: 0%"></div>
                            </div>
                        </div>
                        
                        <!-- Right: Actions -->
                        <div class="flex items-center space-x-2">
                            <!-- Volume Control -->
                            <div class="relative">
                                <button class="volume-btn icon-btn" data-beat-id="${beat.id}" aria-label="Volymkontroll">
                                    ${this.getVolumeIcon('high')}
                                </button>
                                <div class="volume-popup panel absolute bottom-full right-0 mb-2 p-3 hidden">
                                    <input type="range" class="volume-slider w-20" min="0" max="100" value="70" data-beat-id="${beat.id}">
                                </div>
                            </div>
                            
                            <!-- Favorite Button -->
                            <button class="favorite-btn icon-btn ${authManager.isLoggedIn() ? '' : 'opacity-50 cursor-not-allowed'}" 
                                    data-beat-id="${beat.id}" aria-label="${isFavorite ? 'Ta bort från favoriter' : 'Lägg till i favoriter'}"
                                    ${authManager.isLoggedIn() ? '' : 'disabled'}>
                                <svg class="w-4 h-4 ${heartClass}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.25" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                                </svg>
                            </button>
                            
                            <!-- Download Button -->
                            <button class="download-btn icon-btn" 
                                    data-beat-id="${beat.id}" data-src="${beat.src}" aria-label="Ladda ner ${beat.title}">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.25" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </article>
        `;
    }

    // Continue in next part due to length...
    getPlayIcon(type) {
        if (type === 'pause') {
            return `<svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"></path>
            </svg>`;
        }
        return `<svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"></path>
        </svg>`;
    }

    getVolumeIcon(level) {
        const icons = {
            mute: `<svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clip-rule="evenodd"></path></svg>`,
            low: `<svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clip-rule="evenodd"></path></svg>`,
            high: `<svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM15.657 6.343a1 1 0 011.414 0A9.972 9.972 0 0119 12a9.972 9.972 0 01-1.929 5.657 1 1 0 11-1.414-1.414A7.971 7.971 0 0017 12a7.971 7.971 0 00-1.343-4.243 1 1 0 010-1.414z" clip-rule="evenodd"></path></svg>`
        };
        return icons[level] || icons.high;
    }

    // Event handlers will continue in the next part...
}

// Global functions for genre carousel integration
window.setActiveGenreFilter = function(genreId) {
    if (window.app && window.app.currentFilter) {
        window.app.currentFilter.genre = genreId;
    }
};

window.applyFilters = function() {
    if (window.app && typeof window.app.applyFilters === 'function') {
        window.app.applyFilters();
    }
};