import { useState, useRef, useEffect } from 'react';
import { takePhoto, pickPhoto } from '../services/cameraService';
import { postReviewToPlace } from '../services/reviewService';

interface OptionalActionsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    name?: string;
    note?: string;
    review?: string;
    photo?: string;
    photos?: string[];
    photoIsPrivate?: boolean;
    reviewAsAnonymous?: boolean;
  }) => void;
  placeId?: string;
}

const OptionalActionsSheet: React.FC<OptionalActionsSheetProps> = ({
  isOpen,
  onClose,
  onSave,
  placeId,
}) => {
  const [name, setName] = useState('');
  const [note, setNote] = useState(''); // Private note (default private)
  const [review, setReview] = useState(''); // Public review (always public)
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoIsPrivate, setPhotoIsPrivate] = useState(true);
  const [reviewAsAnonymous, setReviewAsAnonymous] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // No dropdown needed - options are always visible

  // Reset state when closed
  const handleClose = () => {
    setName('');
    setNote('');
    setReview('');
    setPhotos([]);
    setPhotoIsPrivate(true);
    setReviewAsAnonymous(false);
    onClose();
  };

  if (!isOpen) return null;

  const handleTakePhoto = async () => {
    const photoData = await takePhoto();
    if (photoData?.dataUrl) {
      setPhotos((prev) => [...prev, photoData.dataUrl!]);
    }
  };

  const handlePickPhoto = async () => {
    const photoData = await pickPhoto();
    if (photoData?.dataUrl) {
      setPhotos((prev) => [...prev, photoData.dataUrl!]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    // If there's a review, post it to the place's website
    if (review.trim() && name.trim()) {
      try {
        const result = await postReviewToPlace({
          placeName: name.trim(),
          review: review.trim(),
          placeId: placeId,
        });
        
        if (!result.success) {
          console.warn('Failed to post review:', result.message);
          // Continue saving locally even if posting fails
        }
      } catch (error) {
        console.error('Error posting review:', error);
        // Continue saving locally even if posting fails
      }
    }

    onSave({
      name: name.trim() || undefined,
      note: note.trim() || undefined,
      review: review.trim() || undefined,
      photo: photos[0],
      photos: photos.length > 0 ? photos : undefined,
      photoIsPrivate,
      reviewAsAnonymous,
    });
    handleClose();
  };

  const hasChanges = name.trim() || note.trim() || review.trim() || photos.length > 0 || !photoIsPrivate;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/20 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0'
        }`}
        onClick={handleClose}
      />

      {/* Bottom Sheet - Always expanded and fully visible */}
      <div 
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out pointer-events-auto max-h-[85vh] flex flex-col"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2 flex-shrink-0">
          <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
        </div>

        {/* Scrollable Content */}
        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-6 pb-4" 
          style={{ 
            WebkitOverflowScrolling: 'touch',
            maxHeight: 'calc(85vh - 100px)',
            overscrollBehavior: 'contain'
          }}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Add more to this moment
          </h3>

          {/* Place Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Save the place name as
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter place name"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-orange/20 focus:border-primary-orange text-gray-900 placeholder-gray-400"
            />
          </div>

          {/* Private Note (Default Private) */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Note (private)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a private note..."
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-orange/20 focus:border-primary-orange resize-none text-gray-900 placeholder-gray-400"
            />
            <p className="text-xs text-gray-500 mt-1">This note is private by default</p>
          </div>

          {/* Authentic Review (Public - Always Public) */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Authentic review of the place (public)
            </label>
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Share your honest review..."
              rows={4}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-orange/20 focus:border-primary-orange resize-none text-gray-900 placeholder-gray-400"
            />
            <div className="mt-3 flex items-center gap-4 flex-wrap">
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
            <p className="text-xs text-gray-500 mt-1">This review will be public</p>
          </div>

          {/* Upload Image Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Upload image
              </label>
              
              {/* Photo Privacy Toggle - Beside the label */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600">
                  {photoIsPrivate ? 'Private' : 'Public'}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setPhotoIsPrivate(!photoIsPrivate);
                  }}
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
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {photos.map((p, i) => (
                    <div key={i} className="relative group">
                      <img
                        src={p}
                        alt={`Place photo ${i + 1}`}
                        className="w-full h-24 object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemovePhoto(i);
                        }}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-90"
                        aria-label="Remove photo"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mb-2">Add more below</p>
              </div>
            )}
            <div className="space-y-2">
                {/* Always show both options - no dropdown needed */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleTakePhoto();
                  }}
                  className="w-full py-3 px-4 rounded-lg border-2 border-dashed border-primary-orange text-primary-orange text-sm font-medium hover:bg-primary-orange/5 transition-colors flex items-center gap-3"
                >
                  <span className="text-lg">📷</span>
                  <div className="text-left flex-1">
                    <div className="font-medium">Take a photo</div>
                    <div className="text-xs text-gray-500">Use camera</div>
                  </div>
                </button>
                
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handlePickPhoto();
                  }}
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
        </div>

        {/* Fixed Bottom Actions */}
        <div className="px-6 pb-6 pt-4 border-t border-gray-200 flex-shrink-0 flex gap-3 bg-white">
          <button
            onClick={handleClose}
            className="flex-1 py-3 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className={`flex-1 py-3 rounded-lg text-white text-sm font-medium transition-colors ${
              hasChanges
                ? 'bg-primary-orange hover:bg-opacity-90'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default OptionalActionsSheet;
