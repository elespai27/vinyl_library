export const environment = {
  production: true,
  apiUrl: 'https://vinyl-library-backend.onrender.com/api',
  clearAuthOnReload: false, // Nunca en producción
  enableDebugTokens: false, // Nunca en producción

  firebaseConfig: {
    apiKey: 'YOUR_FIREBASE_WEB_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT.appspot.com',
    messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
    appId: 'YOUR_APP_ID',
    measurementId: 'YOUR_MEASUREMENT_ID',
  },
  vapidKey:
    'YOUR_VAPID_KEY',
};
