import { Injectable } from '@angular/core';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { Capacitor } from '@capacitor/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class WebPushService {
  isWebPushSupported(): boolean {
    const supported =
      !Capacitor.isNativePlatform() &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      'serviceWorker' in navigator;

    if (!supported && !environment.production) {
      console.info('Web push is not supported in this environment');
    }

    return supported;
  }

  async requestPermissionAndGetToken(): Promise<string | null> {
    if (!this.isWebPushSupported()) {
      return null;
    }

    try {
      const permission = await Notification.requestPermission();

      if (!environment.production) {
        console.info('Web push permission result:', permission);
      }

      if (permission !== 'granted') {
        return null;
      }

      const messaging = getMessaging();
      const token = await getToken(messaging, {
        vapidKey: environment.vapidKey,
      });

      if (!environment.production) {
        console.info('Web push token received', token);
      }

      return token || null;
    } catch (error) {
      console.error('Error getting web push token:', error);
      return null;
    }
  }

  listenToForegroundMessages(callback: (payload: unknown) => void): void {
    if (!this.isWebPushSupported()) {
      return;
    }

    const messaging = getMessaging();

    onMessage(messaging, (payload) => {
      if (!environment.production) {
        console.info('Web push foreground message received', payload);
      }

      callback(payload);
    });
  }
}
