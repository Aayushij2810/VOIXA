import { Haptics, ImpactStyle } from '@capacitor/haptics';

/**
 * Haptic Feedback Service
 * Provides tactile feedback for user interactions
 */

export const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Medium) => {
  try {
    await Haptics.impact({ style });
  } catch (error) {
    // Haptics not available (web/browser) - silently fail
    console.debug('Haptics not available');
  }
};

export const triggerHapticLight = () => triggerHaptic(ImpactStyle.Light);
export const triggerHapticMedium = () => triggerHaptic(ImpactStyle.Medium);
export const triggerHapticHeavy = () => triggerHaptic(ImpactStyle.Heavy);




