import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  Validators,
  FormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  IonContent,
  IonIcon,
  AlertController,
  ToastController,
  IonButton,
} from '@ionic/angular/standalone';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from 'src/app/services/theme.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonButton,
    IonIcon,
    IonContent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
  ],
})
export class LoginPage implements OnInit {
  showPassword = false;
  loginError: string | null = null;
  submitted = false;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  constructor(
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router,
    public themeService: ThemeService,
    private alertController: AlertController,
    private toastController: ToastController,
  ) {}

  get email() {
    return this.form.get('email');
  }

  get password() {
    return this.form.get('password');
  }

  ngOnInit(): void {
    this.form.valueChanges.subscribe(() => {
      if (this.loginError) {
        this.loginError = null;
      }
    });
  }

  onSubmit() {
    this.submitted = true;
    this.loginError = null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();

    this.authService.login(email!, password!).subscribe({
      next: () => this.router.navigate(['/profile']),
      error: (err) => {
        const code = err?.code || err?.error?.code;

        switch (code) {
          case 'auth/invalid-credential':
          case 'auth/wrong-password':
          case 'auth/user-not-found':
            this.loginError = 'Incorrect email or password. Please try again.';
            break;
          case 'auth/too-many-requests':
            this.loginError = 'Too many attempts. Please try again later.';
            break;
          case 'auth/network-request-failed':
            this.loginError = 'Network error. Please check your connection.';
            break;
          default:
            this.loginError = 'Login failed. Please try again.';
        }
      },
    });
  }

  async openResetPasswordPrompt(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Reset password',
      message: 'Enter your email and we will send you a reset link.',
      inputs: [
        {
          name: 'email',
          type: 'email',
          placeholder: 'Email',
          value: this.form.get('email')?.value || '',
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Send',
          handler: (data) => {
            const email = data?.email?.trim();

            if (!email) {
              this.presentToast('Please enter a valid email.');
              return false;
            }

            this.authService
              .resetPassword(email)
              .then(() => {
                this.presentToast(
                  'If an account exists for that email, you will receive reset instructions.',
                );
              })
              .catch(() => {
                this.presentToast(
                  'We could not process your request. Please check the email and try again.',
                );
              });

            return true;
          },
        },
      ],
    });

    await alert.present();
  }

  async presentToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'bottom',
    });

    await toast.present();
  }
  async onToggleTheme(event: any): Promise<void> {
    await this.themeService.setTheme(event.detail.checked);
    const currentTheme = await this.themeService.getCurrentTheme();
    console.log('theme:', currentTheme);
  }
}
