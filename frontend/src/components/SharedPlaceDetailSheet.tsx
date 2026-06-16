import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

export type VenueType = 'club' | 'bar' | 'restaurant' | 'fun' | 'tourist';

/** Data from a shared place message - can be place_shared (backend) or venue (from content) */
export interface SharedPlaceData {
  id?: string;
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  photo?: string;
  photos?: string[];
  /** App review from the person who shared (Place.review) */
  review?: string;
  /** Sharer's username (used when reviewAsAnonymous is false) */
  sharerName?: string;
  /** true = show "Anonymous user"; false = show sharerName */
  reviewAsAnonymous?: boolean;
  /** Venue type for categorization */
  venueType?: VenueType;
  /** From venue lookup */
  cuisine?: string;
  needsTickets?: boolean;
  rating?: number;
  priceLevel?: number;
}

interface SharedPlaceDetailSheetProps {
  isOpen: boolean;
  onClose: () => void;
  place: SharedPlaceData | null;
}

const VENUE_TYPE_LABELS: Record<VenueType, string> = {
  club: 'Club',
  bar: 'Bar',
  restaurant: 'Restaurant',
  fun: 'Fun',
  tourist: 'Tourist',
};

const SharedPlaceDetailSheet: React.FC<SharedPlaceDetailSheetProps> = ({
  isOpen,
  onClose,
  place,
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'reviews'>('info');

  const handleGetDirections = () => {
    if (!place) return;
    const destination = place.latitude != null && place.longitude != null
      ? `${place.latitude},${place.longitude}`
      : encodeURIComponent(place.address || place.name);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
    if (Capacitor.isNativePlatform()) {
      Browser.open({ url }).catch(() => window.open(url, '_blank'));
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  if (!isOpen || !place) return null;

  const tabs: { id: 'info' | 'reviews'; label: string }[] = [
    { id: 'info', label: 'Info' },
    { id: 'reviews', label: 'App Reviews' },
  ];

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <div
        className={`absolute inset-0 bg-black/30 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      <div
        className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out pointer-events-auto max-h-[85vh] flex flex-col ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2 flex-shrink-0">
          <div className="w-12 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-4 flex-shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-primary-orange border-b-2 border-primary-orange'
                  : 'text-gray-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-8">
          {activeTab === 'info' && (
            <>
              {/* Place name */}
              <h2 className="text-2xl font-semibold text-gray-900 mt-4 mb-2">
                {place.name}
              </h2>

              {/* Category tabs (clubs, bars, restaurants, fun, tourist) */}
              <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-1">
                {(['club', 'bar', 'restaurant', 'fun', 'tourist'] as VenueType[]).map(
                  (type) => (
                    <span
                      key={type}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                        place.venueType === type
                          ? 'bg-primary-orange text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {VENUE_TYPE_LABELS[type]}
                    </span>
                  )
                )}
              </div>

              {/* Photos */}
              {((place.photos && place.photos.length > 0) || place.photo) && (
                <div className="mb-6">
                  {place.photos && place.photos.length > 0 ? (
                    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1">
                      {place.photos.map((p, i) => (
                        <img
                          key={i}
                          src={p}
                          alt=""
                          className="flex-shrink-0 w-40 h-28 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg overflow-hidden">
                      <img
                        src={place.photo!}
                        alt=""
                        className="w-full h-48 object-cover"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Address */}
              {place.address && (
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Address
                  </h4>
                  <p className="text-gray-900">{place.address}</p>
                </div>
              )}

              {/* Get Directions */}
              {(place.address || (place.latitude != null && place.longitude != null)) && (
                <button
                  onClick={handleGetDirections}
                  className="w-full mb-4 py-3 px-4 rounded-lg bg-primary-orange text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-orange/90 active:opacity-90"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Get Directions
                </button>
              )}

              {/* Cuisine */}
              <div className="mb-4">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Cuisine
                </h4>
                <p className="text-gray-900">
                  {place.cuisine || '—'}
                </p>
              </div>

              {/* Ticket system */}
              <div className="mb-4">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Entry
                </h4>
                <p className="text-gray-900">
                  {place.needsTickets
                    ? '🎫 Tickets may be required — check venue for booking'
                    : '🚪 Open entry'}
                </p>
              </div>

              {/* Price (star ratings removed) */}
              {place.priceLevel != null && (
                <div className="mb-4">
                  <span className="text-xs font-semibold text-gray-500 uppercase">
                    Price
                  </span>
                  <p className="text-gray-900">
                    {'€'.repeat(place.priceLevel)}
                  </p>
                </div>
              )}
            </>
          )}

          {activeTab === 'reviews' && (
            <div className="mt-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Reviews from VOIXA users
              </h4>
              {place.review ? (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-2">
                    — {place.reviewAsAnonymous ? 'Anonymous user' : (place.sharerName || 'User')}
                  </p>
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {place.review}
                  </p>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">
                  No reviews yet. Be the first to add one!
                </p>
              )}
            </div>
          )}
        </div>

        {/* Close button */}
        <div className="px-6 pb-6 pt-2 flex-shrink-0">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SharedPlaceDetailSheet;
