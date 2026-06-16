import { useState, useEffect } from 'react';
import { CreatePlacePayload } from '../types/place';

interface PlaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreatePlacePayload) => void;
  latitude: number;
  longitude: number;
  initialNote?: string;
}

const PlaceModal: React.FC<PlaceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  latitude,
  longitude,
  initialNote = '',
}) => {
  const [note, setNote] = useState(initialNote);
  const [placeName, setPlaceName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNote(initialNote);
      setPlaceName('');
    }
  }, [isOpen, initialNote]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      latitude,
      longitude,
      name: placeName.trim() || undefined,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
      <div className="bg-white rounded-t-2xl w-full max-w-md p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Save Place</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Place Name (optional)
            </label>
            <input
              type="text"
              value={placeName}
              onChange={(e) => setPlaceName(e.target.value)}
              placeholder="e.g., Coffee Shop, Park, Restaurant"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Note (optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note about this place..."
              rows={3}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange resize-none"
            />
          </div>

          <div className="text-xs text-gray-500">
            Location: {latitude.toFixed(6)}, {longitude.toFixed(6)}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-lg bg-primary-orange text-white font-medium hover:bg-opacity-90"
            >
              Save Place
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlaceModal;

