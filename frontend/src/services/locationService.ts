import { Geolocation } from '@capacitor/geolocation';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: Date;
}

/** Fallback coords when location unavailable (e.g. emulator without mock) */
const FALLBACK_COORDS = { latitude: 53.3498, longitude: -6.2603 }; // Dublin

/**
 * Get current location using Capacitor Geolocation
 * Returns location data with timestamp.
 * On permission denied or timeout (e.g. emulator), returns fallback so save still works.
 */
export const getCurrentLocation = async (): Promise<LocationData> => {
  try {
    const permissionStatus = await Geolocation.requestPermissions();

    if (permissionStatus.location !== 'granted') {
      console.warn('Location permission denied, using fallback');
      return {
        ...FALLBACK_COORDS,
        accuracy: undefined,
        timestamp: new Date(),
      };
    }

    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: 60000,
    });

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      timestamp: new Date(),
    };
  } catch (error) {
    console.warn('Location unavailable, using fallback:', error);
    return {
      ...FALLBACK_COORDS,
      accuracy: undefined,
      timestamp: new Date(),
    };
  }
};

/**
 * Check if location permissions are granted
 */
export const checkLocationPermissions = async (): Promise<boolean> => {
  try {
    const permissionStatus = await Geolocation.checkPermissions();
    return permissionStatus.location === 'granted';
  } catch (error) {
    console.error('Error checking location permissions:', error);
    return false;
  }
};


