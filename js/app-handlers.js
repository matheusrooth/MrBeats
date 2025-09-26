/**
 * App Handlers - Event handlers for MR.Beats App
 * Extended functionality for audio controls, favorites, and auth
 */

// Extend BeatLibraryApp with additional methods
Object.assign(BeatLibraryApp.prototype, {
    
    // Attach event listeners to beat cards
    attachBeatCardListeners() {
        // Play/Pause buttons
        document.querySelectorAll('.play-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handlePlayPause(e));
        });

        // Progress bars
        document.querySelectorAll('.progress-container').forEach(container => {
            container.addEventListener('click', (e) => this.handleProgressClick(e));
        });

        // Volume buttons
        document.querySelectorAll('.volume-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleVolumeToggle(e));
        });

        // Volume sliders
        document.querySelectorAll('.volume-slider').forEach(slider => {
            slider.addEventListener('input', (e) => this.handleVolumeChange(e));
        });

        // Favorite buttons
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFavoriteToggle(e));
        });

        // Download buttons
        document.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleDownload(e));
        });
    },

    // Audio control handlers
    handlePlayPause(e) {
        e.preventDefault();
        const beatId = e.currentTarget.dataset.beatId;
        const src = e.currentTarget.dataset.src;
        
        if (beatId && src) {
            audioPlayer.toggle(beatId, src);
        }
    },

    handleProgressClick(e) {
        const beatId = e.currentTarget.dataset.beatId;
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = (clickX / rect.width) * 100;
        
        if (audioPlayer.getCurrentBeatId() === beatId) {
            audioPlayer.seek(percentage);
        }
    },

    handleVolumeToggle(e) {
        e.preventDefault();
        const popup = e.currentTarget.nextElementSibling;
        
        // Close other volume popups
        document.querySelectorAll('.volume-popup').forEach(p => {
            if (p !== popup) p.classList.add('hidden');
        });
        
        // Toggle current popup
        popup.classList.toggle('hidden');
    },

    handleVolumeChange(e) {
        const volume = parseFloat(e.target.value) / 100;
        audioPlayer.setVolume(volume);
    },

    // Favorites handling
    handleFavoriteToggle(e) {
        e.preventDefault();
        
        if (!authManager.isLoggedIn()) {
            this.showAuthModal();
            return;
        }

        const beatId = e.currentTarget.dataset.beatId;
        const userId = authManager.getUserId();
        
        if (beatId && userId) {
            store.toggleFavorite(userId, beatId);
            this.updateFavoriteButton(e.currentTarget, beatId);
            this.updateFavoritesUI();
        }
    },

    updateFavoriteButton(button, beatId) {
        const userId = authManager.getUserId();
        const isFavorite = userId ? store.isFavorite(userId, beatId) : false;
        const svg = button.querySelector('svg');
        
        if (isFavorite) {
            svg.classList.add('text-red-500', 'fill-current');
            svg.classList.remove('text-gray-400');
            button.setAttribute('aria-label', 'Ta bort från favoriter');
        } else {
            svg.classList.remove('text-red-500', 'fill-current');
            svg.classList.add('text-gray-400');
            button.setAttribute('aria-label', 'Lägg till i favoriter');
        }
    },

    // Download handling
    handleDownload(e) {
        e.preventDefault();
        const beatId = e.currentTarget.dataset.beatId;
        const src = e.currentTarget.dataset.src;
        const beat = window.beatsData.getBeatById(beatId);
        
        if (!beat) return;
        
        // Show tooltip for demo files
        if (src.includes('demo') || src.includes('placeholder')) {
            this.showTooltip(e.currentTarget, 'Demo-ljud – ej tillgängligt för nedladdning');
            return;
        }
        
        // Attempt download
        try {
            const link = document.createElement('a');
            link.href = src;
            link.download = `${beat.artist} - ${beat.title}.mp3`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Download failed:', error);
            this.showTooltip(e.currentTarget, 'Nedladdning misslyckades');
        }
    },

    // Player event handling
    handlePlayerEvents(data) {
        const { beatId } = data;
        
        switch (data.type || arguments[0]) {
            case 'play':
                this.updatePlayButton(beatId, true);
                this.updateCardState(beatId, true);
                break;
                
            case 'pause':
                this.updatePlayButton(beatId, false);
                this.updateCardState(beatId, false);
                break;
                
            case 'timeupdate':
                this.updateProgress(beatId, data.currentTime, data.duration, data.progress);
                break;
                
            case 'ended':
                this.updatePlayButton(beatId, false);
                this.updateCardState(beatId, false);
                this.resetProgress(beatId);
                break;
                
            case 'volumechange':
                this.updateVolumeUI(data.volume, data.isMuted);
                break;
                
            case 'error':
                console.error('Player error:', data.error);
                this.showTooltip(document.querySelector(`[data-beat-id="${beatId}"] .play-btn`), 'Fel vid uppspelning');
                break;
        }
    },

    updatePlayButton(beatId, isPlaying) {
        const button = document.querySelector(`[data-beat-id="${beatId}"] .play-btn`);
        if (button) {
            button.innerHTML = this.getPlayIcon(isPlaying ? 'pause' : 'play');
            button.setAttribute('aria-label', isPlaying ? 'Pausa' : 'Spela');
        }
    },

    updateCardState(beatId, isPlaying) {
        const card = document.querySelector(`[data-beat-id="${beatId}"]`);
        if (card) {
            if (isPlaying) {
                card.classList.add('border-dark-accent', 'ring-2', 'ring-dark-accent');
                card.classList.remove('border-gray-700');
            } else {
                card.classList.remove('border-dark-accent', 'ring-2', 'ring-dark-accent');
                card.classList.add('border-gray-700');
            }
        }
    },

    updateProgress(beatId, currentTime, duration, progress) {
        const card = document.querySelector(`[data-beat-id="${beatId}"]`);
        if (card) {
            const progressBar = card.querySelector('.progress-bar');
            const currentTimeEl = card.querySelector('.current-time');
            
            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
            
            if (currentTimeEl) {
                currentTimeEl.textContent = window.beatsData.formatTime(currentTime);
            }
        }
    },

    resetProgress(beatId) {
        const card = document.querySelector(`[data-beat-id="${beatId}"]`);
        if (card) {
            const progressBar = card.querySelector('.progress-bar');
            const currentTimeEl = card.querySelector('.current-time');
            
            if (progressBar) {
                progressBar.style.width = '0%';
            }
            
            if (currentTimeEl) {
                currentTimeEl.textContent = '0:00';
            }
        }
    },

    updateVolumeUI(volume, isMuted) {
        document.querySelectorAll('.volume-btn').forEach(btn => {
            const icon = btn.querySelector('svg');
            if (icon) {
                let level = 'high';
                if (isMuted || volume === 0) level = 'mute';
                else if (volume < 0.5) level = 'low';
                
                icon.outerHTML = this.getVolumeIcon(level);
            }
        });
        
        document.querySelectorAll('.volume-slider').forEach(slider => {
            slider.value = volume * 100;
        });
    },

    // Auth event handling
    handleAuthEvents(user) {
        this.updateAuthUI();
        this.updateFavoritesUI();
        this.updateMenuByAuth(); // Update menu visibility based on auth status
        this.renderBeats(); // Re-render to update favorite states
        this.hideAuthModal();
    },

    updateAuthUI() {
        const isLoggedIn = authManager.isLoggedIn();
        const user = authManager.getCurrentUser();
        
        // Toggle login button and user menu
        if (this.elements.loginBtn) {
            this.elements.loginBtn.classList.toggle('hidden', isLoggedIn);
        }
        
        if (this.elements.userMenu) {
            this.elements.userMenu.classList.toggle('hidden', !isLoggedIn);
        }
        
        // Update user info
        if (isLoggedIn && user) {
            if (this.elements.userName) {
                this.elements.userName.textContent = user.name;
            }
            
            if (this.elements.userEmail) {
                this.elements.userEmail.textContent = user.email;
            }
            
            if (this.elements.userAvatar && user.avatar) {
                this.elements.userAvatar.textContent = user.avatar.initials;
                this.elements.userAvatar.style.backgroundColor = user.avatar.backgroundColor;
            }
        }
        
        // Update favorite buttons state
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            if (isLoggedIn) {
                btn.classList.remove('opacity-50', 'cursor-not-allowed');
                btn.removeAttribute('disabled');
            } else {
                btn.classList.add('opacity-50', 'cursor-not-allowed');
                btn.setAttribute('disabled', 'true');
            }
        });
    },

    updateFavoritesUI() {
        const userId = authManager.getUserId();
        const favoritesCount = userId ? store.getFavorites(userId).length : 0;
        
        if (this.elements.favoritesBadge) {
            this.elements.favoritesBadge.textContent = favoritesCount;
            this.elements.favoritesBadge.classList.toggle('hidden', favoritesCount === 0);
        }
    },

    // Auth modal handling
    showAuthModal() {
        if (this.elements.authModal && this.elements.authOverlay) {
            // Store the element that opened the modal for focus restoration
            this.modalOpener = document.activeElement;
            
            // Show overlay and modal
            this.elements.authOverlay.classList.remove('hidden');
            this.elements.authModal.classList.remove('hidden');
            
            // Lock body scroll
            document.body.classList.add('overflow-hidden');
            
            // Add ESC key listener and overlay click listener
            this.addEscListener();
            this.addOverlayListener();
            
            // Focus first input
            const firstInput = this.elements.authModal.querySelector('input');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
        }
    },

    hideAuthModal() {
        if (this.elements.authModal && this.elements.authOverlay) {
            // Hide overlay and modal
            this.elements.authOverlay.classList.add('hidden');
            this.elements.authModal.classList.add('hidden');
            
            // Unlock body scroll
            document.body.classList.remove('overflow-hidden');
            
            this.clearAuthForms();
            
            // Remove listeners
            this.removeEscListener();
            this.removeOverlayListener();
            
            // Restore focus to opener element
            if (this.modalOpener && this.modalOpener.focus) {
                this.modalOpener.focus();
            }
            this.modalOpener = null;
        }
    },

    addEscListener() {
        this.escHandler = (e) => {
            if (e.key === 'Escape' && !this.elements.authModal.classList.contains('hidden')) {
                this.hideAuthModal();
            }
        };
        document.addEventListener('keydown', this.escHandler);
    },

    removeEscListener() {
        if (this.escHandler) {
            document.removeEventListener('keydown', this.escHandler);
            this.escHandler = null;
        }
    },

    addOverlayListener() {
        this.overlayHandler = (e) => {
            if (e.target === this.elements.authOverlay) {
                this.hideAuthModal();
            }
        };
        this.elements.authOverlay.addEventListener('click', this.overlayHandler);
    },

    removeOverlayListener() {
        if (this.overlayHandler && this.elements.authOverlay) {
            this.elements.authOverlay.removeEventListener('click', this.overlayHandler);
            this.overlayHandler = null;
        }
    },

    switchAuthTab(tab) {
        const isSignup = tab === 'register';
        const isLogin = tab === 'login';
        
        // Update tab buttons with proper highlighting and ARIA
        this.elements.authTabs.forEach(t => {
            const isActive = t.dataset.tab === tab;
            
            // Remove all active styles first
            t.classList.remove('border-dark-accent', 'text-dark-accent', 'border-transparent', 'text-gray-400');
            
            // Apply appropriate styles
            if (isActive) {
                t.classList.add('border-dark-accent', 'text-dark-accent');
                t.setAttribute('aria-selected', 'true');
            } else {
                t.classList.add('border-transparent', 'text-gray-400');
                t.setAttribute('aria-selected', 'false');
            }
        });
        
        // Update forms with proper visibility and ARIA
        this.elements.authForms.forEach(form => {
            const shouldShow = form.id === `${tab}Form`;
            
            if (shouldShow) {
                form.classList.remove('hidden');
                form.setAttribute('aria-hidden', 'false');
            } else {
                form.classList.add('hidden');
                form.setAttribute('aria-hidden', 'true');
            }
        });
        
        // Focus first input in active form
        const activeForm = document.getElementById(`${tab}Form`);
        if (activeForm) {
            const firstInput = activeForm.querySelector('input');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
        }
    },

    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const credentials = {
            email: formData.get('email'),
            password: formData.get('password')
        };
        
        try {
            this.clearAuthErrors();
            this.setAuthLoading(true);
            
            await authManager.login(credentials);
            
        } catch (error) {
            this.showAuthErrors(error);
        } finally {
            this.setAuthLoading(false);
        }
    },

    async handleRegister(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const userData = {
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password')
        };
        
        try {
            this.clearAuthErrors();
            this.setAuthLoading(true);
            
            await authManager.register(userData);
            
        } catch (error) {
            this.showAuthErrors(error);
        } finally {
            this.setAuthLoading(false);
        }
    },

    logout() {
        authManager.logout();
    },

    // Auth form helpers
    clearAuthForms() {
        this.elements.authForms.forEach(form => {
            form.reset();
        });
        this.clearAuthErrors();
    },

    clearAuthErrors() {
        document.querySelectorAll('.auth-error').forEach(el => {
            el.textContent = '';
            el.classList.add('hidden');
        });
    },

    showAuthErrors(error) {
        if (error.errors) {
            Object.entries(error.errors).forEach(([field, message]) => {
                const errorEl = document.getElementById(`${field}Error`);
                if (errorEl) {
                    errorEl.textContent = message;
                    errorEl.classList.remove('hidden');
                }
            });
        }
    },

    setAuthLoading(loading) {
        const buttons = document.querySelectorAll('.auth-form button[type="submit"]');
        buttons.forEach(btn => {
            btn.disabled = loading;
            btn.textContent = loading ? 'Laddar...' : btn.dataset.originalText || btn.textContent;
            if (!btn.dataset.originalText) {
                btn.dataset.originalText = btn.textContent;
            }
        });
    },

    // Empty state handling
    showEmptyState() {
        if (this.elements.beatGrid) {
            this.elements.beatGrid.classList.add('hidden');
        }
        
        if (this.elements.emptyState) {
            this.elements.emptyState.classList.remove('hidden');
            
            // Update empty state content based on current filter
            let title = 'Inga beats hittades';
            let message = 'Prova att ändra dina sökkriterier eller filter.';
            
            if (this.currentFilter.favorites) {
                title = 'Inga favoriter än';
                message = 'Klicka på hjärtat på beats du gillar för att lägga till dem i dina favoriter.';
            } else if (this.currentFilter.search) {
                title = 'Inga sökresultat';
                message = `Inga beats matchade "${this.currentFilter.search}". Prova ett annat sökord.`;
            } else if (this.currentFilter.genre) {
                const genreName = window.beatsData.getGenreDisplayName(this.currentFilter.genre);
                title = `Inga ${genreName} beats`;
                message = 'Prova en annan genre eller ta bort filtret.';
            }
            
            if (this.elements.emptyStateTitle) {
                this.elements.emptyStateTitle.textContent = title;
            }
            
            if (this.elements.emptyStateMessage) {
                this.elements.emptyStateMessage.textContent = message;
            }
        }
    },

    hideEmptyState() {
        if (this.elements.emptyState) {
            this.elements.emptyState.classList.add('hidden');
        }
        
        if (this.elements.beatGrid) {
            this.elements.beatGrid.classList.remove('hidden');
        }
    },

    // Utility methods
    showTooltip(element, message) {
        // Simple tooltip implementation
        const tooltip = document.createElement('div');
        tooltip.className = 'absolute bg-gray-800 text-white text-xs px-2 py-1 rounded z-50';
        tooltip.textContent = message;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
        tooltip.style.top = `${rect.top - tooltip.offsetHeight - 5}px`;
        
        setTimeout(() => {
            document.body.removeChild(tooltip);
        }, 2000);
    },

    // Keyboard handling
    handleKeyboard(e) {
        // ESC to close sidebar (auth modal ESC is handled separately)
        if (e.key === 'Escape') {
            if (!this.elements.sidebar.classList.contains('sidebar-open')) {
                this.closeSidebar();
            }
        }
        
        // Space to play/pause current track
        if (e.key === ' ' && e.target.tagName !== 'INPUT') {
            e.preventDefault();
            const currentBeatId = audioPlayer.getCurrentBeatId();
            if (currentBeatId) {
                const beat = window.beatsData.getBeatById(currentBeatId);
                if (beat) {
                    audioPlayer.toggle(currentBeatId, beat.src);
                }
            }
        }
    }
});