import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import {
  IonicRouteStrategy,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  eyeOutline,
  eyeOffOutline,
  camera,
  homeOutline,
  searchOutline,
  ellipse,
  personOutline,
  addOutline,
  barcode,
  calendarOutline,
  musicalNotesOutline,
} from 'ionicons/icons';
import { provideFirebaseApp, initializeApp, getApp } from '@angular/fire/app';
import { provideMessaging, getMessaging } from '@angular/fire/messaging';
import { provideAuth } from '@angular/fire/auth';
import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
} from 'firebase/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { environment } from './environments/environment';
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { getStorage, provideStorage } from '@angular/fire/storage';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { provideHttpClient } from '@angular/common/http';
import { isDevMode } from '@angular/core';
import { provideServiceWorker } from '@angular/service-worker';
import { StatusBar } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';

if (Capacitor.isNativePlatform()) {
  StatusBar.setOverlaysWebView({ overlay: false });
}

addIcons({
  'home-outline': homeOutline,
  'search-outline': searchOutline,
  ellipse: ellipse,
  'person-outline': personOutline,
  'add-outline': addOutline,
  'eye-outline': eyeOutline,
  'eye-off-outline': eyeOffOutline,
  camera: camera,
  barcode: barcode,
  'calendar-outline': calendarOutline,
  'musical-notes-outline': musicalNotesOutline,
});

defineCustomElements(window);

const firebaseAppFactory = () => initializeApp(environment.firebaseConfig);
const isNative = Capacitor.isNativePlatform();

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(),
    provideFirebaseApp(firebaseAppFactory),
    ...(!isNative ? [provideMessaging(() => getMessaging())] : []),
    provideAuth(() => {
      if (isNative) {
        return initializeAuth(getApp(), {
          persistence: browserLocalPersistence,
        });
      }
      return getAuth();
    }),
    provideFirestore(() => getFirestore()),
    provideStorage(() => getStorage()),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode() && !isNative,
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
}).catch((err) => console.error(err));
