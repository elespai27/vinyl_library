import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormsModule,
  Validators,
} from '@angular/forms';
import { IonContent, IonIcon, IonButton } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { User as AppUser } from 'src/app/interfaces/user';
import { User as FirebaseUser } from '@angular/fire/auth';
import { UserService } from 'src/app/services/user.service';
import { FooterNavComponent } from 'src/app/components/footer-nav/footer-nav.component';
import { CameraService } from 'src/app/services/camera.service';
import { Push } from 'src/app/services/push.service';
import { Capacitor } from '@capacitor/core';
import { StorageService } from 'src/app/services/storage.service';
import { WebPushService } from 'src/app/services/web-push.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    IonButton,
    IonContent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonIcon,
    FooterNavComponent,
  ],
})
export class ProfilePage implements OnInit {
  profileForm: FormGroup;
  userId: string | undefined;
  userAvatar: string | undefined;
  showEdit = false;
  defaultAvatar = 'assets/img/CIMG4973-baja.jpg';
  showPassword = false;
  profileNotice: string | null = null;

  private webPushService = inject(WebPushService);
  isWebPushSupported = this.webPushService.isWebPushSupported();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private userService: UserService,
    private pushService: Push,
    private storageService: StorageService,
    private cameraService: CameraService,
  ) {
    this.profileForm = this.fb.group({
      username: ['', Validators.required],
      email: [
        { value: '', disabled: true },
        [Validators.required, Validators.email],
      ],
      avatar: [''],
      password: ['', [Validators.minLength(6)]],
      geolocation: ['', Validators.required],
    });
  }

  async ngOnInit(): Promise<void> {
    this.profileNotice = history.state?.profileNotice || null;
    this.loadUserData();

    if (Capacitor.isNativePlatform()) {
      await this.pushService.addListeners();
      await this.pushService.registerNotifications();
    }
  }

  async enableWebPush(): Promise<void> {
  try {
    const token = await this.webPushService.requestPermissionAndGetToken();

    if (!token) {
      alert('Could not enable web push notifications. Permission denied or not supported.');
      return;
    }

    await firstValueFrom(
      this.userService.savePushToken({
        token,
        platform: 'web',
      })
    );

    alert('Notifications enabled successfully!');
  } catch (error) {
    alert('Error enabling web push notifications. Please try again.');
  }
}

  loadUserData() {
    this.authService.getCurrentUser().subscribe((user: FirebaseUser | null) => {
      if (user && user.uid) {
        this.userId = user.uid;
        this.userService.getMe().subscribe((profile: AppUser) => {
          if (profile) {
            this.profileForm.patchValue({
              username: profile.username || '',
              email: profile.email || '',
              avatar: profile.avatar || '',
              geolocation: profile.geolocation?.address || '',
            });
            this.userAvatar = profile.avatar;
          }
        });
      }
    });
  }

  async updateProfile() {
    if (this.profileForm.invalid) {
      alert('Please, fill in all required fields with valid data.');
      return;
    }

    const username = this.profileForm.value.username;
    const city = this.profileForm.value.geolocation;

    if (!city || city.trim() === '') {
      alert('Please, enter a city.');
      return;
    }

    try {
      // Llama al backend para geocodificar la ciudad
      this.userService.geocodeCity(city).subscribe({
        next: (geoData) => {
          if (!geoData || !geoData.lat || !geoData.lng || !geoData.address) {
            alert('City not found. Please enter a valid one.');
            return;
          }
          const updatedProfile = {
            username: username,
            geolocation: {
              lat: geoData.lat,
              lng: geoData.lng,
              address: geoData.address,
            },
          };
          // Actualiza el perfil
          this.userService.updateUser(updatedProfile).subscribe({
            next: () => {
              alert('Profile updated successfully');
              this.showEdit = false;
              this.loadUserData();
            },
            error: (error) => {
              alert(`Error updating profile: ${error.message}`);
            },
          });
        },
        error: (error) => {
          alert('Error searching for the city');
        },
      });
    } catch (error) {
      alert('Error updating profile. Please try again.');
    }
  }

  async changeAvatar() {
  try {
    const result = await this.cameraService.captureAvatar();

    if (!result.success) {
      if (!result.cancelled) {
        alert(result.error || 'could not capture photo. Please try again.');
      }
      return;
    }

    if (!result.dataUrl) {
      alert('No photo was taken.');
      return;
    }

    this.userAvatar = result.dataUrl;

    this.storageService.uploadImage(result.dataUrl).subscribe({
      next: (response) => {
        if (response.success && response.url) {
          const imageUrl = response.url;

          this.userService.updateUser({ avatar: imageUrl }).subscribe({
            next: () => {
              alert('Photo updated successfully!');
              this.userAvatar = imageUrl;
              this.loadUserData();
            },
            error: () => {
              alert('Error saving the photo in the profile');
            },
          });
        } else {
          alert('Failed to save the image');
        }
      },
      error: () => {
        alert('could not upload the photo. Please try again.');
      },
    });
  } catch (error) {
    alert('could not capture photo. Please try again.');
  }
}

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        alert('Logged out successfully');
        this.router.navigate(['/login']);
      },
      error: (error: any) => {
        alert(`Error logging out: ${error.message}`);
      },
    });
  }

  deleteProfile() {
    if (
      confirm(
        'Are you sure you want to delete your profile? This action is irreversible.',
      )
    ) {
      this.userService.deleteUser().subscribe({
        next: () => {
          alert('Profile deleted successfully.');
          this.logout();
        },
        error: () => {
          alert('Failed to delete the profile.');
        },
      });
    }
  }
}
