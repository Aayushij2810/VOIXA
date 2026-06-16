import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { authService } from '../services/authService';
import { API_URL } from '../config/api';

const Settings = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    email: '',
    defaultSaveMode: 'private',
    publicReviewToggle: 'ask',
    photoVisibility: 'private',
    notifications: {
      friendRequest: true,
      sharedPlace: true,
      smeOffers: false,
      weeklyRecap: true,
    },
    discovery: {
      friendSuggestions: true,
      nearbyPlaces: true,
      categories: [] as string[],
    },
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/settings/`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setSettings({ ...settings, ...data });
      } else {
        // Load current user email
        const userResponse = await fetch(`${API_URL}/auth/me/`, {
          credentials: 'include',
        });
        if (userResponse.ok) {
          const userData = await userResponse.json();
          setSettings({ ...settings, email: userData.email || '' });
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/settings/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        alert('Settings saved successfully!');
      } else {
        alert('Failed to save settings');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    const oldPassword = prompt('Enter current password:');
    if (!oldPassword) return;

    const newPassword = prompt('Enter new password:');
    if (!newPassword || newPassword.length < 3) {
      alert('Password must be at least 3 characters');
      return;
    }

    const confirmPassword = prompt('Confirm new password:');
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/change-password/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert('Password changed successfully!');
      } else {
        alert(data.message || 'Failed to change password');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      alert('Please enter your password to confirm');
      return;
    }

    // Use window.confirm explicitly to avoid ESLint error
    const confirmed = window.confirm('Are you sure you want to delete your account? This action cannot be undone.');
    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/delete-account/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ password: deletePassword }),
      });

      const data = await response.json();
      if (response.ok) {
        alert('Account deleted successfully');
        authService.logout();
        navigate('/login');
      } else {
        alert(data.message || 'Failed to delete account');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  const categories = ['Cafés', 'Gyms', 'Bars', 'Tourist Places', 'Restaurants'];

  return (
    <div className="min-h-screen bg-off-white flex flex-col pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between">
        <button onClick={() => navigate('/profile')} className="text-gray-600">
          ← Back
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
        <button
          onClick={handleSave}
          disabled={isLoading}
          className="text-primary-orange font-medium disabled:opacity-50"
        >
          Save
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Account Settings */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4 mx-4 mt-4">
          <h3 className="font-semibold text-gray-900 mb-4">Account Settings</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              />
            </div>
            <button
              onClick={handleChangePassword}
              className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-900"
            >
              Change Password
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full text-left px-4 py-3 rounded-lg hover:bg-red-50 text-red-500"
            >
              Delete Account
            </button>
          </div>
        </div>

        {/* Privacy & Data */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4 mx-4">
          <h3 className="font-semibold text-gray-900 mb-4">Privacy & Data</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default save mode
              </label>
              <select
                value={settings.defaultSaveMode}
                onChange={(e) => setSettings({ ...settings, defaultSaveMode: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              >
                <option value="private">Private by default (Recommended)</option>
                <option value="public">Public</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Public review toggle
              </label>
              <select
                value={settings.publicReviewToggle}
                onChange={(e) => setSettings({ ...settings, publicReviewToggle: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              >
                <option value="ask">Ask every time</option>
                <option value="always">Always ask</option>
                <option value="never">Never ask</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Photo visibility
              </label>
              <select
                value={settings.photoVisibility}
                onChange={(e) => setSettings({ ...settings, photoVisibility: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              >
                <option value="private">Private by default</option>
                <option value="public">Public</option>
              </select>
            </div>

            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-900">
                <strong>Data Usage Transparency:</strong> Your data is never sold. We use your information only to improve your experience.
              </p>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4 mx-4">
          <h3 className="font-semibold text-gray-900 mb-4">Notifications</h3>
          <div className="space-y-3">
            {[
              { key: 'friendRequest', label: 'New friend request' },
              { key: 'sharedPlace', label: 'Someone saved your shared place' },
              { key: 'smeOffers', label: 'SME offers (opt-in only)' },
              { key: 'weeklyRecap', label: 'Weekly memory recap' },
            ].map((notif) => (
              <label key={notif.key} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                <span className="text-gray-900">{notif.label}</span>
                <input
                  type="checkbox"
                  checked={settings.notifications[notif.key as keyof typeof settings.notifications]}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: {
                        ...settings.notifications,
                        [notif.key]: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 text-primary-orange rounded"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Discovery & Recommendations */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4 mx-4">
          <h3 className="font-semibold text-gray-900 mb-4">Discovery & Recommendations</h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
              <span className="text-gray-900">Enable friend-based suggestions</span>
              <input
                type="checkbox"
                checked={settings.discovery.friendSuggestions}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    discovery: { ...settings.discovery, friendSuggestions: e.target.checked },
                  })
                }
                className="w-5 h-5 text-primary-orange rounded"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
              <span className="text-gray-900">Enable nearby places (manual refresh)</span>
              <input
                type="checkbox"
                checked={settings.discovery.nearbyPlaces}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    discovery: { ...settings.discovery, nearbyPlaces: e.target.checked },
                  })
                }
                className="w-5 h-5 text-primary-orange rounded"
              />
            </label>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by category
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      const newCategories = settings.discovery.categories.includes(cat)
                        ? settings.discovery.categories.filter(c => c !== cat)
                        : [...settings.discovery.categories, cat];
                      setSettings({
                        ...settings,
                        discovery: { ...settings.discovery, categories: newCategories },
                      });
                    }}
                    className={`px-3 py-1 rounded-full text-sm ${
                      settings.discovery.categories.includes(cat)
                        ? 'bg-primary-orange text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Legal & Support */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4 mx-4">
          <h3 className="font-semibold text-gray-900 mb-4">Legal & Support</h3>
          <div className="space-y-2">
            <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-900">
              Terms & Conditions
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-900">
              Privacy Policy
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-900">
              Contact Support
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 text-gray-900">
              About VOIXA
            </button>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Account</h3>
            <p className="text-sm text-gray-600 mb-4">
              This action cannot be undone. Please enter your password to confirm.
            </p>
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeletePassword('');
                }}
                className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="flex-1 py-2 bg-red-500 text-white rounded-lg font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default Settings;
