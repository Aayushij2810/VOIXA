import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';
import { getCurrentLocation } from '../services/locationService';
import { placeService } from '../services/placeService';
import { Place } from '../types/place';
import { placesService, Venue } from '../services/placesService';
import { fetchPlacesForIreland } from '../services/googlePlacesService';
import PlaceDetailSheet from '../components/PlaceDetailSheet';
import SharedPlaceDetailSheet, { SharedPlaceData } from '../components/SharedPlaceDetailSheet';
import BottomNav from '../components/BottomNav';

function venueToSharedPlaceData(venue: Venue): SharedPlaceData {
  return {
    id: venue.id,
    name: venue.name,
    address: venue.address,
    latitude: venue.latitude,
    longitude: venue.longitude,
    photo: venue.photoUrl,
    venueType: venue.type === 'nightclub' ? 'club' : venue.type,
    cuisine: venue.cuisine,
    needsTickets: venue.needsTickets,
    rating: venue.rating,
    priceLevel: venue.priceLevel,
  };
}

// Google Maps API key
const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '';

// Google Maps libraries - must be a constant to avoid reload warnings
const GOOGLE_MAPS_LIBRARIES: ('places' | 'drawing' | 'geometry' | 'visualization')[] = ['places'];

// Ireland center (whole island default view)
const IRELAND_CENTER = {
  lat: 53.4,
  lng: -7.7,
};
const IRELAND_ZOOM = 7;
// Dublin for fallback / location
const DUBLIN_CENTER = {
  lat: 53.3498,
  lng: -6.2603,
};

// Map container style
const mapContainerStyle = {
  width: '100%',
  height: 'calc(100vh - 120px)',
};

// Light theme map styles - white and orange combination
const lightMapStyles = [
  {
    featureType: 'poi',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }], // Hide default POI labels
  },
  {
    featureType: 'poi.business',
    stylers: [{ visibility: 'off' }], // Hide business POIs
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#E3F2FD' }], // Light blue water
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#FFFFFF' }], // White roads
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#E0E0E0' }], // Light gray borders
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#666666' }], // Dark gray text
  },
];

// Map options with light theme
const defaultMapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
  styles: lightMapStyles,
};

const MapView = () => {
  const [savedPlaces, setSavedPlaces] = useState<Place[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
  const [mapCenter, setMapCenter] = useState(IRELAND_CENTER);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'saved' | 'restaurant' | 'tourist' | 'bar' | 'club' | 'fun'>('all');
  const [cuisineFilter, setCuisineFilter] = useState<string>('All');
  const [showInfoWindow, setShowInfoWindow] = useState<string | null>(null);
  const [venuesLoading, setVenuesLoading] = useState(false);
  const [venuesFromGoogle, setVenuesFromGoogle] = useState<Venue[] | null>(null);
  const [selectedVenueSheet, setSelectedVenueSheet] = useState<SharedPlaceData | null>(null);

  // Load Google Maps API
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  // Debug: Log API key status
  useEffect(() => {
    if (GOOGLE_MAPS_API_KEY) {
      console.log('Google Maps API Key:', GOOGLE_MAPS_API_KEY.substring(0, 10) + '...');
      console.log('API Key valid format:', GOOGLE_MAPS_API_KEY.startsWith('AIza'));
    }
    if (loadError) {
      console.error('Google Maps load error:', loadError);
    }
  }, [GOOGLE_MAPS_API_KEY, loadError]);

  const loadSavedPlaces = useCallback(async () => {
    const places = await placeService.getAllPlaces();
    setSavedPlaces(places);
  }, []);

  const loadVenues = useCallback(async () => {
    if (filterType === 'saved') {
      setVenues([]);
      return;
    }
    const type = filterType === 'all' ? undefined : filterType;
    const isAllCuisines = !cuisineFilter || cuisineFilter.toLowerCase() === 'all';
    const applyCuisineFilter = (list: Venue[]) => {
      if (filterType !== 'restaurant' || isAllCuisines) return list;
      const q = cuisineFilter.toLowerCase();
      return list.filter((v) => (v.cuisine || '').toLowerCase().includes(q));
    };
    if (venuesFromGoogle && venuesFromGoogle.length > 0) {
      let filtered = type
        ? venuesFromGoogle.filter((v) =>
            type === 'club' ? v.type === 'nightclub' : v.type === type
          )
        : venuesFromGoogle;
      filtered = applyCuisineFilter(filtered);
      if (filterType === 'restaurant' && filtered.length === 0) {
        filtered = placesService.getRestaurantsByCuisine(isAllCuisines ? undefined : cuisineFilter);
      }
      setVenues(filtered);
      return;
    }
    try {
      let fetchedVenues: Venue[];
      if (type === 'restaurant') {
        fetchedVenues = placesService.getRestaurantsByCuisine(cuisineFilter);
      } else {
        fetchedVenues = await placesService.getVenues(type);
      }
      setVenues(fetchedVenues);
    } catch (error) {
      console.error('Error loading venues:', error);
    }
  }, [filterType, cuisineFilter, venuesFromGoogle]);

  const loadVenuesFromGoogle = useCallback(async (mapInstance: google.maps.Map) => {
    setVenuesLoading(true);
    try {
      const filterByType = (list: Venue[], t: string | undefined) =>
        t ? list.filter((v) => (t === 'club' ? v.type === 'nightclub' : v.type === t)) : list;
      const isAllCuisines = !cuisineFilter || cuisineFilter.toLowerCase() === 'all';
      const applyCuisine = (list: Venue[]) => {
        if (filterType !== 'restaurant' || isAllCuisines) return list;
        const q = cuisineFilter.toLowerCase();
        return list.filter((v) => (v.cuisine || '').toLowerCase().includes(q));
      };
      if (!GOOGLE_MAPS_API_KEY) {
        const fallback = await placesService.getVenues();
        setVenuesFromGoogle(fallback);
        let filtered = filterByType(fallback, filterType === 'all' ? undefined : filterType);
        setVenues(applyCuisine(filtered));
        return;
      }
      const results = await fetchPlacesForIreland(mapInstance);
      if (!results || results.length === 0) {
        const fallback = await placesService.getVenues();
        setVenuesFromGoogle(fallback);
        let filtered = filterByType(fallback, filterType === 'all' ? undefined : filterType);
        setVenues(applyCuisine(filtered));
      } else {
        setVenuesFromGoogle(results);
        let filtered = filterByType(results, filterType === 'all' ? undefined : filterType);
        setVenues(applyCuisine(filtered));
      }
    } catch (error) {
      console.error('Error loading places from Google:', error);
      const fallback = await placesService.getVenues();
      setVenuesFromGoogle(fallback);
      const t = filterType === 'all' ? undefined : filterType;
      let filtered = t ? fallback.filter((v) => (t === 'club' ? v.type === 'nightclub' : v.type === t)) : fallback;
      if (filterType === 'restaurant' && cuisineFilter && cuisineFilter.toLowerCase() !== 'all') {
        const q = cuisineFilter.toLowerCase();
        filtered = filtered.filter((v) => (v.cuisine || '').toLowerCase().includes(q));
      }
      if (filterType === 'restaurant' && filtered.length === 0) {
        filtered = placesService.getRestaurantsByCuisine(cuisineFilter?.toLowerCase() === 'all' ? undefined : cuisineFilter);
      }
      setVenues(filtered);
    } finally {
      setVenuesLoading(false);
    }
  }, [filterType, cuisineFilter]);

  const getCurrentUserLocation = useCallback(async () => {
    try {
      const location = await getCurrentLocation();
      const center = { lat: location.latitude, lng: location.longitude };
      setMapCenter(center);
      
      if (map) {
        map.setCenter(center);
        map.setZoom(14);
      }
    } catch (error: any) {
      console.error('Error getting location:', error);
      // If permission denied, show a helpful message but don't block the app
      if (error?.message?.includes('permission')) {
        console.warn('Location permission denied. Using default center (Dublin).');
      }
      // Default to Dublin center
      setMapCenter(DUBLIN_CENTER);
    }
  }, [map]);

  useEffect(() => {
    loadSavedPlaces();
    loadVenues();
  }, [loadSavedPlaces, loadVenues]);

  useEffect(() => {
    loadVenues();
  }, [venuesFromGoogle, filterType, cuisineFilter, loadVenues]);

  // Search: filter current venues by name/address when user types
  useEffect(() => {
    if (!searchQuery.trim()) {
      loadVenues();
      return;
    }
    const source = venuesFromGoogle || [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = source.filter(
      (v) => v.name.toLowerCase().includes(q) || v.address.toLowerCase().includes(q)
    );
    if (source.length > 0) {
      const type = filterType === 'all' ? undefined : filterType;
      let result = type
        ? filtered.filter((v) =>
            type === 'club' ? v.type === 'nightclub' : v.type === type
          )
        : filtered;
      if (filterType === 'restaurant' && cuisineFilter && cuisineFilter.toLowerCase() !== 'all') {
        const q = cuisineFilter.toLowerCase();
        result = result.filter((v) => (v.cuisine || '').toLowerCase().includes(q));
      }
      setVenues(result);
    } else {
      placesService.searchVenues(searchQuery).then(setVenues);
    }
  }, [searchQuery, filterType, cuisineFilter, venuesFromGoogle, loadVenues]);

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
    mapInstance.setCenter(IRELAND_CENTER);
    mapInstance.setZoom(IRELAND_ZOOM);
    loadVenuesFromGoogle(mapInstance);
  }, [loadVenuesFromGoogle]);

  const handleMarkerClick = (place: Place) => {
    setSelectedPlace(place);
    setSelectedVenue(null);
    setIsDetailSheetOpen(true);
  };

  const handleVenueClick = (venue: Venue) => {
    setSelectedVenue(venue);
    setSelectedPlace(null);
    setShowInfoWindow(null);
    setSelectedVenueSheet(venueToSharedPlaceData(venue));
  };

  // Custom marker for saved places (orange circle)
  const createSavedPlaceMarker = () => {
    return {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 8,
      fillColor: '#FF6B35',
      fillOpacity: 0.9,
      strokeColor: '#FFFFFF',
      strokeWeight: 2,
    };
  };

  // Custom marker for venues (black circle - reliable on Android WebView)
  const createVenueMarker = (_venue: Venue) => ({
    path: google.maps.SymbolPath.CIRCLE,
    scale: 10,
    fillColor: '#000000',
    fillOpacity: 0.95,
    strokeColor: '#FFFFFF',
    strokeWeight: 2,
  });

  // Loading state
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-off-white flex flex-col items-center justify-center pb-20">
        <div className="text-medium-gray">Loading map...</div>
        <BottomNav />
      </div>
    );
  }

  // Error state
  if (loadError || !GOOGLE_MAPS_API_KEY) {
    const apiKeyPrefix = GOOGLE_MAPS_API_KEY?.substring(0, 4) || '';
    const isInvalidKey = apiKeyPrefix !== 'AIza' && GOOGLE_MAPS_API_KEY.length > 0;
    
    // Check for specific error messages
    const errorMessage = loadError?.message || '';
    const isApiKeyError = errorMessage.includes('key') || errorMessage.includes('API') || errorMessage.includes('InvalidKey');
    const isRefererError = errorMessage.includes('RefererNotAllowed') || errorMessage.includes('referer');
    
    return (
      <div className="min-h-screen bg-off-white flex flex-col pb-20">
        <div className="bg-white shadow-sm p-4">
          <h1 className="text-xl font-light text-gray-900">Your Places</h1>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-sm">
            <div className="mb-4">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-2xl">⚠️</span>
              </div>
            </div>
            <p className="text-medium-gray mb-2 font-medium">
              {!GOOGLE_MAPS_API_KEY 
                ? 'Google Maps API key required' 
                : 'Error loading Google Maps'}
            </p>
            <p className="text-sm text-gray-600 mb-4">
              {errorMessage || 'Unknown error'}
            </p>
            
            {isInvalidKey && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 text-left">
                <p className="text-sm font-medium text-yellow-800 mb-2">
                  ⚠️ Invalid API Key Format
                </p>
                <p className="text-xs text-yellow-700 mb-2">
                  Your API key starts with "{apiKeyPrefix}" but should start with "AIza"
                </p>
                <p className="text-xs text-yellow-700">
                  Please check your API key in Google Cloud Console and update the .env file
                </p>
              </div>
            )}

            {isRefererError && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 text-left">
                <p className="text-sm font-medium text-yellow-800 mb-2">
                  ⚠️ API Key Restrictions
                </p>
                <p className="text-xs text-yellow-700">
                  Your API key has HTTP referrer restrictions. Go to Google Cloud Console → Credentials → Your API Key → Application restrictions → Set to "None" for testing, or add your domain.
                </p>
              </div>
            )}

            {(isApiKeyError || errorMessage.includes('InvalidKey')) && !isInvalidKey && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 text-left">
                <p className="text-sm font-medium text-red-800 mb-2">
                  ⚠️ InvalidKeyMapError
                </p>
                <p className="text-xs text-red-700 mb-2">
                  Your API key is invalid or not properly configured.
                </p>
                <p className="text-xs text-red-700 mb-2">
                  Common fixes:
                </p>
                <ul className="text-xs text-red-700 list-disc list-inside space-y-1">
                  <li>Enable "Maps JavaScript API" in Google Cloud Console</li>
                  <li>Check API key restrictions (set to "None" for testing)</li>
                  <li>Verify the API key is correct in .env file</li>
                  <li>Rebuild the app after updating .env</li>
                </ul>
                <a 
                  href="https://developers.google.com/maps/documentation/javascript/error-messages#invalid-key-map-error" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-primary-orange underline mt-2 inline-block"
                >
                  View Google's troubleshooting guide →
                </a>
              </div>
            )}
            
            <div className="bg-gray-50 rounded-lg p-4 text-left text-xs text-gray-600">
              <p className="font-medium mb-2">To fix this:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Go to <a href="https://console.cloud.google.com/apis/library" target="_blank" rel="noopener noreferrer" className="text-primary-orange underline">Google Cloud Console</a></li>
                <li>Enable "Maps JavaScript API"</li>
                <li>Check API key restrictions in Credentials</li>
                <li>Rebuild the app: <code className="bg-gray-200 px-1 rounded">npm run build:android</code></li>
              </ol>
            </div>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-off-white flex flex-col pb-20">
      {/* Header with Search */}
      <div className="bg-white shadow-sm p-4">
        <div className="flex items-center gap-3 mb-3">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for venues or places..."
              className="w-full px-4 py-2 pl-10 rounded-full bg-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-orange focus:border-primary-orange"
            />
            <svg
              className="absolute left-3 top-2.5 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filterType === 'all'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterType('saved')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filterType === 'saved'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            Saved
          </button>
          <button
            onClick={() => {
              setFilterType('restaurant');
              setCuisineFilter('All');
            }}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filterType === 'restaurant'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            Restaurants
          </button>
          <button
            onClick={() => setFilterType('tourist')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filterType === 'tourist'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            Tourist
          </button>
          <button
            onClick={() => setFilterType('bar')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filterType === 'bar'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            Bars
          </button>
          <button
            onClick={() => setFilterType('club')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filterType === 'club'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            Clubs
          </button>
          <button
            onClick={() => setFilterType('fun')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filterType === 'fun'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            Fun
          </button>
        </div>

        {/* Cuisine filters (shown when Restaurants tab is selected) */}
        {filterType === 'restaurant' && (
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-2">Filter by cuisine</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {placesService.getAvailableCuisines().map((cuisine) => (
                <button
                  key={cuisine}
                  onClick={() => setCuisineFilter(cuisine)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    cuisineFilter === cuisine
                      ? 'bg-primary-orange text-white'
                      : 'bg-gray-100 text-gray-600 border border-gray-200'
                  }`}
                >
                  {cuisine}
                </button>
              ))}
            </div>
          </div>
        )}

        {venuesLoading && (
          <p className="text-xs text-gray-500 mt-2">Loading places across Ireland…</p>
        )}
      </div>

      {/* Google Map */}
      <div className="flex-1 relative" style={{ minHeight: 'calc(100vh - 200px)', height: 'calc(100vh - 200px)' }}>
        {isLoaded ? (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={mapCenter}
            zoom={IRELAND_ZOOM}
            onLoad={onMapLoad}
            options={defaultMapOptions}
          >
            {/* Saved Places Markers (Orange) - always show when All or Saved filter */}
            {(filterType === 'all' || filterType === 'saved') && savedPlaces.map((place) => (
              <Marker
                key={`saved-${place.id}`}
                position={{
                  lat: Number(place.latitude),
                  lng: Number(place.longitude),
                }}
                icon={createSavedPlaceMarker()}
                onClick={() => handleMarkerClick(place)}
              />
            ))}

            {/* Venue Markers (black) - hide when Saved filter */}
            {filterType !== 'saved' && venues.map((venue) => (
              <React.Fragment key={`venue-${venue.id}`}>
                <Marker
                  position={{
                    lat: venue.latitude,
                    lng: venue.longitude,
                  }}
                  icon={createVenueMarker(venue)}
                  onClick={() => handleVenueClick(venue)}
                  label={{
                    text: venue.name,
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: '500',
                    className: 'venue-label',
                  }}
                />
              </React.Fragment>
            ))}
          </GoogleMap>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-50">
            <div className="text-medium-gray">Loading map...</div>
          </div>
        )}
      </div>

      {/* Place Detail Sheet (for saved places) */}
      {selectedPlace && (
        <PlaceDetailSheet
          isOpen={isDetailSheetOpen}
          onClose={() => {
            setIsDetailSheetOpen(false);
            setSelectedPlace(null);
          }}
          place={selectedPlace}
          onPlaceUpdated={loadSavedPlaces}
        />
      )}

      {/* Venue Detail Sheet (same as Conversations shared place) */}
      <SharedPlaceDetailSheet
        isOpen={!!selectedVenueSheet}
        onClose={() => setSelectedVenueSheet(null)}
        place={selectedVenueSheet}
      />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default MapView;
