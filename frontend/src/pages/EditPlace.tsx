import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { placeService } from '../services/placeService';
import { Place } from '../types/place';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

const EditPlace = () => {
  const { placeId } = useParams<{ placeId: string }>();
  const navigate = useNavigate();
  const [place, setPlace] = useState<Place | null>(null);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [review, setReview] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoIsPrivate, setPhotoIsPrivate] = useState(true);
  const [reviewAsAnonymous, setReviewAsAnonymous] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (placeId) {
      loadPlace();
    }
  }, [placeId]);

  const loadPlace = async () => {
    const places = await placeService.getAllPlaces();
    const foundPlace = places.find(p => p.id === placeId);
    if (foundPlace) {
      setPlace(foundPlace);
      setName(foundPlace.name || '');
      setNote(foundPlace.note || '');
      setReview(foundPlace.review || '');
      setPhotos(foundPlace.photos ?? (foundPlace.photo ? [foundPlace.photo] : []));
      setPhotoIsPrivate(foundPlace.photoIsPrivate ?? true);
      setReviewAsAnonymous(foundPlace.reviewAsAnonymous ?? false);
    } else {
      setError('Place not found');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      if (image.dataUrl) {
        setPhotos((prev) => [...prev, image.dataUrl!]);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
    }
  };

  const handlePickPhoto = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
      });

      if (image.dataUrl) {
        setPhotos((prev) => [...prev, image.dataUrl!]);
      }
    } catch (error) {
      console.error('Error picking photo:', error);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!place) return;

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const updated = await placeService.updatePlace(place.id, {
        name: name.trim() || undefined,
        note: note.trim() || undefined,
        review: review.trim() || undefined,
        photo: photos[0],
        photos: photos.length > 0 ? photos : undefined,
        photoIsPrivate: photoIsPrivate,
        reviewAsAnonymous: reviewAsAnonymous,
      });

      if (!updated) {
        throw new Error('Failed to update place');
      }

      setSuccess('Place updated successfully!');
      setTimeout(() => {
        navigate('/profile');
      }, 1500);
    } catch (error: any) {
      setError(error.message || 'Failed to update place');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!place) return;

    const confirmed = window.confirm('Are you sure you want to delete this place? This action cannot be undone.');
    if (!confirmed) return;

    try {
      await placeService.deletePlace(place.id);
      navigate('/profile');
    } catch (error) {
      setError('Failed to delete place');
    }
  };

  if (!place) {
    return (
      <div className="min-h-screen bg-off-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">{error || 'Loading...'}</p>
          <button
            onClick={() => navigate('/profile')}
            className="mt-4 text-primary-orange"
          >
            Back to Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-off-white flex flex-col pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <button onClick={() => navigate('/profile')} className="text-gray-600">
          ← Back
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Edit Place</h1>
        <button
          onClick={handleDelete}
          className="text-red-500 font-medium"
        >
          Delete
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-green-50 text-green-600 rounded-lg text-sm">
            {success}
          </div>
        )}

        {/* Place Name */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Place Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter place name"
            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
          />
        </div>

        {/* Photo Section */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Photo
            </label>
            {/* Photo Privacy Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">
                {photoIsPrivate ? 'Private' : 'Public'}
              </span>
              <button
                type="button"
                onClick={() => setPhotoIsPrivate(!photoIsPrivate)}
                className="relative focus:outline-none"
                aria-label="Toggle photo privacy"
              >
                <div
                  className={`w-10 h-5 rounded-full transition-colors duration-200 ${
                    photoIsPrivate ? 'bg-primary-orange' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-200 ${
                      photoIsPrivate ? 'translate-x-5' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </button>
            </div>
          </div>
          {photos.length > 0 && (
            <div className="mb-3">
              <div className="grid grid-cols-3 gap-2 mb-3">
                {photos.map((p, i) => (
                  <div key={i} className="relative group">
                    <img
                      src={p}
                      alt={`Place ${i + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => handleRemovePhoto(i)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-90 hover:opacity-100"
                      aria-label="Remove photo"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mb-2">Add more photos below</p>
            </div>
          )}
          <div className="space-y-2">
            <button
              onClick={handleTakePhoto}
              className="w-full py-3 px-4 rounded-lg border-2 border-dashed border-primary-orange text-primary-orange text-sm font-medium hover:bg-primary-orange/5 transition-colors flex items-center gap-3"
            >
              <span className="text-lg">📷</span>
              <div className="text-left flex-1">
                <div className="font-medium">Take a photo</div>
                <div className="text-xs text-gray-500">Use camera</div>
              </div>
            </button>
            <button
              onClick={handlePickPhoto}
              className="w-full py-3 px-4 rounded-lg border-2 border-dashed border-primary-orange text-primary-orange text-sm font-medium hover:bg-primary-orange/5 transition-colors flex items-center gap-3"
            >
              <span className="text-lg">🖼️</span>
              <div className="text-left flex-1">
                <div className="font-medium">Upload from gallery/files</div>
                <div className="text-xs text-gray-500">Choose from device photos or files</div>
              </div>
            </button>
          </div>
        </div>

        {/* Note (Private) */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Private Note
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a private note for yourself..."
            rows={4}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
          />
        </div>

        {/* Review (Public) */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Authentic Review (Public)
          </label>
          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Share your authentic review of this place..."
            rows={4}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
          />
          <div className="mt-3 flex items-center gap-4">
            <span className="text-xs text-gray-600">Show as:</span>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="reviewIdentity"
                checked={reviewAsAnonymous}
                onChange={() => setReviewAsAnonymous(true)}
                className="text-primary-orange focus:ring-primary-orange"
              />
              <span className="text-sm text-gray-700">Anonymous user</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="reviewIdentity"
                checked={!reviewAsAnonymous}
                onChange={() => setReviewAsAnonymous(false)}
                className="text-primary-orange focus:ring-primary-orange"
              />
              <span className="text-sm text-gray-700">Show username</span>
            </label>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            This review will be visible to others
          </p>
        </div>

        {/* Location Info */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <p className="text-sm text-gray-600">
            <strong>Location:</strong> {place.latitude.toFixed(6)}, {place.longitude.toFixed(6)}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            <strong>Saved:</strong> {place.timestamp.toLocaleDateString()}
          </p>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={isLoading || !name.trim()}
          className={`w-full py-3 rounded-lg font-semibold ${
            isLoading || !name.trim()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-primary-orange text-white hover:bg-opacity-90'
          }`}
        >
          {isLoading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default EditPlace;
