/**
 * Store.js - localStorage management for MR.Beats
 * Handles users, favorites, and current user state
 */

class Store {
    constructor() {
        this.prefix = 'beatlib:';
        this.keys = {
            users: 'users',
            currentUser: 'currentUser',
            favorites: 'favs'
        };
    }

    // Generic localStorage helpers
    get(key) {
        try {
            const item = localStorage.getItem(this.prefix + key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    }

    set(key, value) {
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error writing to localStorage:', error);
            return false;
        }
    }

    remove(key) {
        try {
            localStorage.removeItem(this.prefix + key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    }

    // User management
    getUsers() {
        return this.get(this.keys.users) || {};
    }

    saveUser(user) {
        const users = this.getUsers();
        users[user.id] = user;
        return this.set(this.keys.users, users);
    }

    getUserByEmail(email) {
        const users = this.getUsers();
        return Object.values(users).find(user => user.email === email);
    }

    // Current user session
    getCurrentUser() {
        return this.get(this.keys.currentUser);
    }

    setCurrentUser(user) {
        return this.set(this.keys.currentUser, user);
    }

    logout() {
        return this.remove(this.keys.currentUser);
    }

    // Favorites management
    getFavorites(userId) {
        if (!userId) return [];
        return this.get(`${this.keys.favorites}:${userId}`) || [];
    }

    addFavorite(userId, beatId) {
        if (!userId || !beatId) return false;
        const favorites = this.getFavorites(userId);
        if (!favorites.includes(beatId)) {
            favorites.push(beatId);
            return this.set(`${this.keys.favorites}:${userId}`, favorites);
        }
        return true;
    }

    removeFavorite(userId, beatId) {
        if (!userId || !beatId) return false;
        const favorites = this.getFavorites(userId);
        const filtered = favorites.filter(id => id !== beatId);
        return this.set(`${this.keys.favorites}:${userId}`, filtered);
    }

    isFavorite(userId, beatId) {
        if (!userId || !beatId) return false;
        const favorites = this.getFavorites(userId);
        return favorites.includes(beatId);
    }

    toggleFavorite(userId, beatId) {
        if (this.isFavorite(userId, beatId)) {
            return this.removeFavorite(userId, beatId);
        } else {
            return this.addFavorite(userId, beatId);
        }
    }

    // Utility methods
    clear() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}

// Export singleton instance
const store = new Store();
window.store = store;