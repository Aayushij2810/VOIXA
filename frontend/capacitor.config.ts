import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.voixa.app',
  appName: 'VOIXA',
  webDir: 'build',
  server: {
    androidScheme: 'http',
    iosScheme: 'https',
    // For development with live reload, uncomment below:
    // url: 'http://YOUR_IP:3000', // Replace YOUR_IP with your computer's IP
    // cleartext: true
    // For development, uncomment below to point to your Django backend
    // url: 'http://localhost:8000',
    // cleartext: true
  },
  plugins: {
    Geolocation: {
      permissions: {
        location: {
          description: 'VOIXA needs your location to save places you visit.',
        },
      },
    },
    Camera: {
      permissions: {
        camera: {
          description: 'VOIXA needs camera access to let you add photos to saved places.',
        },
      },
    },
  },
};

export default config;


