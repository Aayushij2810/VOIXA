import React, { useState, useEffect } from 'react';
import { Place } from '../types/place';
import { placeService } from '../services/placeService';

interface PlaceDetailSheetProps {
  isOpen: boolean;
  onClose: () => void;
  place: Place | null;
  onPlaceUpdated?: () => void;
}

const PlaceDetailSheet: React.FC<PlaceDetailSheetProps> = ({
  isOpen,
  onClose,
  place,
  onPlaceUpdated,
}) => {
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [editedNote, setEditedNote] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Initialize edited note when place changes (hooks must be called before early return)
  useEffect(() => {
    if (place) {
      setEditedNote(place.note || '');
    }
  }, [place]);

  if (!isOpen || !place) return null;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/30 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      {/* Bottom Sheet */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out pointer-events-auto max-h-[70vh] overflow-y-auto ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
        </div>

        {/* Content */}
        <div className="px-6 pb-8">
          {/* Place Name or Default */}
          <h2 className="text-2xl font-light text-gray-900 mb-2">
            {place.name || 'Saved Place'}
          </h2>

          {/* Date */}
          <p className="text-sm text-medium-gray mb-6">
            {formatDate(place.timestamp)}
          </p>

          {/* Photos */}
          {((place.photos && place.photos.length > 0) || place.photo) && (
            <div className="mb-6">
              {place.photos && place.photos.length > 0 ? (
                <div className="flex gap-2 overflow-x-auto pb-1 -mx-1">
                  {place.photos.map((p, i) => (
                    <img
                      key={i}
                      src={p}
                      alt={`${place.name || 'Place'} ${i + 1}`}
                      className="flex-shrink-0 w-40 h-28 object-cover rounded-lg"
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg overflow-hidden">
                  <img
                    src={place.photo!}
                    alt={place.name || 'Place photo'}
                    className="w-full h-48 object-cover"
                  />
                </div>
              )}
            </div>
          )}

          {/* Note */}
          <div className="mb-6">
            {isEditingNote ? (
              <div>
                <textarea
                  value={editedNote}
                  onChange={(e) => setEditedNote(e.target.value)}
                  placeholder="Add a note..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-orange/20 focus:border-primary-orange resize-none text-gray-900 placeholder-gray-400"
                  autoFocus
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={async () => {
                      if (place) {
                        await placeService.updatePlace(place.id, { note: editedNote.trim() || undefined });
                        onPlaceUpdated?.();
                        setIsEditingNote(false);
                      }
                    }}
                    className="flex-1 py-2 px-4 rounded-lg bg-primary-orange text-white text-sm font-medium hover:bg-opacity-90"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditedNote(place.note || '');
                      setIsEditingNote(false);
                    }}
                    className="flex-1 py-2 px-4 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {place.note ? (
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap mb-2">
                    {place.note}
                  </p>
                ) : (
                  <p className="text-medium-gray italic text-sm mb-2">No note</p>
                )}
                <button
                  onClick={() => setIsEditingNote(true)}
                  className="text-sm text-primary-orange font-medium hover:underline"
                >
                  {place.note ? 'Edit note' : 'Add note'}
                </button>
              </div>
            )}
          </div>

          {/* Privacy Status */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <span className="text-xs text-medium-gray">Privacy:</span>
              <span className={`text-xs font-medium ${
                place.isPrivate ? 'text-primary-orange' : 'text-blue-600'
              }`}>
                {place.isPrivate ? 'Private' : 'Shared'}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-gray-100 space-y-2">
            {/* Privacy Toggle (if implemented) */}
            <button
              onClick={async () => {
                if (place) {
                  await placeService.updatePlace(place.id, { isPrivate: !place.isPrivate });
                  onPlaceUpdated?.();
                }
              }}
              className="w-full py-2 px-4 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 text-left"
            >
              {place.isPrivate ? '🔒 Private' : '👥 Shared'}
            </button>

            {/* Delete Button */}
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full py-2 px-4 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50"
              >
                Delete place
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 text-center">Delete this place?</p>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      if (place) {
                        await placeService.deletePlace(place.id);
                        onPlaceUpdated?.();
                        onClose();
                      }
                    }}
                    className="flex-1 py-2 px-4 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 py-2 px-4 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="mt-4 w-full py-3 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceDetailSheet;

