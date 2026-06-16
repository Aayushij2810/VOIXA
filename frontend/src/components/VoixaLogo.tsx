import React from 'react';

interface VoixaLogoProps {
  size?: number;
  className?: string;
}

const VoixaLogo: React.FC<VoixaLogoProps> = ({ size = 120, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* White circular background */}
      <circle cx="60" cy="60" r="60" fill="#FAF9F6" />
      
      {/* Sound waves (three curved lines on the left) */}
      <path
        d="M 25 45 Q 30 50, 35 45"
        stroke="#FF6B35"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 20 50 Q 28 55, 32 50"
        stroke="#FF6B35"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 15 55 Q 26 60, 29 55"
        stroke="#FF6B35"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      
      {/* Bird head (large circle) */}
      <circle
        cx="65"
        cy="50"
        r="20"
        stroke="#FF6B35"
        strokeWidth="3"
        fill="none"
      />
      
      {/* Bird eye (dark grey dot) */}
      <circle
        cx="70"
        cy="47"
        r="2.5"
        fill="#333333"
      />
      
      {/* Bird beak (pointed triangle on the right) */}
      <path
        d="M 82 50 L 90 48 L 90 52 Z"
        fill="#FF6B35"
      />
      
      {/* Bird body (heart/acorn shape below head) */}
      <path
        d="M 65 70 Q 60 75, 55 80 Q 60 85, 65 85 Q 70 85, 75 80 Q 70 75, 65 70"
        stroke="#FF6B35"
        strokeWidth="3"
        fill="none"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default VoixaLogo;


