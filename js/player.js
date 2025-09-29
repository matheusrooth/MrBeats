/**
 * Player.js - Audio player manager for MR.Beats
 * Handles single-instance audio playback with controls
 */

class AudioPlayer {
    constructor() {
        this.currentAudio = null;
        this.currentBeatId = null;
        this.isPlaying = false;
        this.volume = 0.7;
        this.isMuted = false;
        this.previousVolume = this.volume;
        
        // Event listeners for UI updates
        this.listeners = {
            play: [],
            pause: [],
            timeupdate: [],
            ended: [],
            volumechange: [],
            loadstart: [],
            canplay: [],
            error: []
        };

        // Bind methods
        this.handleTimeUpdate = this.handleTimeUpdate.bind(this);
        this.handleEnded = this.handleEnded.bind(this);
        this.handleCanPlay = this.handleCanPlay.bind(this);
        this.handleError = this.handleError.bind(this);
    }

    // Event system
    on(event, callback) {
        if (this.listeners[event]) {
            this.listeners[event].push(callback);
        }
    }

    off(event, callback) {
        if (this.listeners[event]) {
            this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
        }
    }

    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }

    // Audio management
    async play(beatId, src) {
        try {
            console.log('🎵 Attempting to play:', { beatId, src });
            
            // Stop current audio if playing different beat
            if (this.currentBeatId && this.currentBeatId !== beatId) {
                console.log('🛑 Stopping current audio:', this.currentBeatId);
                this.stop();
            }

            // Create new audio element if needed
            if (!this.currentAudio || this.currentBeatId !== beatId) {
                console.log('🔧 Creating new audio element for:', beatId);
                this.createAudioElement(src);
                this.currentBeatId = beatId;
            }

            // Play audio
            console.log('▶️ Starting playback...');
            await this.currentAudio.play();
            this.isPlaying = true;
            console.log('✅ Audio playing successfully:', beatId);
            this.emit('play', { beatId, currentTime: this.currentAudio.currentTime });

        } catch (error) {
            console.error('❌ Error playing audio:', error);
            console.error('🔍 Error details:', { beatId, src, errorName: error.name, errorMessage: error.message });
            this.emit('error', { beatId, error: error.message });
        }
    }

    pause() {
        if (this.currentAudio && this.isPlaying) {
            this.currentAudio.pause();
            this.isPlaying = false;
            this.emit('pause', { 
                beatId: this.currentBeatId, 
                currentTime: this.currentAudio.currentTime 
            });
        }
    }

    stop() {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
            this.removeAudioListeners();
            this.currentAudio = null;
        }
        this.isPlaying = false;
        this.currentBeatId = null;
    }

    toggle(beatId, src) {
        if (this.currentBeatId === beatId && this.isPlaying) {
            this.pause();
        } else {
            this.play(beatId, src);
        }
    }

    // Audio element management
    createAudioElement(src) {
        console.log('🔧 Creating audio element with src:', src);
        
        // Clean up existing audio
        if (this.currentAudio) {
            console.log('🧹 Cleaning up existing audio element');
            this.removeAudioListeners();
        }

        // Create new audio element
        this.currentAudio = new Audio(src);
        this.currentAudio.volume = this.isMuted ? 0 : this.volume;
        this.currentAudio.preload = 'metadata';
        
        console.log('🎛️ Audio element created:', { 
            src: this.currentAudio.src, 
            volume: this.currentAudio.volume, 
            preload: this.currentAudio.preload 
        });

        // Add event listeners
        this.addAudioListeners();

        this.emit('loadstart', { src });
    }

    addAudioListeners() {
        if (!this.currentAudio) return;

        this.currentAudio.addEventListener('timeupdate', this.handleTimeUpdate);
        this.currentAudio.addEventListener('ended', this.handleEnded);
        this.currentAudio.addEventListener('canplay', this.handleCanPlay);
        this.currentAudio.addEventListener('error', this.handleError);
    }

    removeAudioListeners() {
        if (!this.currentAudio) return;

        this.currentAudio.removeEventListener('timeupdate', this.handleTimeUpdate);
        this.currentAudio.removeEventListener('ended', this.handleEnded);
        this.currentAudio.removeEventListener('canplay', this.handleCanPlay);
        this.currentAudio.removeEventListener('error', this.handleError);
    }

    // Event handlers
    handleTimeUpdate() {
        if (this.currentAudio) {
            this.emit('timeupdate', {
                beatId: this.currentBeatId,
                currentTime: this.currentAudio.currentTime,
                duration: this.currentAudio.duration || 0,
                progress: this.currentAudio.duration ? 
                    (this.currentAudio.currentTime / this.currentAudio.duration) * 100 : 0
            });
        }
    }

    handleEnded() {
        this.isPlaying = false;
        this.emit('ended', { beatId: this.currentBeatId });
    }

    handleCanPlay() {
        this.emit('canplay', { 
            beatId: this.currentBeatId,
            duration: this.currentAudio.duration 
        });
    }

    handleError(event) {
        console.error('🚨 Audio error event:', event);
        console.error('🔍 Audio element details:', {
            src: this.currentAudio?.src,
            readyState: this.currentAudio?.readyState,
            networkState: this.currentAudio?.networkState,
            error: this.currentAudio?.error
        });
        
        const errorMessage = this.currentAudio?.error ? 
            `Audio error code ${this.currentAudio.error.code}: ${this.currentAudio.error.message}` : 
            'Failed to load audio';
            
        this.emit('error', { 
            beatId: this.currentBeatId, 
            error: errorMessage 
        });
    }

    // Seek functionality
    seek(percentage) {
        if (this.currentAudio && this.currentAudio.duration) {
            const newTime = (percentage / 100) * this.currentAudio.duration;
            this.currentAudio.currentTime = newTime;
        }
    }

    seekToTime(seconds) {
        if (this.currentAudio && this.currentAudio.duration) {
            this.currentAudio.currentTime = Math.max(0, Math.min(seconds, this.currentAudio.duration));
        }
    }

    // Volume control
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.currentAudio && !this.isMuted) {
            this.currentAudio.volume = this.volume;
        }
        this.emit('volumechange', { volume: this.volume, isMuted: this.isMuted });
    }

    mute() {
        if (!this.isMuted) {
            this.previousVolume = this.volume;
            this.isMuted = true;
            if (this.currentAudio) {
                this.currentAudio.volume = 0;
            }
            this.emit('volumechange', { volume: this.volume, isMuted: this.isMuted });
        }
    }

    unmute() {
        if (this.isMuted) {
            this.isMuted = false;
            this.volume = this.previousVolume;
            if (this.currentAudio) {
                this.currentAudio.volume = this.volume;
            }
            this.emit('volumechange', { volume: this.volume, isMuted: this.isMuted });
        }
    }

    toggleMute() {
        if (this.isMuted) {
            this.unmute();
        } else {
            this.mute();
        }
    }

    // Getters
    getCurrentTime() {
        return this.currentAudio ? this.currentAudio.currentTime : 0;
    }

    getDuration() {
        return this.currentAudio ? this.currentAudio.duration || 0 : 0;
    }

    getProgress() {
        const duration = this.getDuration();
        return duration ? (this.getCurrentTime() / duration) * 100 : 0;
    }

    isCurrentlyPlaying(beatId) {
        return this.currentBeatId === beatId && this.isPlaying;
    }

    getCurrentBeatId() {
        return this.currentBeatId;
    }

    getVolume() {
        return this.volume;
    }

    getMuted() {
        return this.isMuted;
    }

    // Cleanup
    destroy() {
        this.stop();
        this.listeners = {};
    }
}

// Export singleton instance
const audioPlayer = new AudioPlayer();
window.audioPlayer = audioPlayer;