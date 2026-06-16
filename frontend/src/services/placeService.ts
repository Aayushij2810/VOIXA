/**
 * Place Storage Service
 * Syncs with backend API when user is logged in for persistence across sessions/devices
 * Falls back to localStorage when offline or not authenticated
 */

import { Place, CreatePlacePayload } from '../types/place';
import { API_URL } from '../config/api';
import { authService } from './authService';

interface ApiPlace {
  id: number;
  latitude: string;
  longitude: string;
  timestamp: string;
  name?: string;
  photo_url?: string;
  note?: string;
  review?: string;
  is_private?: boolean;
  created_at: string;
  updated_at?: string;
}

function apiPlaceToPlace(api: ApiPlace): Place {
  const photoUrl = api.photo_url;
  return {
    id: String(api.id),
    latitude: parseFloat(api.latitude),
    longitude: parseFloat(api.longitude),
    timestamp: new Date(api.timestamp),
    name: api.name,
    photo: photoUrl,
    photos: photoUrl ? [photoUrl] : [],
    note: api.note,
    review: api.review,
    isPrivate: api.is_private ?? true,
    createdAt: new Date(api.created_at),
    updatedAt: api.updated_at ? new Date(api.updated_at) : new Date(api.created_at),
  };
}

class PlaceService {
  private readonly STORAGE_KEY = 'voixa_places';
  private cache: Place[] | null = null;

  private authHeaders(): Record<string, string> {
    const token = authService.getToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Token ${token}`;
    return headers;
  }

  private getFromLocalStorage(): Place[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (!stored) return [];
    const places = JSON.parse(stored);
    return places.map((place: any) => {
      const photos = place.photos ?? (place.photo ? [place.photo] : []);
      return {
        ...place,
        photo: place.photo ?? photos[0],
        photos,
        timestamp: new Date(place.timestamp),
        createdAt: new Date(place.createdAt ?? place.created_at),
        updatedAt: new Date(place.updatedAt ?? place.updated_at),
      };
    });
  }

  private saveToLocalStorage(places: Place[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(places));
  }

  /**
   * Whether a place ID is from local-only save (never synced to API)
   */
  private isLocalOnlyId(id: string): boolean {
    return typeof id === 'string' && id.startsWith('place_');
  }

  /**
   * Fetch all places from API (when logged in) and update cache.
   * Merges API list with local-only places so taps that saved offline still show.
   */
  async getAllPlaces(): Promise<Place[]> {
    const local = this.getFromLocalStorage();
    const token = authService.getToken();
    if (token) {
      try {
        const response = await fetch(`${API_URL}/places/`, {
          credentials: 'include',
          headers: this.authHeaders(),
        });
        if (response.ok) {
          const data = await response.json();
          const apiPlaces = (Array.isArray(data) ? data : data.results ?? []).map(
            (p: ApiPlace) => apiPlaceToPlace(p)
          );
          const apiIds = new Set(apiPlaces.map((p: Place) => p.id));
          const localOnly = local.filter((p: Place) => this.isLocalOnlyId(p.id) && !apiIds.has(p.id));
          const merged = [...apiPlaces, ...localOnly].sort(
            (a: Place, b: Place) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
          );
          this.cache = merged;
          this.saveToLocalStorage(merged);
          return merged;
        }
      } catch (error) {
        console.warn('Failed to fetch places from API, using local:', error);
      }
    }
    this.cache = local;
    return local;
  }

  /**
   * Get cached places (sync) - use after getAllPlaces() has been called
   */
  getCachedPlaces(): Place[] {
    if (this.cache) return this.cache;
    return this.getFromLocalStorage();
  }

  /**
   * Save a new place (API when logged in, else localStorage)
   */
  async savePlace(payload: CreatePlacePayload): Promise<Place> {
    const token = authService.getToken();
    if (token) {
      try {
        const response = await fetch(`${API_URL}/places/`, {
          method: 'POST',
          credentials: 'include',
          headers: this.authHeaders(),
          body: JSON.stringify({
            latitude: payload.latitude,
            longitude: payload.longitude,
            name: payload.name ?? '',
            note: payload.note ?? '',
            review: payload.review ?? '',
            is_private: payload.isPrivate ?? true,
          }),
        });
        if (response.ok) {
          const data = await response.json();
          const place = apiPlaceToPlace(data);
          const places = [...this.getCachedPlaces(), place];
          this.cache = places;
          this.saveToLocalStorage(places);
          return place;
        }
      } catch (error) {
        console.warn('Failed to save place to API, saving locally:', error);
      }
    }
    const photos = payload.photos ?? (payload.photo ? [payload.photo] : []);
    const place: Place = {
      id: `place_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      latitude: payload.latitude,
      longitude: payload.longitude,
      timestamp: new Date(),
      name: payload.name,
      photo: photos[0],
      photos,
      reviewAsAnonymous: payload.reviewAsAnonymous,
      note: payload.note,
      review: payload.review,
      isPrivate: payload.isPrivate ?? true,
      photoIsPrivate: payload.photoIsPrivate ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const places = [...this.getCachedPlaces(), place];
    this.cache = places;
    this.saveToLocalStorage(places);
    return place;
  }

  /**
   * Get a place by ID
   */
  getPlaceById(id: string): Place | null {
    const places = this.getCachedPlaces();
    return places.find((p) => p.id === id) || null;
  }

  /**
   * Update a place
   */
  async updatePlace(id: string, updates: Partial<Place>): Promise<Place | null> {
    const token = authService.getToken();
    if (token) {
      try {
        const response = await fetch(`${API_URL}/places/${id}/`, {
          method: 'PATCH',
          credentials: 'include',
          headers: this.authHeaders(),
          body: JSON.stringify({
            name: updates.name,
            note: updates.note,
            review: updates.review,
            is_private: updates.isPrivate,
          }),
        });
        if (response.ok) {
          const data = await response.json();
          const apiPlace = apiPlaceToPlace(data);
          // Merge local-only fields (photos, photoIsPrivate, reviewAsAnonymous) that backend may not store
          const place: Place = {
            ...apiPlace,
            photo: updates.photos?.[0] ?? updates.photo ?? apiPlace.photo,
            photos: updates.photos ?? apiPlace.photos,
            photoIsPrivate: updates.photoIsPrivate ?? apiPlace.photoIsPrivate,
            reviewAsAnonymous: updates.reviewAsAnonymous ?? apiPlace.reviewAsAnonymous,
          };
          const places = this.getCachedPlaces().map((p) =>
            p.id === id ? place : p
          );
          this.cache = places;
          this.saveToLocalStorage(places);
          return place;
        }
      } catch (error) {
        console.warn('Failed to update place via API:', error);
      }
    }
    const places = this.getCachedPlaces();
    const index = places.findIndex((p) => p.id === id);
    if (index === -1) return null;
    places[index] = {
      ...places[index],
      ...updates,
      updatedAt: new Date(),
    };
    this.cache = places;
    this.saveToLocalStorage(places);
    return places[index];
  }

  /**
   * Delete a place
   */
  async deletePlace(id: string): Promise<boolean> {
    const token = authService.getToken();
    if (token) {
      try {
        const response = await fetch(`${API_URL}/places/${id}/`, {
          method: 'DELETE',
          credentials: 'include',
          headers: this.authHeaders(),
        });
        if (response.ok) {
          const places = this.getCachedPlaces().filter((p) => p.id !== id);
          this.cache = places;
          this.saveToLocalStorage(places);
          return true;
        }
      } catch (error) {
        console.warn('Failed to delete place via API:', error);
      }
    }
    const places = this.getCachedPlaces().filter((p) => p.id !== id);
    if (places.length === this.getCachedPlaces().length) return false;
    this.cache = places;
    this.saveToLocalStorage(places);
    return true;
  }

  /**
   * Get places count
   */
  getPlacesCount(): number {
    return this.getCachedPlaces().length;
  }

  /**
   * Invalidate cache (e.g. after login/logout)
   */
  invalidateCache(): void {
    this.cache = null;
  }
}

export const placeService = new PlaceService();
