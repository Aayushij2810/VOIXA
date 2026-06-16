import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { authService } from '../services/authService';
import { placesService } from '../services/placesService';
import SharedPlaceDetailSheet, {
  SharedPlaceData,
  VenueType,
} from '../components/SharedPlaceDetailSheet';

/** Backend uses Token auth – include in all API requests */
function authHeaders(): Record<string, string> {
  const token = authService.getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Token ${token}`;
  return headers;
}

/** Format message date/time – backend sends created_at (ISO string). */
function formatMessageTime(value: string | undefined): string {
  if (value == null || value === '') return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (msgDate.getTime() === today.getTime()) {
    return timeStr;
  }
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (msgDate.getTime() === yesterday.getTime()) {
    return `Yesterday, ${timeStr}`;
  }
  return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + timeStr;
}

interface Message {
  id: string;
  sender: number;
  receiver: number;
  content: string;
  /** Backend returns created_at (ISO string); we support timestamp for compatibility */
  created_at?: string;
  timestamp?: string;
  placeShared?: {
    id: string;
    name?: string;
    latitude?: string;
    longitude?: string;
    photo_url?: string;
    review?: string;
  };
}

/** Extract place name from shared place content (e.g. "Check out this place: The Brazen Head") */
function extractPlaceNameFromContent(content: string): string | null {
  const match = content.match(/Check out this place:\s*(.+?)(?:\n|$)/i);
  return match ? match[1].trim() : null;
}

/** Extract app review from shared place content (quoted at end, e.g. "\n\n\"Great food!\"") */
function extractReviewFromContent(content: string): string | undefined {
  const match = content.match(/\n\n"([^"]+)"/);
  return match ? match[1].trim() : undefined;
}

/** Map venue type to SharedPlaceDetailSheet VenueType */
function toVenueType(
  type?: string
): VenueType | undefined {
  if (!type) return undefined;
  const t = type.toLowerCase();
  if (t === 'nightclub') return 'club';
  if (['club', 'bar', 'restaurant', 'fun', 'tourist'].includes(t))
    return t as VenueType;
  return undefined;
}

const Chat = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState<{ id: number; username: string; display_name?: string; profile_photo?: string } | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<SharedPlaceData | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (userId) {
      loadChat();
      loadMessages();
    }
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChat = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`${API_URL}/users/${userId}/profile/`, {
        headers: authHeaders(),
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setOtherUser({
          id: data.id,
          username: data.username,
          display_name: data.display_name,
          profile_photo: data.profile_photo,
        });
      }
    } catch (error) {
      console.error('Error loading chat:', error);
    }
  };

  const loadMessages = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`${API_URL}/messages/?user_id=${userId}`, {
        headers: authHeaders(),
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !userId) return;

    try {
      const response = await fetch(`${API_URL}/messages/send/`, {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          receiver_id: parseInt(userId, 10),
          content: newMessage.trim(),
        }),
      });

      if (response.ok) {
        setNewMessage('');
        loadMessages();
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(errorData.message || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const currentUser = authService.getCurrentUser();

  return (
    <div className="min-h-screen bg-off-white flex flex-col">
      {/* Header – tap to view profile */}
      <div className="bg-white shadow-sm p-4 flex items-center gap-3">
        <button onClick={() => navigate('/messages')} className="text-gray-600">
          ←
        </button>
        <button
          onClick={() => userId && navigate(`/user/${userId}`)}
          className="flex-1 flex items-center gap-3 text-left min-w-0"
        >
          <div className="w-10 h-10 rounded-full bg-primary-orange/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {otherUser?.profile_photo ? (
              <img src={otherUser.profile_photo} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg">👤</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-gray-900 truncate">
              {otherUser?.display_name || otherUser?.username || 'Loading...'}
            </h2>
            {otherUser?.username && (
              <p className="text-xs text-gray-500 truncate">@{otherUser.username}</p>
            )}
          </div>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-6xl mb-4">💬</div>
            <p className="text-medium-gray text-center">No messages yet</p>
            <p className="text-sm text-gray-400 text-center mt-1">
              Start the conversation!
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const senderId =
              typeof message.sender === 'object' &&
              message.sender &&
              'id' in message.sender
                ? (message.sender as { id: number }).id
                : message.sender;
            const senderUsername =
              typeof message.sender === 'object' &&
              message.sender &&
              'username' in message.sender
                ? (message.sender as { username: string }).username
                : undefined;
            const isOwn = senderId === currentUser?.id;
            const placeData = message.placeShared || (message as any).place_shared;
            const isSharedPlace =
              !!placeData ||
              (message.content.includes('📍') &&
                message.content.includes('Check out this place:'));

            const handlePlaceClick = () => {
              if (placeData) {
                setSelectedPlace({
                  id: String(placeData.id),
                  name: placeData.name || 'Place',
                  latitude: placeData.latitude
                    ? parseFloat(placeData.latitude)
                    : undefined,
                  longitude: placeData.longitude
                    ? parseFloat(placeData.longitude)
                    : undefined,
                  photo: placeData.photo_url ?? placeData.photo,
                  review: placeData.review,
                  sharerName: isOwn ? undefined : senderUsername,
                });
                  } else if (message.content.includes('Check out this place:')) {
                const placeName = extractPlaceNameFromContent(message.content);
                const review = extractReviewFromContent(message.content);
                if (placeName) {
                  const venue = placesService.getVenueByName(placeName);
                  if (venue) {
                    setSelectedPlace({
                      id: venue.id,
                      name: venue.name,
                      address: venue.address,
                      latitude: venue.latitude,
                      longitude: venue.longitude,
                      photo: venue.photoUrl,
                      cuisine: venue.cuisine,
                      needsTickets: venue.needsTickets,
                      rating: venue.rating,
                      priceLevel: venue.priceLevel,
                      venueType: toVenueType(venue.type),
                      review,
                      sharerName: isOwn ? undefined : senderUsername,
                    });
                  } else {
                    setSelectedPlace({
                      name: placeName,
                      review,
                      sharerName: isOwn ? undefined : senderUsername,
                    });
                  }
                }
              }
            };

            return (
              <div
                key={message.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    isOwn
                      ? 'bg-primary-orange text-white'
                      : 'bg-white text-gray-900 border border-gray-200'
                  } ${isSharedPlace ? 'cursor-pointer active:opacity-90' : ''}`}
                  onClick={isSharedPlace ? handlePlaceClick : undefined}
                  role={isSharedPlace ? 'button' : undefined}
                >
                  {placeData && (() => {
                    const place = placeData;
                    const photo = place?.photo ?? place?.photo_url;
                    return (
                      <div className="mb-2">
                        <div className="text-xs opacity-80 mb-1">
                          📍 Shared place
                        </div>
                        {photo && (
                          <img
                            src={photo}
                            alt=""
                            className="w-full h-32 object-cover rounded mb-1"
                          />
                        )}
                        <div className="font-medium">{place?.name || 'Place'}</div>
                      </div>
                    );
                  })()}
                  {!placeData &&
                    message.content.includes('📍') &&
                    message.content.includes('Check out this place:') && (
                      <div className="mb-2">
                        <div className="text-xs opacity-80 mb-1">
                          📍 Shared place
                        </div>
                      </div>
                    )}
                  <p className="text-sm">{message.content}</p>
                  <p
                    className={`text-xs mt-1 ${isOwn ? 'opacity-80' : 'text-gray-500'}`}
                  >
                    {formatMessageTime(
                      message.created_at || (message as any).timestamp
                    ) || 'Just now'}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Shared Place Detail Sheet */}
      <SharedPlaceDetailSheet
        isOpen={!!selectedPlace}
        onClose={() => setSelectedPlace(null)}
        place={selectedPlace}
      />

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-orange/20 focus:border-primary-orange"
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            className={`px-6 py-2 rounded-lg font-medium ${
              newMessage.trim()
                ? 'bg-primary-orange text-white'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
