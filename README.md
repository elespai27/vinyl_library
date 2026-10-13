# Vinyl Library

Vinyl Library is a cross-platform vinyl collection manager built with **Angular**, **Ionic**, **Capacitor**, **Firebase**, and a custom **Node.js/Express** backend deployed on Render.

---

## Features

- **Authentication**: Firebase Authentication with email/password, protected routes, reactive form validation, and inline error messages.
- **Vinyl collection**: Create, read, update, and delete vinyls belonging to the authenticated user through the backend API.
- **Collection value**: The collection page shows the total estimated value, using `estimatedValue` with a fallback to `marketLowestPrice`, plus valued and unvalued counters.
- **Images**: Album covers and profile avatars are uploaded through the backend and stored in Firebase Storage.
- **Discogs integration**: Barcode scanning and Discogs search are handled through the backend.
- **Geocoding**: User cities are geocoded through the backend using the Google Maps Geocoding API.
- **Map view**: User locations are displayed using the Google Maps JavaScript API.
- **Push notifications**: Firebase Cloud Messaging supports mobile and web push notifications.
- **Responsive UI**: Ionic-based responsive layouts for collection, vinyl detail, profile, forms, and authentication screens.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Angular 20, Ionic 8, Capacitor |
| Backend | Node.js, Express |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| File storage | Firebase Storage |
| Push notifications | Firebase Cloud Messaging |
| External services | Discogs API, Google Maps Geocoding API, Google Maps JavaScript API |
| Backend hosting | Render |
| Web hosting | Firebase Hosting |

---

## Project structure

```text
server/
  server.js                 # Express application entry point
  firebase.js               # Firebase Admin initialization
  routes/
    users.js                # User profile and location routes
    vinyls.js               # Vinyl CRUD routes
    storage.js              # Firebase Storage upload routes
    discogs.js              # Discogs search routes
    maps.js                 # Geocoding routes
    notifications.js        # FCM notification routes

src/
  app/
    pages/                  # Ionic/Angular pages
    services/               # Application services
    guards/                 # Route guards
  environments/             # Angular environment configuration
  service-workers/          # Firebase Messaging service worker

android/
  app/                      # Capacitor Android project
```

---

## Getting started

### Prerequisites

- Node.js
- npm
- Firebase project with Authentication, Firestore, Storage, and Cloud Messaging enabled
- Google Maps API keys
- Discogs API token
- Android Studio, only if building the Android app

### Frontend

Before running the frontend locally, copy the example environment files:

```bash
cp src/environments/environment.example.ts src/environments/environment.ts
cp src/environments/environment.prod.example.ts src/environments/environment.prod.ts
```

Then replace the placeholder values with your own Firebase, backend, and web push configuration. These files are intentionally ignored by Git because they contain project-specific configuration and may include sensitive values such as the VAPID key.

```bash
npm install
ionic serve
```

`ionic serve` uses the development environment configuration. Production builds use the production environment configuration.

### Backend

```bash
cd server
npm install
npm start
```

The backend expects its configuration through environment variables. In local development, create a `server/.env` file. In production, configure the same values as Render environment variables.

```env
PORT=3000
NODE_ENV=development

FIREBASE_SERVICE_ACCOUNT=<Firebase Admin service account JSON>

DISCOGS_TOKEN=<Discogs API token>
GOOGLE_MAPS_API_KEY=<Google Maps Geocoding API key>
```

Never commit `.env`, Firebase service account JSON files, private keys, certificates, or API tokens.

---

## Google Maps configuration

The web map uses the Google Maps JavaScript API through a public browser key configured in `src/index.html`.

This key must be restricted in Google Cloud Console:

- Restrict it to the production and local development HTTP referrers.
- Restrict it to the **Maps JavaScript API** only.
- Do not reuse the browser key for server-side Geocoding requests.

Geocoding requests are performed by the backend using a separate, non-public API key stored as a Render environment variable.

---

## Security model

- Protected frontend requests send a Firebase ID token as a `Bearer` token.
- The backend verifies the token and identifies the owner with the authenticated Firebase UID.
- Firestore and Storage security rules restrict access by document/resource owner.
- The backend also validates ownership before performing protected operations.
- Firebase Admin credentials are supplied only through environment variables.
- API keys and third-party tokens are never hardcoded in the repository.

Before deploying or publishing this project:

1. Rotate any credential that may have been exposed.
2. Ensure `.env`, service account JSON files, private keys, and certificates are ignored by Git.
3. Restrict Google API keys by API and allowed referrer/IP.
4. Run a secret scanner such as Gitleaks before publishing.

---

## Firebase Storage migration

The active image-upload flow uses Firebase Storage through the backend.

- Album covers and avatars are uploaded through backend-controlled endpoints.
- The frontend stores the resulting Firebase Storage download URL.
- ImgBB is no longer part of the main upload flow.

---

## Android build

To prepare the Android project:

```bash
ng build
npx cap sync android
```

Then open the Android project in Android Studio or use Gradle to generate a signed `.aab` for Google Play.

---

## Push notifications

Backend notification sending is exposed through a protected route and requires a valid Firebase ID token.

A successful authenticated request confirms:

- Firebase Authentication is working.
- The backend route is protected.
- Firebase Admin Messaging is configured correctly.

End-to-end delivery also requires a device or browser instance with a valid FCM token.

---

