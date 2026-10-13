import { Component, OnInit, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { AuthService } from './services/auth.service';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { App } from '@capacitor/app';
import { Auth } from '@angular/fire/auth';
import { setPersistence, browserLocalPersistence } from 'firebase/auth';
import { ThemeService } from './services/theme.service';
import { ThemeToggleComponent } from './components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, ThemeToggleComponent],
})
export class AppComponent implements OnInit {
  private auth: Auth = inject(Auth);

  async ngOnInit() {
    await this.themeService.initializeTheme();
    await this.initializeFirebaseAuth();

    if (!environment.production) {
      console.log('ENV', environment);
      console.log('production?', environment.production);
      console.log('apiUrl', environment.apiUrl);
    }
  }

  constructor(
    private authService: AuthService,
    private router: Router,
    private themeService: ThemeService,
  ) {
    if (!environment.production && environment.clearAuthOnReload) {
      this.authService.logout().subscribe({
        next: () => {
          if (!environment.production) {
            console.log('Sesión limpiada en modo desarrollo');
          }
          this.authService.getAuthState().subscribe(() => {
            this.router.navigate(['/login']);
          });
        },
      });
    }

    // Plugin to handle any camera data that was sent
    App.addListener('appRestoredResult', (data) => {
      if (
        data.pluginId === 'Camera' &&
        data.methodName === 'getPhoto' &&
        data.success
      ) {
        const imageUrl = data.data.dataUrl;
        // Apply the result to your UI as you normally would
      }
    });
  }

  async initializeFirebaseAuth() {
    // ✅ Usa this.auth de AngularFire en vez de getAuth()
    try {
      await setPersistence(this.auth, browserLocalPersistence);
      if (!environment.production) {
        console.log('Persistence set to browserLocalPersistence');
      }
    } catch (error) {
      console.error('Error initializing Firebase Auth:', error);
    }
  }
}
