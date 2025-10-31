// Alternative configuration using environment variables
// This file can be used with build tools like Vite, Webpack, or Parcel
// that support environment variable substitution

// For Vite, environment variables need to be prefixed with VITE_
// For Webpack, you can use DefinePlugin
// For development without build tools, use config.js instead

const config = {
  development: {
    firebase: {
      apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || process.env?.FIREBASE_API_KEY || "AIzaSyCfLry2tWdWRB__pPEGX9GrWT-GrRTDSCg",
      authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || process.env?.FIREBASE_AUTH_DOMAIN || "lengua-quest-devs.firebaseapp.com",
      projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || process.env?.FIREBASE_PROJECT_ID || "lengua-quest-devs",
      storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || process.env?.FIREBASE_STORAGE_BUCKET || "lengua-quest-devs.firebasestorage.app",
      messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || process.env?.FIREBASE_MESSAGING_SENDER_ID || "63776082669",
      appId: import.meta.env?.VITE_FIREBASE_APP_ID || process.env?.FIREBASE_APP_ID || "1:63776082669:web:575a80d3ddf15287a85ae4",
      measurementId: import.meta.env?.VITE_FIREBASE_MEASUREMENT_ID || process.env?.FIREBASE_MEASUREMENT_ID || "G-LWVQGNJRQD"
    }
  },
  production: {
    firebase: {
      apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || process.env?.FIREBASE_API_KEY || "AIzaSyCfLry2tWdWRB__pPEGX9GrWT-GrRTDSCg",
      authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || process.env?.FIREBASE_AUTH_DOMAIN || "lengua-quest-devs.firebaseapp.com",
      projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || process.env?.FIREBASE_PROJECT_ID || "lengua-quest-devs",
      storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || process.env?.FIREBASE_STORAGE_BUCKET || "lengua-quest-devs.firebasestorage.app",
      messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || process.env?.FIREBASE_MESSAGING_SENDER_ID || "63776082669",
      appId: import.meta.env?.VITE_FIREBASE_APP_ID || process.env?.FIREBASE_APP_ID || "1:63776082669:web:575a80d3ddf15287a85ae4",
      measurementId: import.meta.env?.VITE_FIREBASE_MEASUREMENT_ID || process.env?.FIREBASE_MEASUREMENT_ID || "G-LWVQGNJRQD"
    }
  }
};

// Determine environment
const environment = window.location.hostname === 'localhost' || 
                   window.location.hostname === '127.0.0.1' ? 
                   'development' : 'production';

export default config[environment];