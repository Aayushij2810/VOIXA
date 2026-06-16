import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { authService } from '../services/authService';
import { API_URL } from '../config/api';

interface PlaceItem {
  id: number;
  name?: string;
  photo_url?: string;
  review?: string;
  created_at?: string;
}

interface UserProfileData {
  id: number;
  username: string;
  display_name?: string;
  bio?: string;
  location?: string;
  profile_photo?: string;
  places_count: number;
  followers_count: number;
  following_count: number;
  request_sent: boolean;
  request_received: boolean;
  is_friend: boolean;
  places: PlaceItem[];
}

function authHeaders(): Record<string, string> {
  const token = authService.getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Token ${token}`;
  return headers;
}

const UserProfilePage = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sendingRequest, setSendingRequest] = useState(false);

  useEffect(() => {
    if (userId) loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/users/${userId}/profile/`, {
        headers: authHeaders(),
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.message || 'Could not load profile');
      }
    } catch (e) {
      console.error(e);
      setError('Could not load profile');
    } finally {
      setLoading(false);
    }
  };

  const sendFriendRequest = async () => {
    if (!profile || sendingRequest) return;
    setSendingRequest(true);
    try {
      const response = await fetch(`${API_URL}/friends/request/`, {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'include',
        body: JSON.stringify({ to_user_id: profile.id }),
      });
      if (response.ok) {
        setProfile(prev => prev ? { ...prev, request_sent: true } : null);
      } else {
        const data = await response.json().catch(() => ({}));
        alert(data.message || 'Failed to send request');
      }
    } catch (e) {
      alert('Failed to send request');
    } finally {
      setSendingRequest(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-off-white flex items-center justify-center pb-20">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-off-white flex flex-col items-center justify-center p-6 pb-20">
        <p className="text-gray-700 mb-4">{error || 'User not found'}</p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-primary-orange text-white rounded-lg"
        >
          Back
        </button>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div className="min-h-screen bg-off-white flex flex-col pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-gray-600 font-medium">
          ← Back
        </button>
        <h1 className="text-lg font-semibold text-gray-900">Profile</h1>
        <div className="w-12" />
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Profile card */}
        <div className="bg-white border-b border-gray-200 p-6">
          <div className="flex flex-col items-center text-center">
            {/* Photo */}
            <div className="w-24 h-24 rounded-full bg-primary-orange/20 flex items-center justify-center overflow-hidden mb-3">
              {profile.profile_photo ? (
                <img
                  src={profile.profile_photo}
                  alt={profile.display_name || profile.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl">👤</span>
              )}
            </div>
            <h2 className="text-xl font-semibold text-gray-900">
              {profile.display_name || profile.username}
            </h2>
            <p className="text-gray-500 text-sm">@{profile.username}</p>
            {profile.bio && (
              <p className="text-gray-700 text-sm mt-2 max-w-sm">{profile.bio}</p>
            )}
            {profile.location && (
              <p className="text-gray-500 text-xs mt-1">📍 {profile.location}</p>
            )}

            {/* Actions */}
            {!isOwnProfile && (
              <div className="flex gap-2 mt-4">
                {profile.is_friend ? (
                  <button
                    onClick={() => navigate(`/chat/${profile.id}`)}
                    className="px-4 py-2 bg-primary-orange text-white rounded-lg text-sm font-medium"
                  >
                    Message
                  </button>
                ) : profile.request_sent ? (
                  <span className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg text-sm">
                    Request sent
                  </span>
                ) : profile.request_received ? (
                  <span className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg text-sm">
                    Respond in Friend Requests
                  </span>
                ) : (
                  <button
                    onClick={sendFriendRequest}
                    disabled={sendingRequest}
                    className="px-4 py-2 bg-primary-orange text-white rounded-lg text-sm font-medium disabled:opacity-50"
                  >
                    {sendingRequest ? 'Sending...' : 'Add Friend'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex justify-around text-center">
            <div>
              <p className="text-lg font-semibold text-gray-900">{profile.places_count}</p>
              <p className="text-xs text-gray-500">Places saved</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">{profile.followers_count}</p>
              <p className="text-xs text-gray-500">Followers</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">{profile.following_count}</p>
              <p className="text-xs text-gray-500">Following</p>
            </div>
          </div>
        </div>

        {/* Places & reviews (activities) */}
        {profile.places && profile.places.length > 0 && (
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Places & reviews</h3>
            <div className="space-y-3">
              {profile.places.map((place) => (
                <div
                  key={place.id}
                  className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden"
                >
                  {place.photo_url && (
                    <img
                      src={place.photo_url}
                      alt={place.name || 'Place'}
                      className="w-full h-40 object-cover"
                    />
                  )}
                  <div className="p-3">
                    <p className="font-medium text-gray-900">{place.name || 'Unnamed place'}</p>
                    {place.review && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{place.review}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {profile.places && profile.places.length === 0 && profile.places_count === 0 && (
          <div className="p-6 text-center text-gray-500 text-sm">
            No places or reviews shared yet
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default UserProfilePage;
