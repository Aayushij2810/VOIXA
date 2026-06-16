import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Place } from '../types/place';
import { placeService } from '../services/placeService';
import { placesService, Venue } from '../services/placesService';
import { API_URL } from '../config/api';
import { authService } from '../services/authService';
import BottomNav from '../components/BottomNav';
import SharedPlaceDetailSheet, { SharedPlaceData } from '../components/SharedPlaceDetailSheet';

/** Backend uses Token auth */
function authHeaders(): Record<string, string> {
  const token = authService.getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Token ${token}`;
  return headers;
}

interface ReviewItem {
  id: string;
  placeName: string;
  review: string;
  type: 'restaurant' | 'bar' | 'tourist' | 'place' | 'fun' | 'club';
  rating?: number;
  date: Date;
  author?: string;
  photo?: string;
  photos?: string[];
  reviewAsAnonymous?: boolean;
  address?: string;
  latitude?: number;
  longitude?: number;
  cuisine?: string;
  needsTickets?: boolean;
  priceLevel?: number;
}

interface User {
  id: number;
  username: string;
  email?: string;
}

const Restaurants = () => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'saved' | 'restaurant' | 'bar' | 'tourist' | 'fun' | 'club'>('all');
  const [cuisineFilter, setCuisineFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<ReviewItem | null>(null);
  const [selectedPlaceSheet, setSelectedPlaceSheet] = useState<SharedPlaceData | null>(null);
  const [friends, setFriends] = useState<User[]>([]);
  const [selectedFriendIds, setSelectedFriendIds] = useState<Set<number>>(new Set());
  const [sending, setSending] = useState(false);
  const [loadingFriends, setLoadingFriends] = useState(false);

  useEffect(() => {
    loadReviews();
  }, [filter, cuisineFilter]);

  // Refresh reviews when component comes into focus (user might have added a review)
  useEffect(() => {
    const handleFocus = () => {
      loadReviews();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [filter]);

  useEffect(() => {
    if (showSendModal) {
      loadFriends();
    }
  }, [showSendModal]);

  const loadReviews = async () => {
    setLoading(true);
    try {
      if (filter === 'saved') {
        // Show only reviews the user has given (from saved places)
        const savedPlaces = await placeService.getAllPlaces();
        
        const reviewItems: ReviewItem[] = savedPlaces
          .filter(place => place.review && place.review.trim().length > 0)
          .map(place => {
            let type: 'restaurant' | 'bar' | 'tourist' | 'place' = 'place';
            const nameLower = (place.name || '').toLowerCase();
            
            if (nameLower.includes('restaurant') || nameLower.includes('cafe') || nameLower.includes('dining')) {
              type = 'restaurant';
            } else if (nameLower.includes('bar') || nameLower.includes('pub') || nameLower.includes('nightclub')) {
              type = 'bar';
            } else if (nameLower.includes('museum') || nameLower.includes('park') || nameLower.includes('cathedral') || 
                     nameLower.includes('castle') || nameLower.includes('tourist') || nameLower.includes('attraction')) {
              type = 'tourist';
            }

            return {
              id: place.id,
              placeName: place.name || 'Unnamed Place',
              review: place.review || '',
              type,
              date: place.timestamp,
              photo: place.photos?.[0] ?? place.photo,
              photos: place.photos,
              reviewAsAnonymous: place.reviewAsAnonymous,
            };
          });

        reviewItems.sort((a, b) => b.date.getTime() - a.date.getTime());
        setReviews(reviewItems);
      } else if (filter === 'all') {
        // Show all restaurants, bars, and tourist places available in the app
        const allVenues = await placesService.getVenues();
        
        const venueItems: ReviewItem[] = allVenues.map(venue => ({
          id: venue.id,
          placeName: venue.name,
          review: '',
          type: venue.type === 'nightclub' ? 'club' : venue.type,
          rating: venue.rating,
          date: new Date(),
          address: venue.address,
          latitude: venue.latitude,
          longitude: venue.longitude,
          cuisine: venue.cuisine,
          needsTickets: venue.needsTickets,
          priceLevel: venue.priceLevel,
        }));

        // Also include saved places with reviews
        const savedPlaces = await placeService.getAllPlaces();
        const savedReviews: ReviewItem[] = savedPlaces
          .filter(place => place.review && place.review.trim().length > 0)
          .map(place => {
            let type: 'restaurant' | 'bar' | 'tourist' | 'place' = 'place';
            const nameLower = (place.name || '').toLowerCase();
            
            if (nameLower.includes('restaurant') || nameLower.includes('cafe') || nameLower.includes('dining')) {
              type = 'restaurant';
            } else if (nameLower.includes('bar') || nameLower.includes('pub') || nameLower.includes('nightclub')) {
              type = 'bar';
            } else if (nameLower.includes('museum') || nameLower.includes('park') || nameLower.includes('cathedral') || 
                     nameLower.includes('castle') || nameLower.includes('tourist') || nameLower.includes('attraction')) {
              type = 'tourist';
            }

            return {
              id: place.id,
              placeName: place.name || 'Unnamed Place',
              review: place.review || '',
              type,
              date: place.timestamp,
              photo: place.photos?.[0] ?? place.photo,
              photos: place.photos,
              reviewAsAnonymous: place.reviewAsAnonymous,
            };
          });

        // Combine venues and reviews, remove duplicates by name
        const combined = [...venueItems, ...savedReviews];
        const unique = Array.from(
          new Map(combined.map(item => [item.placeName, item])).values()
        );

        unique.sort((a, b) => {
          // Places with reviews first, then by date
          if (a.review && !b.review) return -1;
          if (!a.review && b.review) return 1;
          return b.date.getTime() - a.date.getTime();
        });

        setReviews(unique);
      } else {
        // Filter by specific type (restaurant, bar, tourist, fun, club)
        const savedPlaces = await placeService.getAllPlaces();
        let venues: Venue[];
        if (filter === 'restaurant') {
          const cuisine = !cuisineFilter || cuisineFilter.toLowerCase() === 'all' ? undefined : cuisineFilter;
          venues = placesService.getRestaurantsByCuisine(cuisine);
        } else {
          venues = await placesService.getVenues(filter === 'club' ? 'club' : filter);
        }
        
        const venueItems: ReviewItem[] = venues.map(venue => ({
          id: venue.id,
          placeName: venue.name,
          review: '',
          type: venue.type === 'nightclub' ? 'club' : venue.type,
          rating: venue.rating,
          date: new Date(),
          address: venue.address,
          latitude: venue.latitude,
          longitude: venue.longitude,
          cuisine: venue.cuisine,
          needsTickets: venue.needsTickets,
          priceLevel: venue.priceLevel,
        }));

        const savedReviews: ReviewItem[] = savedPlaces
          .filter(place => {
            if (!place.review || place.review.trim().length === 0) return false;
            
            const nameLower = (place.name || '').toLowerCase();
            if (filter === 'restaurant') {
              return nameLower.includes('restaurant') || nameLower.includes('cafe') || nameLower.includes('dining');
            } else if (filter === 'bar') {
              return nameLower.includes('bar') || nameLower.includes('pub');
            } else if (filter === 'club') {
              return nameLower.includes('nightclub') || nameLower.includes('club');
            } else if (filter === 'tourist') {
              return nameLower.includes('museum') || nameLower.includes('park') || nameLower.includes('cathedral') || 
                     nameLower.includes('castle') || nameLower.includes('tourist') || nameLower.includes('attraction');
            } else if (filter === 'fun') {
              return nameLower.includes('fun') || nameLower.includes('bowling') || nameLower.includes('vr') || nameLower.includes('arcade');
            }
            return false;
          })
          .map(place => ({
            id: place.id,
            placeName: place.name || 'Unnamed Place',
            review: place.review || '',
            type: filter,
            date: place.timestamp,
            photo: place.photos?.[0] ?? place.photo,
            photos: place.photos,
            reviewAsAnonymous: place.reviewAsAnonymous,
          }));

        const combined = [...venueItems, ...savedReviews];
        const unique = Array.from(
          new Map(combined.map(item => [item.placeName, item])).values()
        );

        unique.sort((a, b) => {
          if (a.review && !b.review) return -1;
          if (!a.review && b.review) return 1;
          return b.date.getTime() - a.date.getTime();
        });

        setReviews(unique);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'restaurant':
        return '🍽️';
      case 'bar':
        return '🍺';
      case 'tourist':
        return '🏛️';
      case 'club':
        return '🎵';
      case 'fun':
        return '🎳';
      default:
        return '📍';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'restaurant':
        return 'Restaurant';
      case 'bar':
        return 'Bar';
      case 'tourist':
        return 'Tourist Place';
      case 'club':
        return 'Club';
      case 'fun':
        return 'Fun';
      default:
        return 'Place';
    }
  };

  const openPlaceDetailSheet = (review: ReviewItem) => {
    const venueById = placesService.getVenueById(review.id);
    const venueByName = venueById || placesService.getVenueByName(review.placeName);
    if (venueByName) {
      const currentUser = authService.getCurrentUser();
      const displayName = (currentUser as { display_name?: string; first_name?: string })?.display_name
        ?? (currentUser as { first_name?: string })?.first_name
        ?? currentUser?.username;
      setSelectedPlaceSheet({
        id: venueByName.id,
        name: venueByName.name,
        address: venueByName.address,
        latitude: venueByName.latitude,
        longitude: venueByName.longitude,
        venueType: venueByName.type === 'nightclub' ? 'club' : venueByName.type,
        cuisine: venueByName.cuisine,
        needsTickets: venueByName.needsTickets,
        rating: venueByName.rating,
        priceLevel: venueByName.priceLevel,
        review: review.review || undefined,
        reviewAsAnonymous: review.reviewAsAnonymous,
        sharerName: review.reviewAsAnonymous ? undefined : displayName,
      });
      return;
    }
    if (review.address != null || review.latitude != null) {
      const currentUser = authService.getCurrentUser();
      const displayName = (currentUser as { display_name?: string; first_name?: string })?.display_name
        ?? (currentUser as { first_name?: string })?.first_name
        ?? currentUser?.username;
      setSelectedPlaceSheet({
        id: review.id,
        name: review.placeName,
        address: review.address,
        latitude: review.latitude,
        longitude: review.longitude,
        photo: review.photo,
        photos: review.photos,
        review: review.review || undefined,
        reviewAsAnonymous: review.reviewAsAnonymous,
        sharerName: review.reviewAsAnonymous ? undefined : displayName,
        venueType: review.type === 'club' ? 'club' : (review.type as SharedPlaceData['venueType']),
        cuisine: review.cuisine,
        needsTickets: review.needsTickets,
        rating: review.rating,
        priceLevel: review.priceLevel,
      });
      return;
    }
    const place = placeService.getPlaceById(review.id);
    if (place) {
      const currentUser = authService.getCurrentUser();
      const displayName = (currentUser as { display_name?: string; first_name?: string })?.display_name
        ?? (currentUser as { first_name?: string })?.first_name
        ?? currentUser?.username;
      setSelectedPlaceSheet({
        id: place.id,
        name: place.name || 'Unnamed Place',
        latitude: place.latitude,
        longitude: place.longitude,
        photo: place.photos?.[0] ?? place.photo,
        photos: place.photos,
        review: place.review || undefined,
        reviewAsAnonymous: place.reviewAsAnonymous,
        sharerName: place.reviewAsAnonymous ? undefined : displayName,
      });
    } else {
      setSelectedPlaceSheet({
        id: review.id,
        name: review.placeName,
        review: review.review || undefined,
        rating: review.rating,
      });
    }
  };

  const loadFriends = async () => {
    setLoadingFriends(true);
    setSelectedFriendIds(new Set());
    try {
      const response = await fetch(`${API_URL}/friends/`, {
        headers: authHeaders(),
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setFriends(data.friends || []);
      }
    } catch (error) {
      console.error('Error loading friends:', error);
    } finally {
      setLoadingFriends(false);
    }
  };

  const toggleFriendSelection = (friendId: number) => {
    setSelectedFriendIds((prev) => {
      const next = new Set(prev);
      if (next.has(friendId)) next.delete(friendId);
      else next.add(friendId);
      return next;
    });
  };

  const buildPlaceMessage = async () => {
    if (!selectedPlace) return { placeId: null as string | null, messageContent: '' };
    const savedPlaces = await placeService.getAllPlaces();
    const savedPlace = savedPlaces.find(p => p.id === selectedPlace.id);
    let placeId: string | null = null;
    let messageContent = '';
    if (savedPlace) {
      placeId = savedPlace.id;
      messageContent = `📍 Check out this place: ${selectedPlace.placeName}`;
      if (selectedPlace.review) messageContent += `\n\n"${selectedPlace.review}"`;
    } else {
      messageContent = `📍 Check out this place: ${selectedPlace.placeName}`;
      const venues = await placesService.getVenues();
      const venue = venues.find((v: Venue) => v.id === selectedPlace.id);
      if (venue?.address) messageContent += `\n📍 ${venue.address}`;
      if (selectedPlace.review) messageContent += `\n\n"${selectedPlace.review}"`;
    }
    return { placeId, messageContent };
  };

  const sendPlaceToFriends = async () => {
    if (!selectedPlace || selectedFriendIds.size === 0) return;
    setSending(true);
    const { placeId, messageContent } = await buildPlaceMessage();
    try {
      let ok = 0;
      let failed = 0;
      for (const friendId of Array.from(selectedFriendIds)) {
        const response = await fetch(`${API_URL}/messages/send/`, {
          method: 'POST',
          headers: authHeaders(),
          credentials: 'include',
          body: JSON.stringify({
            receiver_id: friendId,
            content: messageContent,
            place_id: placeId || undefined,
          }),
        });
        if (response.ok) ok++;
        else failed++;
      }
      setShowSendModal(false);
      setSelectedPlace(null);
      setSelectedFriendIds(new Set());
      if (failed === 0) {
        alert(ok === 1 ? 'Place sent!' : `Place sent to ${ok} friends!`);
      } else {
        alert(`Sent to ${ok} friend(s). ${failed} failed.`);
      }
    } catch (error) {
      console.error('Error sending place:', error);
      alert('Failed to send place. Please try again.');
    } finally {
      setSending(false);
    }
  };


  return (
    <div className="min-h-screen bg-off-white flex flex-col pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <h1 className="text-xl font-semibold text-gray-900">Reviews</h1>
      </div>

      {/* Filter Buttons */}
      <div className="bg-white px-4 py-3 border-b border-gray-200">
        <div className="flex gap-2 overflow-x-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === 'all'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('saved')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === 'saved'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            💾 Saved
          </button>
          <button
            onClick={() => setFilter('restaurant')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === 'restaurant'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            🍽️ Restaurants
          </button>
          <button
            onClick={() => setFilter('bar')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === 'bar'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            🍺 Bars
          </button>
          <button
            onClick={() => setFilter('tourist')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === 'tourist'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            🏛️ Tourist
          </button>
          <button
            onClick={() => setFilter('club')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === 'club'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            🎵 Clubs
          </button>
          <button
            onClick={() => setFilter('fun')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === 'fun'
                ? 'bg-primary-orange text-white'
                : 'bg-gray-50 text-gray-700 border border-gray-200'
            }`}
          >
            🎳 Fun
          </button>
        </div>
        {/* Cuisine filter (same as Map - when Restaurants selected) */}
        {filter === 'restaurant' && (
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
      </div>

      {/* Reviews List */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-medium-gray">Loading reviews...</div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <p className="text-medium-gray text-center mb-2">
              No reviews yet
            </p>
            <p className="text-sm text-gray-400 text-center">
              {filter === 'all' 
                ? 'All restaurants, bars, and tourist places available in the app'
                : filter === 'saved'
                ? 'Reviews you have given will appear here'
                : `No ${getTypeLabel(filter)} reviews yet. Share your first review!`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                role="button"
                tabIndex={0}
                onClick={() => openPlaceDetailSheet(review)}
                onKeyDown={(e) => e.key === 'Enter' && openPlaceDetailSheet(review)}
                className="bg-white rounded-lg shadow-sm p-4 border border-gray-100 active:bg-gray-50 cursor-pointer"
              >
                {/* Place Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-2xl">{getTypeIcon(review.type)}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {review.placeName}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {getTypeLabel(review.type)} • {review.date.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Review Photos */}
                {((review.photos && review.photos.length > 0) || review.photo) && (
                  <div className="mb-3">
                    {review.photos && review.photos.length > 0 ? (
                      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1">
                        {review.photos.map((p, i) => (
                          <img
                            key={i}
                            src={p}
                            alt={`${review.placeName} ${i + 1}`}
                            className="flex-shrink-0 w-32 h-24 object-cover rounded-lg"
                          />
                        ))}
                      </div>
                    ) : (
                      <img
                        src={review.photo!}
                        alt={review.placeName}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    )}
                  </div>
                )}

                {/* Review Text */}
                {review.review ? (
                  <div className="mb-2">
                    <p className="text-gray-700 leading-relaxed">{review.review}</p>
                  </div>
                ) : (
                  <div className="mb-2">
                    <p className="text-gray-400 italic text-sm">No review yet</p>
                  </div>
                )}

                {/* Review Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    {review.review && (
                      <span className="text-xs text-gray-400">
                        Public review
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPlace(review);
                      setShowSendModal(true);
                    }}
                    className="px-3 py-1.5 bg-primary-orange text-white rounded-lg text-xs font-medium hover:bg-opacity-90 flex items-center gap-1"
                  >
                    <span>📤</span>
                    Send
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Send Place Modal */}
      {showSendModal && selectedPlace && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Send "{selectedPlace.placeName}"
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Select a friend to send this place to:
            </p>
            {loadingFriends ? (
              <div className="text-center py-4">
                <p className="text-gray-500">Loading friends...</p>
              </div>
            ) : friends.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500 mb-4">
                  You need to add friends first to send places.
                </p>
                <button
                  onClick={() => {
                    setShowSendModal(false);
                    navigate('/messages');
                  }}
                  className="px-4 py-2 bg-primary-orange text-white rounded-lg text-sm font-medium"
                >
                  Go to Messages
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2 max-h-64 overflow-y-auto mb-4">
                  {friends.map((friend) => {
                    const isSelected = selectedFriendIds.has(friend.id);
                    return (
                      <button
                        key={friend.id}
                        type="button"
                        onClick={() => toggleFriendSelection(friend.id)}
                        className={`w-full p-3 rounded-lg text-left flex items-center gap-3 border-2 transition-colors ${
                          isSelected ? 'bg-primary-orange/10 border-primary-orange' : 'bg-gray-50 border-transparent hover:bg-gray-100'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-full bg-primary-orange/20 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm">👤</span>
                        </div>
                        <span className="font-medium text-gray-900 flex-1">{friend.username}</span>
                        <span className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                          isSelected ? 'bg-primary-orange border-primary-orange' : 'border-gray-300'
                        }`}>
                          {isSelected && <span className="text-white text-xs">✓</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={sendPlaceToFriends}
                  disabled={selectedFriendIds.size === 0 || sending}
                  className="w-full py-3 bg-primary-orange text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed mb-2"
                >
                  {sending ? 'Sending...' : `Send to ${selectedFriendIds.size} friend${selectedFriendIds.size !== 1 ? 's' : ''}`}
                </button>
              </>
            )}
            <button
              onClick={() => {
                setShowSendModal(false);
                setSelectedPlace(null);
              }}
              className="w-full py-2 bg-gray-200 text-gray-700 rounded-lg font-medium mt-2"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Place detail sheet (same as Conversations shared place) */}
      <SharedPlaceDetailSheet
        isOpen={!!selectedPlaceSheet}
        onClose={() => setSelectedPlaceSheet(null)}
        place={selectedPlaceSheet}
      />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default Restaurants;
