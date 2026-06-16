import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { authService } from '../services/authService';
import { placeService } from '../services/placeService';
import { API_URL } from '../config/api';
import { Place } from '../types/place';

interface User {
  id: number;
  username: string;
  email?: string;
}

function authHeaders(): Record<string, string> {
  const token = authService.getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Token ${token}`;
  return headers;
}

const Profile = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const [profileData, setProfileData] = useState<{ display_name?: string; bio?: string; location?: string; profile_photo?: string } | null>(null);
  const [savedPlacesCount, setSavedPlacesCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [showSavedPlaces, setShowSavedPlaces] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [savedPlaces, setSavedPlaces] = useState<Place[]>([]);
  const [followers, setFollowers] = useState<User[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const [selectedItem, setSelectedItem] = useState<{ type: 'place' | 'follower' | 'following'; id: string | number } | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    loadCounts();
    loadProfileData();
    const handleFocus = () => {
      loadCounts();
      loadProfileData();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const loadProfileData = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/me/`, {
        credentials: 'include',
        headers: authHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        const user = data.user || data;
        setProfileData({
          display_name: user.display_name || user.first_name,
          bio: user.bio,
          location: user.location,
          profile_photo: user.profile_photo,
        });
      }
    } catch (e) {
      console.error('Error loading profile:', e);
    }
  };

  const loadCounts = async () => {
    const places = await placeService.getAllPlaces();
    setSavedPlacesCount(places.length);

    try {
      const friendsResponse = await fetch(`${API_URL}/friends/`, {
        credentials: 'include',
        headers: authHeaders(),
      });
      if (friendsResponse.ok) {
        const friendsData = await friendsResponse.json();
        setFollowingCount(friendsData.friends?.length || 0);
        setFollowing(friendsData.friends || []);
      }
    } catch (error) {
      console.error('Error loading friends:', error);
    }
  };

  const loadSavedPlaces = async () => {
    const places = await placeService.getAllPlaces();
    setSavedPlaces(places);
    setShowSavedPlaces(true);
  };

  const loadFollowers = async () => {
    try {
      const response = await fetch(`${API_URL}/friends/followers/`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setFollowers(data.followers || []);
        setFollowersCount(data.followers?.length || 0);
        setShowFollowers(true);
      }
    } catch (error) {
      console.error('Error loading followers:', error);
    }
  };

  const loadFollowing = async () => {
    try {
      const response = await fetch(`${API_URL}/friends/`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setFollowing(data.friends || []);
        setFollowingCount(data.friends?.length || 0);
        setShowFollowing(true);
      }
    } catch (error) {
      console.error('Error loading following:', error);
    }
  };

  const handleEditProfile = () => {
    navigate('/edit-profile');
  };

  const handleSettings = () => {
    navigate('/settings');
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      placeService.invalidateCache();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/login');
    }
  };

  const handleMenuAction = async (action: string) => {
    if (!selectedItem) return;

    try {
      if (selectedItem.type === 'place') {
        if (action === 'remove') {
          await placeService.deletePlace(String(selectedItem.id));
          await loadSavedPlaces();
          loadCounts();
          setShowMenu(false);
          setSelectedItem(null);
        } else if (action === 'edit') {
          const placeId = String(selectedItem.id);
          setShowMenu(false);
          setShowSavedPlaces(false);
          setSelectedItem(null);
          navigate(`/place/${placeId}/edit`);
        }
      } else if (selectedItem.type === 'follower' || selectedItem.type === 'following') {
        if (action === 'message') {
          setShowMenu(false);
          setShowFollowers(false);
          setShowFollowing(false);
          setSelectedItem(null);
          navigate(`/chat/${selectedItem.id}`);
        } else if (action === 'remove') {
          // Remove friend/unfollow
          await fetch(`${API_URL}/friends/remove/${selectedItem.id}/`, {
            method: 'POST',
            credentials: 'include',
          });
          loadFollowers();
          loadFollowing();
          loadCounts();
          setShowMenu(false);
          setSelectedItem(null);
        } else if (action === 'profile') {
          setShowMenu(false);
          setShowFollowers(false);
          setShowFollowing(false);
          setSelectedItem(null);
          navigate(`/user/${selectedItem.id}`);
        }
      }
    } catch (error) {
      console.error('Error performing action:', error);
      setShowMenu(false);
      setSelectedItem(null);
    }
  };

  return (
    <div className="min-h-screen bg-off-white flex flex-col pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Profile</h1>
      </div>

      {/* Profile Content */}
      <div className="flex-1 p-6">
        {/* Profile Photo & name (from auth/me so edits show) */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-24 h-24 rounded-full bg-medium-gray/20 flex items-center justify-center mb-4 overflow-hidden">
            {profileData?.profile_photo ? (
              <img src={profileData.profile_photo} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl text-medium-gray">👤</span>
            )}
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-1">
            {profileData?.display_name || currentUser?.username || 'User'}
          </h2>
          <p className="text-medium-gray text-sm">@{currentUser?.username || 'user'}</p>
          {profileData?.bio && (
            <p className="text-gray-600 text-sm mt-2 text-center max-w-sm">{profileData.bio}</p>
          )}
          {profileData?.location && (
            <p className="text-medium-gray text-xs mt-1">📍 {profileData.location}</p>
          )}
          {currentUser?.email && (
            <p className="text-medium-gray text-xs mt-1">{currentUser.email}</p>
          )}
        </div>

        {/* Stats - Clickable */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-around">
            <button
              onClick={loadSavedPlaces}
              className="text-center flex-1 hover:opacity-70 transition-opacity"
            >
              <p className="text-2xl font-bold text-gray-900">{savedPlacesCount}</p>
              <p className="text-sm text-medium-gray mt-1">Saved Places</p>
            </button>
            <button
              onClick={loadFollowers}
              className="text-center flex-1 hover:opacity-70 transition-opacity"
            >
              <p className="text-2xl font-bold text-gray-900">{followersCount}</p>
              <p className="text-sm text-medium-gray mt-1">Followers</p>
            </button>
            <button
              onClick={loadFollowing}
              className="text-center flex-1 hover:opacity-70 transition-opacity"
            >
              <p className="text-2xl font-bold text-gray-900">{followingCount}</p>
              <p className="text-sm text-medium-gray mt-1">Following</p>
            </button>
          </div>
        </div>

        {/* Settings/Options */}
        <div className="space-y-2">
          <button
            onClick={handleEditProfile}
            className="w-full bg-white rounded-lg p-4 text-left shadow-sm hover:bg-gray-50 active:bg-gray-100 transition-colors"
          >
            <span className="text-gray-900 font-medium">Edit Profile</span>
          </button>
          <button
            onClick={handleSettings}
            className="w-full bg-white rounded-lg p-4 text-left shadow-sm hover:bg-gray-50 active:bg-gray-100 transition-colors"
          >
            <span className="text-gray-900 font-medium">Settings</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full bg-white rounded-lg p-4 text-left shadow-sm border border-red-200 hover:bg-red-50 active:bg-red-100 transition-colors"
          >
            <span className="text-red-500 font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Saved Places Modal */}
      {showSavedPlaces && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white rounded-t-2xl w-full max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Saved Places</h3>
              <button
                onClick={() => setShowSavedPlaces(false)}
                className="text-gray-500 text-xl"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {savedPlaces.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No saved places yet</div>
              ) : (
                <div className="space-y-3">
                  {savedPlaces.map((place) => (
                    <div
                      key={place.id}
                      className="bg-gray-50 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 truncate">
                          {place.name && place.name.trim() ? place.name : 'Unnamed Place'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {place.timestamp.toLocaleDateString()}
                        </p>
                        {place.review && (
                          <p className="text-xs text-gray-400 mt-1 truncate">
                            {place.review}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setSelectedItem({ type: 'place', id: place.id });
                          setShowMenu(true);
                        }}
                        className="text-gray-500 text-xl px-2"
                      >
                        ⋮
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Followers Modal */}
      {showFollowers && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white rounded-t-2xl w-full max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Followers</h3>
              <button
                onClick={() => setShowFollowers(false)}
                className="text-gray-500 text-xl"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {followers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No followers yet</div>
              ) : (
                <div className="space-y-3">
                  {followers.map((user) => (
                    <div
                      key={user.id}
                      className="bg-gray-50 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 rounded-full bg-primary-orange/20 flex items-center justify-center">
                          <span className="text-lg">👤</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{user.username}</h4>
                          {user.email && (
                            <p className="text-sm text-gray-500">{user.email}</p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedItem({ type: 'follower', id: user.id });
                          setShowMenu(true);
                        }}
                        className="text-gray-500 text-xl px-2"
                      >
                        ⋮
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Following Modal */}
      {showFollowing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white rounded-t-2xl w-full max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Following</h3>
              <button
                onClick={() => setShowFollowing(false)}
                className="text-gray-500 text-xl"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {following.length === 0 ? (
                <div className="text-center py-8 text-gray-500">Not following anyone yet</div>
              ) : (
                <div className="space-y-3">
                  {following.map((user) => (
                    <div
                      key={user.id}
                      className="bg-gray-50 rounded-lg p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 rounded-full bg-primary-orange/20 flex items-center justify-center">
                          <span className="text-lg">👤</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{user.username}</h4>
                          {user.email && (
                            <p className="text-sm text-gray-500">{user.email}</p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedItem({ type: 'following', id: user.id });
                          setShowMenu(true);
                        }}
                        className="text-gray-500 text-xl px-2"
                      >
                        ⋮
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3-Dot Menu Modal */}
      {showMenu && selectedItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-4 w-full max-w-sm">
            <h4 className="font-semibold text-gray-900 mb-4">Options</h4>
            <div className="space-y-2">
              {selectedItem.type === 'place' && (
                <>
                  <button
                    onClick={() => handleMenuAction('edit')}
                    className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-900"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleMenuAction('remove')}
                    className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-red-500"
                  >
                    Remove
                  </button>
                </>
              )}
              {(selectedItem.type === 'follower' || selectedItem.type === 'following') && (
                <>
                  <button
                    onClick={() => handleMenuAction('message')}
                    className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-900"
                  >
                    Message
                  </button>
                  <button
                    onClick={() => handleMenuAction('profile')}
                    className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-900"
                  >
                    See Profile
                  </button>
                  <button
                    onClick={() => handleMenuAction('remove')}
                    className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-red-500"
                  >
                    Remove
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  setShowMenu(false);
                  setSelectedItem(null);
                }}
                className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-500 mt-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default Profile;
