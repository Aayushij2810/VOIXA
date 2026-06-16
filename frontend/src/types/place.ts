/**
 * Place data structure for VOIXA
 * Private by default - no ratings, no public reviews
 */
export interface Place {
  id: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
  name?: string; // Optional place name
  photo?: string; // Base64 or URL (legacy; use photos for multiple)
  photos?: string[]; // Multiple photos (Base64 or URLs)
  note?: string; // Optional short note (not a review)
  review?: string; // Authentic review of the place (public)
  reviewAsAnonymous?: boolean; // true = show "Anonymous user"; false = show username
  isPrivate: boolean; // Default: true
  photoIsPrivate?: boolean; // Privacy setting for photo
  sharedWith?: string[]; // Array of user IDs if shared
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Place creation payload
 */
export interface CreatePlacePayload {
  latitude: number;
  longitude: number;
  name?: string; // Optional place name
  photo?: string;
  photos?: string[];
  note?: string;
  review?: string; // Authentic review of the place (public)
  reviewAsAnonymous?: boolean;
  isPrivate?: boolean;
  photoIsPrivate?: boolean; // Privacy setting for photo
}


