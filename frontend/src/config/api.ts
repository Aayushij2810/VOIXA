/**
 * API Configuration
 * 
 * Android: Uses IP address (10.14.140.77:8000)
 * Other platforms: Uses localhost:8000
 * 
 * To override, create a .env file in frontend/ with:
 *   REACT_APP_API_URL=http://your-ip:8000
 */

import { Capacitor } from '@capacitor/core';

const getBaseURL = () => {
  try {
    // Check if we have an environment variable (highest priority)
    const envURL = process.env.REACT_APP_API_URL;
    if (envURL) {
      return envURL;
    }

    // Use Capacitor to detect platform (safely)
    let platform = 'web';
    try {
      platform = Capacitor.getPlatform();
    } catch (error) {
      console.warn('Could not detect platform, defaulting to web');
    }
    
    if (platform === 'android') {
      // For Android emulator: 10.0.2.2 maps to host machine's localhost
      // For physical device: use your computer's local network IP (e.g., 10.14.140.77)
      // Check if running on emulator or physical device
      // Default to emulator IP, can be overridden with REACT_APP_API_URL
      return 'http://10.0.2.2:8000';
    }

    // For web and iOS, use localhost
    return 'http://localhost:8000';
  } catch (error) {
    console.error('Error getting API base URL:', error);
    // Fallback to localhost
    return 'http://localhost:8000';
  }
};

export const API_BASE_URL = getBaseURL();
export const API_URL = `${API_BASE_URL}/api`;

// Log for debugging (only in development)
if (process.env.NODE_ENV === 'development') {
  try {
    console.log('API Configuration:');
    console.log('  Platform:', Capacitor.getPlatform());
    console.log('  API Base URL:', API_BASE_URL);
    console.log('  Full API URL:', API_URL);
  } catch (error) {
    // Silently fail if logging causes issues
  }
}
