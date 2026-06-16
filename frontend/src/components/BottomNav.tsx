import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const IconHome = ({ active }: { active: boolean }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`h-6 w-6 ${active ? 'text-primary-orange' : 'text-medium-gray'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    </svg>
  );

  const IconMap = ({ active }: { active: boolean }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`h-6 w-6 ${active ? 'text-primary-orange' : 'text-medium-gray'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
      />
    </svg>
  );

  const IconPlaces = ({ active }: { active: boolean }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`h-6 w-6 ${active ? 'text-primary-orange' : 'text-medium-gray'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
      />
    </svg>
  );

  const IconMessages = ({ active }: { active: boolean }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`h-6 w-6 ${active ? 'text-primary-orange' : 'text-medium-gray'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    </svg>
  );

  const IconProfile = ({ active }: { active: boolean }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`h-6 w-6 ${active ? 'text-primary-orange' : 'text-medium-gray'}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );

  return (
    <div className="bg-white border-t border-gray-200 py-3 px-2 flex justify-around fixed bottom-0 left-0 right-0 z-10 safe-area-bottom">
      <button
        onClick={() => navigate('/dashboard')}
        className={`flex flex-col items-center justify-center flex-1 py-2 px-1 min-w-0 ${
          isActive('/dashboard') || isActive('/') ? 'text-primary-orange' : 'text-medium-gray'
        }`}
      >
        <IconHome active={isActive('/dashboard') || isActive('/')} />
        <span className={`text-xs mt-1 ${isActive('/dashboard') || isActive('/') ? 'font-semibold' : 'font-normal'}`}>
          Home
        </span>
      </button>
      <button
        onClick={() => navigate('/map')}
        className={`flex flex-col items-center justify-center flex-1 py-2 px-1 min-w-0 ${
          isActive('/map') ? 'text-primary-orange' : 'text-medium-gray'
        }`}
      >
        <IconMap active={isActive('/map')} />
        <span className={`text-xs mt-1 ${isActive('/map') ? 'font-semibold' : 'font-normal'}`}>
          Map
        </span>
      </button>
      <button
        onClick={() => navigate('/restaurants')}
        className={`flex flex-col items-center justify-center flex-1 py-2 px-1 min-w-0 ${
          isActive('/restaurants') ? 'text-primary-orange' : 'text-medium-gray'
        }`}
      >
        <IconPlaces active={isActive('/restaurants')} />
        <span className={`text-xs mt-1 ${isActive('/restaurants') ? 'font-semibold' : 'font-normal'}`}>
          Places
        </span>
      </button>
      <button
        onClick={() => navigate('/messages')}
        className={`flex flex-col items-center justify-center flex-1 py-2 px-1 min-w-0 ${
          isActive('/messages') || isActive('/chat') ? 'text-primary-orange' : 'text-medium-gray'
        }`}
      >
        <IconMessages active={isActive('/messages') || isActive('/chat')} />
        <span className={`text-xs mt-1 ${isActive('/messages') || isActive('/chat') ? 'font-semibold' : 'font-normal'}`}>
          Messages
        </span>
      </button>
      <button
        onClick={() => navigate('/profile')}
        className={`flex flex-col items-center justify-center flex-1 py-2 px-1 min-w-0 ${
          isActive('/profile') ? 'text-primary-orange' : 'text-medium-gray'
        }`}
      >
        <IconProfile active={isActive('/profile')} />
        <span className={`text-xs mt-1 ${isActive('/profile') ? 'font-semibold' : 'font-normal'}`}>
          Profile
        </span>
      </button>
    </div>
  );
};

export default BottomNav;


