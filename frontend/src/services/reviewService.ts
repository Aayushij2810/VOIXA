/**
 * Service for posting reviews to restaurant/place websites
 */

import { API_URL } from '../config/api';

export interface ReviewPostData {
  placeName: string;
  placeAddress?: string;
  review: string;
  rating?: number;
  userId?: string;
  placeId?: string;
}

/**
 * Post a review to the saved place's website or restaurant website
 * This will attempt to find the place's website and post the review
 */
export const postReviewToPlace = async (data: ReviewPostData): Promise<{ success: boolean; message: string }> => {
  try {
    // First, try to find the place's website using Google Places API or similar
    // For now, we'll post to our backend which can handle the integration
    
    const response = await fetch(`${API_URL}/places/post-review/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        place_name: data.placeName,
        place_address: data.placeAddress,
        review: data.review,
        rating: data.rating,
        place_id: data.placeId,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Failed to post review' }));
      throw new Error(errorData.message || 'Failed to post review');
    }

    const result = await response.json();
    return {
      success: true,
      message: result.message || 'Review posted successfully',
    };
  } catch (error: any) {
    console.error('Error posting review:', error);
    return {
      success: false,
      message: error.message || 'Failed to post review. Please try again.',
    };
  }
};

/**
 * Find place website URL using place name and address
 */
export const findPlaceWebsite = async (placeName: string, address?: string): Promise<string | null> => {
  try {
    // This would use Google Places API to find the place's website
    // For now, return null as this requires Places API integration
    // TODO: Implement Google Places API search to find place details
    return null;
  } catch (error) {
    console.error('Error finding place website:', error);
    return null;
  }
};
