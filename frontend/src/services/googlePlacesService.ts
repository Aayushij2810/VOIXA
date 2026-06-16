/**
 * Fetch places from Google Maps Places API (Nearby Search) for the visible map area.
 * Used to show restaurants, bars, tourist spots, cafes, and fun spots across Ireland.
 */

import { Venue } from './placesService';

export type GooglePlaceType =
  | 'restaurant'
  | 'bar'
  | 'tourist_attraction'
  | 'cafe'
  | 'night_club'
  | 'bowling_alley'
  | 'amusement_center'
  | 'movie_theater'
  | 'park'
  | 'museum';

const PLACE_TYPES: GooglePlaceType[] = [
  'restaurant',
  'bar',
  'tourist_attraction',
  'cafe',
  'night_club',
  'bowling_alley',
  'amusement_center',
  'movie_theater',
  'park',
  'museum',
];

/** Fewer types for initial Ireland-wide load (to limit API calls) */
const IRELAND_LOAD_TYPES: GooglePlaceType[] = [
  'restaurant',
  'bar',
  'tourist_attraction',
  'cafe',
  'night_club',
  'bowling_alley',
  'amusement_center',
];

/** Map Google place type to our Venue type */
function toVenueType(types: string[] | undefined): Venue['type'] {
  if (!types || !Array.isArray(types)) return 'restaurant';
  const t = types.map((x) => x.toLowerCase());
  if (t.includes('restaurant') || t.includes('meal_takeaway') || t.includes('meal_delivery')) return 'restaurant';
  if (t.includes('bar')) return 'bar';
  if (t.includes('night_club')) return 'nightclub';
  if (t.includes('tourist_attraction') || t.includes('museum') || t.includes('park')) return 'tourist';
  if (t.includes('bowling_alley') || t.includes('amusement_center') || t.includes('movie_theater')) return 'fun';
  if (t.includes('cafe')) return 'restaurant';
  return 'restaurant';
}

/** Convert a Google Place result to our Venue */
function placeResultToVenue(result: google.maps.places.PlaceResult): Venue {
  const lat = result.geometry?.location?.lat();
  const lng = result.geometry?.location?.lng();
  const types = result.types;
  return {
    id: result.place_id || String(Math.random()),
    name: result.name || 'Unnamed',
    address: result.vicinity || result.formatted_address || '',
    latitude: lat ?? 0,
    longitude: lng ?? 0,
    type: toVenueType(types),
    rating: result.rating,
    priceLevel: result.price_level,
    photoUrl: result.photos?.[0] ? undefined : undefined, // photo URL requires separate getDetails
  };
}

/** Run Nearby Search for one type and return Venues */
function nearbySearch(
  service: google.maps.places.PlacesService,
  location: { lat: number; lng: number },
  radiusMeters: number,
  type: string
): Promise<Venue[]> {
  return new Promise((resolve) => {
    service.nearbySearch(
      {
        location: { lat: location.lat, lng: location.lng } as google.maps.LatLngLiteral,
        radius: Math.min(radiusMeters, 50000), // API max 50km
        type,
      },
      (results, status) => {
        if (status !== google.maps.places.PlacesServiceStatus.OK || !results) {
          resolve([]);
          return;
        }
        resolve(results.map(placeResultToVenue));
      }
    );
  });
}

/** Ireland city/region centers for "all of Ireland" coverage (radius 50km each) */
export const IRELAND_SEARCH_CENTERS: { lat: number; lng: number; name: string }[] = [
  { lat: 53.3498, lng: -6.2603, name: 'Dublin' },
  { lat: 51.8985, lng: -8.4736, name: 'Cork' },
  { lat: 53.2707, lng: -9.0498, name: 'Galway' },
  { lat: 52.6639, lng: -8.6267, name: 'Limerick' },
  { lat: 52.2593, lng: -7.1101, name: 'Waterford' },
  { lat: 52.6541, lng: -7.2522, name: 'Kilkenny' },
  { lat: 54.2766, lng: -8.4761, name: 'Sligo' },
  { lat: 54.5973, lng: -5.9301, name: 'Belfast' },
  { lat: 52.2689, lng: -9.6962, name: 'Killarney' },
];
const IRELAND_CENTERS_FOR_LOAD = IRELAND_SEARCH_CENTERS.slice(0, 6); // 6 cities to limit requests

const RADIUS_IRELAND_KM = 50000; // 50km per city to cover region
const RADIUS_VIEWPORT_KM = 15000; // 15km when zoomed in

/** Fetch places from Google for multiple centers (e.g. all of Ireland). Dedupes by place id. */
export async function fetchPlacesForIreland(map: google.maps.Map): Promise<Venue[]> {
  const service = new google.maps.places.PlacesService(map);
  const seen = new Set<string>();
  const all: Venue[] = [];
  const radiusM = RADIUS_IRELAND_KM * 1000;

  for (const center of IRELAND_CENTERS_FOR_LOAD) {
    for (const type of IRELAND_LOAD_TYPES) {
      try {
        const venues = await nearbySearch(service, { lat: center.lat, lng: center.lng }, radiusM, type);
        for (const v of venues) {
          if (!seen.has(v.id)) {
            seen.add(v.id);
            all.push(v);
          }
        }
      } catch {
        // ignore single request failure
      }
    }
  }

  return all;
}

/** Fetch places for current map viewport (single center + radius). Use when user has zoomed in. */
export async function fetchPlacesForViewport(
  map: google.maps.Map,
  center: { lat: number; lng: number },
  radiusKm: number = RADIUS_VIEWPORT_KM
): Promise<Venue[]> {
  const service = new google.maps.places.PlacesService(map);
  const seen = new Set<string>();
  const all: Venue[] = [];
  const radiusM = Math.min(radiusKm * 1000, 50000);

  for (const type of PLACE_TYPES) {
    try {
      const venues = await nearbySearch(service, center, radiusM, type);
      for (const v of venues) {
        if (!seen.has(v.id)) {
          seen.add(v.id);
          all.push(v);
        }
      }
    } catch {
      // ignore
    }
  }

  return all;
}
