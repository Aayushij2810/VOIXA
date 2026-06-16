import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

export interface PhotoData {
  dataUrl?: string;
  webPath?: string;
  format: string;
  saved?: boolean;
  isVideo?: boolean;
}

/**
 * Take a photo or video using Capacitor Camera
 * Returns photo/video data that can be saved or displayed
 */
export const takePhoto = async (): Promise<PhotoData | null> => {
  try {
    // Request camera permission
    const permissionStatus = await Camera.requestPermissions();
    
    if (permissionStatus.camera !== 'granted') {
      throw new Error('Camera permission denied');
    }

    // Take photo
    // Note: For video recording, you would need a different plugin
    // The Capacitor Camera plugin only supports photos
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
    });

    return {
      dataUrl: photo.dataUrl,
      webPath: photo.webPath,
      format: photo.format,
      saved: false,
      isVideo: false,
    };
  } catch (error) {
    console.error('Error taking photo:', error);
    return null;
  }
};

/**
 * Pick a photo or video from gallery/files
 */
export const pickPhoto = async (): Promise<PhotoData | null> => {
  try {
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Photos, // This opens gallery/files picker
    });

    return {
      dataUrl: photo.dataUrl,
      webPath: photo.webPath,
      format: photo.format,
      saved: false,
      isVideo: false,
    };
  } catch (error) {
    console.error('Error picking photo:', error);
    return null;
  }
};

/**
 * Check if camera permissions are granted
 */
export const checkCameraPermissions = async (): Promise<boolean> => {
  try {
    const permissionStatus = await Camera.checkPermissions();
    return permissionStatus.camera === 'granted';
  } catch (error) {
    console.error('Error checking camera permissions:', error);
    return false;
  }
};


