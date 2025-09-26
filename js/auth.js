/**
 * Auth.js - Authentication system for MR.Beats
 * Handles login, registration, and user session management
 */

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.listeners = {
            login: [],
            logout: [],
            register: []
        };

        // Initialize current user from localStorage
        this.init();
    }

    init() {
        const user = store.getCurrentUser();
        if (user) {
            this.currentUser = user;
            this.emit('login', user);
        }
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

    // Validation helpers
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePassword(password) {
        return password && password.length >= 6;
    }

    validateName(name) {
        return name && name.trim().length >= 2;
    }

    // Registration
    async register(userData) {
        const { name, email, password } = userData;

        // Validation
        const errors = {};
        
        if (!this.validateName(name)) {
            errors.name = 'Namnet måste vara minst 2 tecken långt';
        }

        if (!this.validateEmail(email)) {
            errors.email = 'Ange en giltig e-postadress';
        }

        if (!this.validatePassword(password)) {
            errors.password = 'Lösenordet måste vara minst 6 tecken långt';
        }

        // Check if user already exists
        const existingUser = store.getUserByEmail(email);
        if (existingUser) {
            errors.email = 'En användare med denna e-postadress finns redan';
        }

        if (Object.keys(errors).length > 0) {
            throw { type: 'validation', errors };
        }

        // Create new user
        const newUser = {
            id: store.generateId(),
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: password, // In real app, this would be hashed
            createdAt: new Date().toISOString(),
            avatar: this.generateAvatar(name)
        };

        // Save user
        const saved = store.saveUser(newUser);
        if (!saved) {
            throw { type: 'storage', message: 'Kunde inte spara användaren' };
        }

        // Auto-login after registration
        const loginResult = await this.login({ email, password });
        
        this.emit('register', newUser);
        return loginResult;
    }

    // Login
    async login(credentials) {
        const { email, password } = credentials;

        // Validation
        if (!email || !password) {
            throw { 
                type: 'validation', 
                errors: { 
                    general: 'E-post och lösenord krävs' 
                } 
            };
        }

        // Find user
        const user = store.getUserByEmail(email.toLowerCase().trim());
        if (!user) {
            throw { 
                type: 'authentication', 
                errors: { 
                    general: 'Felaktig e-post eller lösenord' 
                } 
            };
        }

        // Check password (in real app, compare hashed passwords)
        if (user.password !== password) {
            throw { 
                type: 'authentication', 
                errors: { 
                    general: 'Felaktig e-post eller lösenord' 
                } 
            };
        }

        // Set current user
        this.currentUser = user;
        const saved = store.setCurrentUser(user);
        
        if (!saved) {
            throw { type: 'storage', message: 'Kunde inte spara sessionen' };
        }

        this.emit('login', user);
        return user;
    }

    // Logout
    logout() {
        if (this.currentUser) {
            const user = this.currentUser;
            this.currentUser = null;
            store.logout();
            this.emit('logout', user);
        }
    }

    // User info
    getCurrentUser() {
        return this.currentUser;
    }

    isLoggedIn() {
        return !!this.currentUser;
    }

    getUserId() {
        return this.currentUser ? this.currentUser.id : null;
    }

    getUserName() {
        return this.currentUser ? this.currentUser.name : null;
    }

    getUserEmail() {
        return this.currentUser ? this.currentUser.email : null;
    }

    getUserAvatar() {
        return this.currentUser ? this.currentUser.avatar : null;
    }

    // Avatar generation (simple initials-based)
    generateAvatar(name) {
        const initials = name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase())
            .join('')
            .substring(0, 2);
        
        const colors = [
            '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
            '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
        ];
        
        const colorIndex = name.length % colors.length;
        const backgroundColor = colors[colorIndex];
        
        return {
            initials,
            backgroundColor,
            textColor: '#FFFFFF'
        };
    }

    // Password change (for future use)
    async changePassword(currentPassword, newPassword) {
        if (!this.currentUser) {
            throw { type: 'authentication', message: 'Inte inloggad' };
        }

        if (this.currentUser.password !== currentPassword) {
            throw { 
                type: 'validation', 
                errors: { 
                    currentPassword: 'Felaktigt nuvarande lösenord' 
                } 
            };
        }

        if (!this.validatePassword(newPassword)) {
            throw { 
                type: 'validation', 
                errors: { 
                    newPassword: 'Lösenordet måste vara minst 6 tecken långt' 
                } 
            };
        }

        // Update password
        this.currentUser.password = newPassword;
        const saved = store.saveUser(this.currentUser);
        
        if (!saved) {
            throw { type: 'storage', message: 'Kunde inte uppdatera lösenordet' };
        }

        return true;
    }

    // Account deletion (for future use)
    async deleteAccount() {
        if (!this.currentUser) {
            throw { type: 'authentication', message: 'Inte inloggad' };
        }

        const userId = this.currentUser.id;
        
        // Remove user data
        const users = store.getUsers();
        delete users[userId];
        store.set('users', users);
        
        // Remove favorites
        store.remove(`favs:${userId}`);
        
        // Logout
        this.logout();
        
        return true;
    }
}

// Export singleton instance
const authManager = new AuthManager();
window.authManager = authManager;