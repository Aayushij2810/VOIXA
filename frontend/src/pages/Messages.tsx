import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { authService } from '../services/authService';
import { API_URL } from '../config/api';

interface User {
  id: number;
  username: string;
  email?: string;
}

interface Chat {
  id: string;
  user: User;
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount: number;
}

interface FriendRequest {
  id: string;
  fromUser: User;
  toUser: User;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
}

interface SearchUser extends User {
  is_me?: boolean;
}

/** Build headers for authenticated API requests (backend uses Token auth) */
function authHeaders(): Record<string, string> {
  const token = authService.getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Token ${token}`;
  return headers;
}

const Messages = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const [activeTab, setActiveTab] = useState<'chats' | 'friends'>('chats');
  const [chats, setChats] = useState<Chat[]>([]);
  const [friends, setFriends] = useState<User[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [requestsSent, setRequestsSent] = useState<FriendRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'chats') {
        await loadChats();
      } else if (activeTab === 'friends') {
        await loadFriends();
        await loadFriendRequests();
        await loadRequestsSent();
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChats = async () => {
    try {
      const response = await fetch(`${API_URL}/messages/chats/`, {
        headers: authHeaders(),
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setChats(data.chats || []);
      }
    } catch (error) {
      console.error('Error loading chats:', error);
    }
  };

  const loadFriends = async () => {
    try {
      const response = await fetch(`${API_URL}/friends/`, {
        headers: authHeaders(),
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setFriends(data.friends || []);
      }
    } catch (error) {
      console.error('Error loading friends:', error);
    }
  };

  const loadFriendRequests = async () => {
    try {
      const response = await fetch(`${API_URL}/friends/requests/`, {
        headers: authHeaders(),
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        const raw = data.requests || [];
        setFriendRequests(raw.map((r: any) => ({
          id: r.id,
          fromUser: r.from_user || r.fromUser,
          toUser: r.to_user || r.toUser,
          status: r.status,
          createdAt: r.created_at ? new Date(r.created_at) : new Date(),
        })));
      }
    } catch (error) {
      console.error('Error loading friend requests:', error);
    }
  };

  const loadRequestsSent = async () => {
    try {
      const response = await fetch(`${API_URL}/friends/requests/sent/`, {
        headers: authHeaders(),
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        const raw = data.requests || [];
        setRequestsSent(raw.map((r: any) => ({
          id: r.id,
          fromUser: r.from_user || r.fromUser,
          toUser: r.to_user || r.toUser,
          status: r.status,
          createdAt: r.created_at ? new Date(r.created_at) : new Date(),
        })));
      }
    } catch (error) {
      console.error('Error loading requests sent:', error);
    }
  };


  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setSearchAttempted(false);
      setSearchError(null);
      return;
    }

    setSearchLoading(true);
    setSearchAttempted(true);
    setSearchError(null);
    try {
      const response = await fetch(`${API_URL}/users/search/?username=${encodeURIComponent(query.trim())}`, {
        method: 'GET',
        headers: authHeaders(),
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data.results) ? data.results : (data.users || []);
        setSearchResults(list);
      } else if (response.status === 401) {
        setSearchResults([]);
        setSearchError('Please log in to search for users.');
      } else {
        setSearchResults([]);
        setSearchError('Search failed. Try again.');
      }
    } catch (error) {
      console.error('Error searching users:', error);
      setSearchResults([]);
      setSearchError('Could not reach server. Check your connection and that the backend is running.');
    } finally {
      setSearchLoading(false);
    }
  };

  const sendFriendRequest = async (userId: number) => {
    try {
      const response = await fetch(`${API_URL}/friends/request/`, {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'include',
        body: JSON.stringify({ to_user_id: userId }),
      });

      if (response.ok) {
        alert('Friend request sent!');
        loadFriendRequests();
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to send friend request');
      }
    } catch (error) {
      console.error('Error sending friend request:', error);
      alert('Failed to send friend request');
    }
  };

  const acceptFriendRequest = async (requestId: string) => {
    try {
      const response = await fetch(`${API_URL}/friends/accept/${requestId}/`, {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'include',
      });

      if (response.ok) {
        loadFriends();
        loadFriendRequests();
      }
    } catch (error) {
      console.error('Error accepting friend request:', error);
    }
  };


  // Search as you type (after a short delay) – works from 1 letter
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      setSearchAttempted(false);
      setSearchError(null);
      return;
    }
    const t = setTimeout(() => {
      searchUsers(q);
    }, 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-off-white flex flex-col pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => setActiveTab('chats')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'chats'
                ? 'text-primary-orange border-b-2 border-primary-orange'
                : 'text-gray-600'
            }`}
          >
            Chats
          </button>
          <button
            onClick={() => setActiveTab('friends')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'friends'
                ? 'text-primary-orange border-b-2 border-primary-orange'
                : 'text-gray-600'
            }`}
          >
            Friends
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'chats' && (
          <div className="p-4">
            {chats.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="text-6xl mb-4">💬</div>
                <p className="text-medium-gray text-center mb-2">No chats yet</p>
                <p className="text-sm text-gray-400 text-center">
                  Start a conversation with your friends!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {chats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => navigate(`/chat/${chat.user.id}`)}
                    className="w-full bg-white rounded-lg p-4 shadow-sm border border-gray-100 text-left hover:bg-gray-50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary-orange/20 flex items-center justify-center">
                          <span className="text-xl">👤</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{chat.user.username}</h3>
                          {chat.lastMessage && (
                            <p className="text-sm text-gray-500 truncate max-w-xs">
                              {chat.lastMessage}
                            </p>
                          )}
                        </div>
                      </div>
                      {chat.unreadCount > 0 && (
                        <span className="bg-primary-orange text-white text-xs rounded-full px-2 py-1">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'friends' && (
          <div className="p-4">
            {/* Search Users – suggestions as you type (1+ letters) */}
            <div className="mb-4">
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) searchUsers(searchQuery.trim());
                }}
              >
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchQuery.trim()) {
                        e.preventDefault();
                        searchUsers(searchQuery.trim());
                      }
                    }}
                    placeholder="Search by username..."
                    className="w-full px-4 py-2.5 pl-10 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-orange/20 focus:border-primary-orange"
                    autoComplete="off"
                  />
                  <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <button
                  type="submit"
                  disabled={!searchQuery.trim() || searchLoading}
                  className="px-4 py-2.5 rounded-lg bg-primary-orange text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Search
                </button>
              </form>

              {/* One box: show as soon as they type – loading, results, or empty */}
              {searchQuery.trim() && (
                <div className="mt-2 bg-white rounded-lg shadow-sm border border-gray-200 min-h-[72px] overflow-hidden">
                  {searchLoading ? (
                    <div className="py-6 text-center text-gray-500 text-sm">Searching...</div>
                  ) : searchAttempted ? (
                    searchResults.length > 0 ? (
                      <div className="divide-y divide-gray-100">
                        {searchResults.map((user) => (
                          <div
                            key={`${user.id}-${(user as SearchUser).is_me ? 'me' : ''}`}
                            className="p-3 flex items-center justify-between"
                          >
                            <button
                              type="button"
                              onClick={() => !(user as SearchUser).is_me && navigate(`/user/${user.id}`)}
                              className="flex items-center gap-3 flex-1 min-w-0 text-left"
                            >
                              <div className="w-10 h-10 rounded-full bg-primary-orange/20 flex items-center justify-center flex-shrink-0">
                                <span className="text-lg">👤</span>
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-gray-900 truncate">{user.username}</p>
                                {(user as SearchUser).is_me ? (
                                  <p className="text-xs text-primary-orange font-medium">That&apos;s you</p>
                                ) : user.email ? (
                                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                ) : null}
                              </div>
                            </button>
                            {(user as SearchUser).is_me ? (
                              <span className="text-xs text-gray-400 px-2 flex-shrink-0">You</span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); sendFriendRequest(user.id); }}
                                className="px-4 py-2 bg-primary-orange text-white rounded-lg text-sm font-medium hover:bg-opacity-90 flex-shrink-0"
                              >
                                Add Friend
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center text-gray-700 text-sm min-h-[60px] flex flex-col justify-center">
                        {searchError ? (
                          <p className="text-amber-700">{searchError}</p>
                        ) : currentUser && searchQuery.trim().toLowerCase() === currentUser.username.toLowerCase() ? (
                          <>
                            <p className="font-medium">That&apos;s you!</p>
                            <p className="text-gray-500 mt-1">Search for another username to add friends.</p>
                          </>
                        ) : (
                          <p>No users found for &quot;{searchQuery.trim()}&quot;</p>
                        )}
                      </div>
                    )
                  ) : (
                    <div className="py-4 text-center text-gray-500 text-sm">Type a few letters or full username – suggestions appear here</div>
                  )}
                </div>
              )}
            </div>

            {/* Requests you sent */}
            {requestsSent.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Requests you sent</h3>
                <div className="space-y-2">
                  {requestsSent.map((request) => {
                    const user = request.toUser;
                    return (
                      <div
                        key={request.id}
                        className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 flex items-center justify-between"
                      >
                        <button
                          type="button"
                          onClick={() => navigate(`/user/${user.id}`)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left"
                        >
                          <div className="w-10 h-10 rounded-full bg-primary-orange/20 flex items-center justify-center">
                            <span className="text-lg">👤</span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.username}</p>
                            <p className="text-xs text-gray-500">Pending</p>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Friend Requests (received) */}
            {friendRequests.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Friend Requests</h3>
                <div className="space-y-2">
                  {friendRequests.map((request) => (
                    <div
                      key={request.id}
                      className="bg-white rounded-lg p-4 shadow-sm border border-gray-100"
                    >
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => navigate(`/user/${request.fromUser.id}`)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left"
                        >
                          <div className="w-10 h-10 rounded-full bg-primary-orange/20 flex items-center justify-center">
                            <span className="text-lg">👤</span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{request.fromUser.username}</p>
                            <p className="text-xs text-gray-500">Wants to be friends</p>
                          </div>
                        </button>
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => acceptFriendRequest(request.id)}
                            className="px-3 py-1 bg-primary-orange text-white rounded text-sm"
                          >
                            Accept
                          </button>
                          <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm">
                            Decline
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Friends List */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Your Friends</h3>
              {friends.length === 0 ? (
                <div className="bg-white rounded-lg p-6 text-center">
                  <p className="text-medium-gray">No friends yet</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Search for users and send friend requests!
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {friends.map((friend) => (
                    <div
                      key={friend.id}
                      className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 flex items-center justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => navigate(`/user/${friend.id}`)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary-orange/20 flex items-center justify-center">
                          <span className="text-lg">👤</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{friend.username}</p>
                          {friend.email && (
                            <p className="text-xs text-gray-500">{friend.email}</p>
                          )}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/chat/${friend.id}`)}
                        className="px-3 py-1.5 bg-primary-orange text-white rounded-lg text-sm font-medium flex-shrink-0"
                      >
                        Message
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default Messages;
