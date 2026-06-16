import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { authService } from '../services/authService';
import { API_URL } from '../config/api';
import { Camera, CameraResultType } from '@capacitor/camera';

function authHeaders(): Record<string, string> {
  const token = authService.getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Token ${token}`;
  return headers;
}

const EditProfile = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'friends' | 'private'>('public');
  const [placesVisibility, setPlacesVisibility] = useState<'everyone' | 'friends' | 'only_me'>('only_me');
  const [interests, setInterests] = useState<string[]>([]);
  const [discoveryStyle, setDiscoveryStyle] = useState<'quiet' | 'popular' | 'friends'>('quiet');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const availableInterests = [
    'Cafés', 'Gyms', 'Bars', 'Travel', 'Wellness', 'Restaurants',
    'Tourist Places', 'Nightlife', 'Parks', 'Museums', 'Shopping'
  ];

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/me/`, {
        credentials: 'include',
        headers: authHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        const user = data.user || data;
        setDisplayName(user.display_name || user.first_name || '');
        setUsername(user.username || '');
        setBio(user.bio || '');
        setLocation(user.location || '');
        setProfileVisibility(user.profile_visibility || 'public');
        setPlacesVisibility(user.places_visibility || 'only_me');
        setInterests(user.interests || []);
        setDiscoveryStyle(user.discovery_style || 'quiet');
        if (user.profile_photo) {
          setProfilePhoto(user.profile_photo);
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handlePhotoUpload = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
      });

      if (image.dataUrl) {
        setProfilePhoto(image.dataUrl);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
    }
  };

  const toggleInterest = (interest: string) => {
    setInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleSave = async () => {
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/auth/update-profile/`, {
        method: 'PUT',
        headers: authHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          display_name: displayName,
          username,
          bio,
          location,
          profile_visibility: profileVisibility,
          places_visibility: placesVisibility,
          interests,
          discovery_style: discoveryStyle,
          profile_photo: profilePhoto,
        }),
      });

      let data: { message?: string } = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (response.ok) {
        setSuccess('Profile updated successfully!');
        setTimeout(() => {
          navigate('/profile');
        }, 1500);
      } else {
        setError(data.message || 'Failed to update profile');
      }
    } catch (error: any) {
      setError(error?.message || 'Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-off-white flex flex-col pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <button onClick={() => navigate('/profile')} className="text-gray-600">
          ← Back
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Edit Profile</h1>
        <button
          onClick={handleSave}
          disabled={isLoading}
          className="text-primary-orange font-medium disabled:opacity-50"
        >
          Save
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

        {/* Profile Photo */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-medium-gray/20 flex items-center justify-center overflow-hidden">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl text-medium-gray">👤</span>
              )}
            </div>
            <button
              onClick={handlePhotoUpload}
              className="absolute bottom-0 right-0 bg-primary-orange text-white rounded-full w-8 h-8 flex items-center justify-center text-sm"
            >
              📷
            </button>
          </div>
          <button
            onClick={handlePhotoUpload}
            className="mt-2 text-primary-orange text-sm font-medium"
          >
            Change Photo
          </button>
        </div>

        {/* Essentials */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <h3 className="font-semibold text-gray-900 mb-4">Essentials</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your display name"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Unique handle"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g., Coffee lover | Dublin | Hidden gems"
                rows={3}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location (City)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Dublin"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              />
            </div>
          </div>
        </div>

        {/* Social Visibility Controls */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <h3 className="font-semibold text-gray-900 mb-4">Privacy & Visibility</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profile Visibility
              </label>
              <select
                value={profileVisibility}
                onChange={(e) => setProfileVisibility(e.target.value as any)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              >
                <option value="public">Public</option>
                <option value="friends">Friends Only</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Who can see my saved places
              </label>
              <select
                value={placesVisibility}
                onChange={(e) => setPlacesVisibility(e.target.value as any)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              >
                <option value="everyone">Everyone</option>
                <option value="friends">Friends</option>
                <option value="only_me">Only Me (Default)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Interests */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <h3 className="font-semibold text-gray-900 mb-4">Interests / Tags</h3>
          <div className="flex flex-wrap gap-2">
            {availableInterests.map((interest) => (
              <button
                key={interest}
                onClick={() => toggleInterest(interest)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  interests.includes(interest)
                    ? 'bg-primary-orange text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>

        {/* Discovery Style */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <h3 className="font-semibold text-gray-900 mb-4">Preferred Discovery Style</h3>
          <div className="space-y-2">
            {[
              { value: 'quiet', label: 'Quiet gems' },
              { value: 'popular', label: 'Popular spots' },
              { value: 'friends', label: 'Friends-only recommendations' },
            ].map((style) => (
              <label key={style.value} className="flex items-center p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="discoveryStyle"
                  value={style.value}
                  checked={discoveryStyle === style.value}
                  onChange={(e) => setDiscoveryStyle(e.target.value as any)}
                  className="mr-3"
                />
                <span className="text-gray-900">{style.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isLoading || !username}
          className={`w-full py-3 rounded-lg font-semibold ${
            isLoading || !username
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

export default EditProfile;
