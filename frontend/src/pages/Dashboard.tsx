import { useState, useEffect } from 'react';
import { getCurrentLocation } from '../services/locationService';
import { CreatePlacePayload } from '../types/place';
import { placeService } from '../services/placeService';
import { triggerHapticMedium } from '../services/hapticService';
import VoixaLogo from '../components/VoixaLogo';
import OptionalActionsSheet from '../components/OptionalActionsSheet';
import BottomNav from '../components/BottomNav';

const Dashboard = () => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showOptionalSheet, setShowOptionalSheet] = useState(false);
  const [savedPlaceId, setSavedPlaceId] = useState<string | null>(null);
  const [rippleActive, setRippleActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ripple animation on idle
  useEffect(() => {
    if (!isCapturing && !showSuccess) {
      const interval = setInterval(() => {
        setRippleActive(true);
        setTimeout(() => setRippleActive(false), 600);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isCapturing, showSuccess]);

  const handleTap = async () => {
    if (isCapturing) return;

    console.log('TAP button clicked'); // Debug log

    // Haptic feedback
    try {
      await triggerHapticMedium();
    } catch (e) {
      // Haptics might not work in browser - that's okay
    }

    setIsCapturing(true);
    setShowSuccess(false);
    setRippleActive(false);
    setError(null);

    try {
      console.log('Getting location...'); // Debug log
      
      // Get location (required)
      const location = await getCurrentLocation();
      console.log('Location received:', location); // Debug log

      // Create place payload - instant save, no prompts
      const placeData: CreatePlacePayload = {
        latitude: location.latitude,
        longitude: location.longitude,
        isPrivate: true, // Private by default
      };

      // Save place instantly (API when logged in, else localStorage)
      const savedPlace = await placeService.savePlace(placeData);
      console.log('Place saved:', savedPlace); // Debug log
      setSavedPlaceId(savedPlace.id);
      
      // Brief success confirmation (1-1.5s)
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        // Show optional sheet after save (collapsed by default)
        setShowOptionalSheet(true);
      }, 1200);

    } catch (error: any) {
      console.error('Error saving place:', error);
      setError(error?.message || 'Failed to save place. Please check location permissions.');
      // Reset after showing error
      setTimeout(() => {
        setError(null);
      }, 3000);
    } finally {
      setIsCapturing(false);
    }
  };

  const handleSaveDetails = async (data: {
    name?: string;
    note?: string;
    review?: string;
    photo?: string;
    photos?: string[];
    photoIsPrivate?: boolean;
    reviewAsAnonymous?: boolean;
  }) => {
    if (savedPlaceId) {
      await placeService.updatePlace(savedPlaceId, {
        name: data.name,
        note: data.note,
        review: data.review,
        isPrivate: true, // Default to private for saved places
        photo: data.photo,
        photos: data.photos,
        photoIsPrivate: data.photoIsPrivate,
        reviewAsAnonymous: data.reviewAsAnonymous,
      });
    }
    setShowOptionalSheet(false);
    setSavedPlaceId(null);
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-off-white p-4 min-h-screen pb-20">
      {/* VOIXA Logo */}
      <div className="mb-12">
        <VoixaLogo size={70} />
      </div>

      {/* Main Action Button */}
      <div className="relative flex items-center justify-center w-80 h-80">
        {/* Ripple animation layers */}
        {rippleActive && !isCapturing && (
          <>
            <div className="absolute w-full h-full rounded-full bg-primary-orange/10 animate-ripple-1"></div>
            <div className="absolute w-full h-full rounded-full bg-primary-orange/10 animate-ripple-2"></div>
          </>
        )}
        
        {/* Pulsing background */}
        <div 
          className={`absolute w-full h-full rounded-full bg-primary-orange/15 ${
            isCapturing ? 'animate-pulse-slow' : 'animate-pulse'
          }`}
        ></div>
        
        {/* Main Button */}
        <button 
          onClick={handleTap}
          disabled={isCapturing}
          className={`relative w-56 h-56 rounded-full bg-primary-orange shadow-xl flex items-center justify-center text-white text-xl font-semibold transition-all duration-200 ease-in-out ${
            isCapturing 
              ? 'scale-95 opacity-80' 
              : 'active:scale-95'
          }`}
        >
          {isCapturing ? (
            <span className="text-2xl">...</span>
          ) : showSuccess ? (
            <span className="text-2xl">✓</span>
          ) : (
            <span>TAP</span>
          )}
        </button>
      </div>

      {/* Sub-text - soft, human, non-instructional */}
      <div className="text-center mt-16">
        {error ? (
          <p className="text-red-500 text-sm font-light">
            {error}
          </p>
        ) : showSuccess ? (
          <p className="text-primary-orange text-lg font-light">
            Saved
          </p>
        ) : (
          <p className="text-medium-gray text-lg font-light">
            Save this moment
          </p>
        )}
      </div>

      {/* Optional Actions Sheet */}
      {savedPlaceId && (
        <OptionalActionsSheet
          isOpen={showOptionalSheet}
          onClose={() => {
            setShowOptionalSheet(false);
            setSavedPlaceId(null);
          }}
          onSave={handleSaveDetails}
          placeId={savedPlaceId}
        />
      )}

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default Dashboard;