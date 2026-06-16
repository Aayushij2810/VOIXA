/**
 * Authentication Service
 * Connected to Django backend API
 */

import { API_URL } from '../config/api';

export interface User {
  id?: number;
  username: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  message?: string;
  errors?: any;
}

class AuthService {
  private currentUser: User | null = null;
  private authToken: string | null = null;
  private isAuthenticated: boolean = false;

  /**
   * Get stored auth token
   */
  private getStoredToken(): string | null {
    try {
      return localStorage.getItem('voixa_token');
    } catch (error) {
      console.error('Error reading stored token:', error);
      return null;
    }
  }

  /**
   * Get stored user
   */
  private getStoredUser(): User | null {
    try {
      const stored = localStorage.getItem('voixa_user');
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error reading stored user:', error);
      return null;
    }
  }

  /**
   * Store auth data
   */
  private storeAuth(user: User, token: string): void {
    try {
      this.currentUser = user;
      this.authToken = token;
      this.isAuthenticated = true;
      localStorage.setItem('voixa_user', JSON.stringify(user));
      localStorage.setItem('voixa_token', token);
      localStorage.setItem('voixa_auth', 'true');
    } catch (error) {
      console.error('Error storing auth data:', error);
      // Still set in-memory even if localStorage fails
      this.currentUser = user;
      this.authToken = token;
      this.isAuthenticated = true;
    }
  }

  /**
   * Clear auth data
   */
  private clearAuth(): void {
    try {
      this.currentUser = null;
      this.authToken = null;
      this.isAuthenticated = false;
      localStorage.removeItem('voixa_user');
      localStorage.removeItem('voixa_token');
      localStorage.removeItem('voixa_auth');
    } catch (error) {
      console.error('Error clearing auth data:', error);
      // Still clear in-memory
      this.currentUser = null;
      this.authToken = null;
      this.isAuthenticated = false;
    }
  }

  /**
   * Login with username and password
   */
  async login(username: string, password: string): Promise<AuthResponse> {
    const controller = new AbortController();
    let timeoutId: ReturnType<typeof setTimeout> | null = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(`${API_URL}/auth/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
        }),
        signal: controller.signal,
      });
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = null;

      // Handle network errors (no response received)
      if (!response || response.status === 0) {
        return {
          success: false,
          message: 'Failed to connect to server. Please ensure the backend is running on http://localhost:8000',
        };
      }

      // Parse JSON response
      let data;
      try {
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error('Failed to parse response:', parseError);
        return {
          success: false,
          message: 'Invalid response from server. Please check backend logs.',
        };
      }

      if (response.ok && data.success) {
        this.storeAuth(data.user, data.token);
        return {
          success: true,
          user: data.user,
          token: data.token,
          message: data.message || 'Login successful',
        };
      }

      return {
        success: false,
        message: data.message || data.errors?.non_field_errors?.[0] || 'Login failed',
        errors: data.errors,
      };
    } catch (error: any) {
      if (timeoutId) clearTimeout(timeoutId);
      console.error('Login error:', error);
      console.error('API URL:', `${API_URL}/auth/login/`);

      if (error.name === 'AbortError') {
        return {
          success: false,
          message: 'Connection timed out. Check that:\n1. Backend is running\n2. API URL is correct for your device\n3. Device and computer are on same network',
        };
      }

      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        return {
          success: false,
          message: `Cannot reach server. Ensure backend runs and API URL is correct for your device (emulator: 10.0.2.2:8000, physical: your PC's IP:8000)`,
        };
      }

      return {
        success: false,
        message: error.message || 'Network error. Ensure the backend is running and reachable.',
      };
    }
  }

  /**
   * Register a new user
   */
  async register(
    username: string,
    password: string,
    passwordConfirm: string,
    email: string,
    firstName?: string,
    lastName?: string
  ): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_URL}/auth/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          email: email.trim(),
          password,
          password_confirm: passwordConfirm,
          first_name: firstName || '',
          last_name: lastName || '',
        }),
      });

      // Handle network errors (no response received)
      if (!response || response.status === 0) {
        return {
          success: false,
          message: 'Failed to connect to server. Please ensure the backend is running on http://localhost:8000',
        };
      }

      // Parse JSON response
      let data;
      try {
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error('Failed to parse response:', parseError);
        return {
          success: false,
          message: 'Invalid response from server. Please check backend logs.',
        };
      }

      if (response.ok && data.success) {
        this.storeAuth(data.user, data.token);
        return {
          success: true,
          user: data.user,
          token: data.token,
          message: data.message || 'Registration successful',
        };
      }

      // Format error messages
      let errorMessage = data.message || 'Registration failed';
      if (data.errors) {
        const errorKeys = Object.keys(data.errors);
        if (errorKeys.length > 0) {
          const firstError = data.errors[errorKeys[0]];
          errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
        }
      }

      return {
        success: false,
        message: errorMessage,
        errors: data.errors,
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      console.error('API URL:', `${API_URL}/auth/register/`);
      
      // Handle different types of errors
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        return {
          success: false,
          message: `Failed to connect to server. Please check:\n1. Backend is running (http://localhost:8000)\n2. Network connection\n3. API URL: ${API_URL}/auth/register/`,
        };
      }
      
      return {
        success: false,
        message: error.message || 'Network error. Please check your connection and ensure the backend server is running.',
      };
    }
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    const token = this.getStoredToken();
    
    if (token) {
      try {
        // Call logout API to invalidate token
        await fetch(`${API_URL}/auth/logout/`, {
          method: 'POST',
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json',
          },
        });
      } catch (error) {
        console.error('Logout API error:', error);
        // Continue with local logout even if API call fails
      }
    }

    this.clearAuth();
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    if (this.currentUser) {
      return this.currentUser;
    }

    // Try to restore from localStorage
    const storedUser = this.getStoredUser();
    const storedToken = this.getStoredToken();
    
    if (storedUser && storedToken) {
      this.currentUser = storedUser;
      this.authToken = storedToken;
      this.isAuthenticated = true;
      return this.currentUser;
    }

    return null;
  }

  /**
   * Get auth token
   */
  getToken(): string | null {
    if (this.authToken) {
      return this.authToken;
    }

    const storedToken = this.getStoredToken();
    if (storedToken) {
      this.authToken = storedToken;
      return storedToken;
    }

    return null;
  }

  /**
   * Check if user is authenticated
   * Optimized to avoid blocking operations
   */
  isLoggedIn(): boolean {
    // Return cached value if available
    if (this.isAuthenticated && this.authToken && this.currentUser) {
      return true;
    }

    try {
      // Quick check - only read from localStorage if not already authenticated
      // Use try-catch to handle any localStorage errors gracefully
      const storedAuth = localStorage.getItem('voixa_auth');
      
      // Early return if no stored auth
      if (storedAuth !== 'true') {
        return false;
      }
      
      // Only check token and user if auth flag is true
      const storedToken = this.getStoredToken();
      const storedUser = this.getStoredUser();
      
      if (storedToken && storedUser) {
        // Cache the values to avoid repeated localStorage access
        this.isAuthenticated = true;
        this.authToken = storedToken;
        this.currentUser = storedUser;
        return true;
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      // Return false on error to prevent blocking
      return false;
    }

    return false;
  }
}

// Export singleton instance
export const authService = new AuthService();

