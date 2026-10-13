import { Injectable } from '@angular/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root',
})
export class Push {
  constructor(
    private authService: AuthService,
    private userService: UserService,
  ) {}

  async addListeners() {
    await PushNotifications.addListener('registration', async (token) => {
      try {
        if (!environment.production) {
          console.info('Push registration token received');
        }

        const user = await firstValueFrom(this.authService.getCurrentUser());

        if (user?.uid) {
          const response = await firstValueFrom(
            this.userService.savePushToken({
              token: token.value,
              platform: 'android',
            }),
          );

          if (!environment.production) {
            console.info('Push token save response', response);
            console.info('Push token saved for android platform');
          }
        } else if (!environment.production) {
          console.warn('No authenticated user available to save push token');
        }
      } catch (error) {
        console.error('Error saving push token', error);
      }
    });

    await PushNotifications.addListener('registrationError', () => {
      console.error('Registration error');
    });

    await PushNotifications.addListener('pushNotificationReceived', () => {
      if (!environment.production) {
        console.info('Push notification received');
      }
    });

    await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      () => {
        if (!environment.production) {
          console.info('Push notification action performed');
        }
      },
    );
  }

  async registerNotifications() {
    let permStatus = await PushNotifications.checkPermissions();

    if (permStatus.receive === 'prompt') {
      permStatus = await PushNotifications.requestPermissions();
    }

    if (permStatus.receive !== 'granted') {
      throw new Error('User denied permissions!');
    }

    await PushNotifications.register();
  }

  async getDeliveredNotifications() {
    const { notifications } =
      await PushNotifications.getDeliveredNotifications();

    if (!environment.production) {
      console.info(`Delivered notifications: ${notifications.length}`);
    }

    return notifications;
  }
}
