import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { Router, RouterModule } from '@angular/router';
import { UserService } from 'src/app/services/user.service';
import { AuthService } from 'src/app/services/auth.service';
import { UserCredential } from '@angular/fire/auth';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonContent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
  ],
})
export class RegisterPage implements OnInit {
  registerForm: FormGroup;
  showPassword = false;
  submitted = false;
  registerError: string | null = null;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router,
    private authService: AuthService,
  ) {
    this.registerForm = this.fb.group(
      {
        username: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        repeatPassword: ['', Validators.required],
        geolocation: ['', Validators.required],
      },
      { validators: this.passwordMatchValidator },
    );
  }

  ngOnInit(): void {
    this.registerForm.valueChanges.subscribe(() => {
      if (this.registerError) {
        this.registerError = null;
      }
    });
  }

  get username() {
    return this.registerForm.get('username');
  }

  get email() {
    return this.registerForm.get('email');
  }

  get password() {
    return this.registerForm.get('password');
  }

  get repeatPassword() {
    return this.registerForm.get('repeatPassword');
  }

  get geolocation() {
    return this.registerForm.get('geolocation');
  }

  passwordMatchValidator(form: FormGroup) {
    const passwordControl = form.get('password');
    const repeatPasswordControl = form.get('repeatPassword');

    if (!passwordControl || !repeatPasswordControl) {
      return null;
    }

    const password = passwordControl.value;
    const repeatPassword = repeatPasswordControl.value;

    return password === repeatPassword ? null : { mismatch: true };
  }

  registerUser() {
    if (this.isSubmitting) return;

    this.submitted = true;
    this.registerError = null;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const { username, email, password, geolocation } =
      this.registerForm.getRawValue();

    this.authService.register(email, password).subscribe({
      next: (userCredential: UserCredential) => {
        const uid = userCredential.user.uid;

        this.userService.geocodeCity(geolocation).subscribe({
          next: (geo) => {
            this.userService
              .createOrUpdateUser({
                uid,
                username,
                email,
                geolocation: geo,
              })
              .subscribe({
                next: () => {
                  this.isSubmitting = false;
                  this.router.navigate(['/profile']);
                },
                error: () => {
                  this.isSubmitting = false;
                  this.registerError =
                    'Profile could not be created. Please try again.';
                },
              });
          },
          error: () => {
            this.userService
              .createOrUpdateUser({
                uid,
                username,
                email,
                geolocation: {
                  address: geolocation,
                  lat: null,
                  lng: null,
                },
              })
              .subscribe({
                next: () => {
                  this.isSubmitting = false;
                  this.router.navigate(['/profile'], {
                    state: {
                      profileNotice:
                        'Your account was created, but we could not verify your city. Please update your address in your profile form.',
                    },
                  });
                },
                error: () => {
                  this.isSubmitting = false;
                  this.registerError =
                    'Profile could not be created. Please try again.';
                },
              });
          },
        });
      },
      error: (error: any) => {
        this.isSubmitting = false;

        const code = error?.code || error?.error?.code;

        switch (code) {
          case 'auth/email-already-in-use':
            this.registerError = 'This email is already registered.';
            break;
          case 'auth/weak-password':
            this.registerError = 'Password must be at least 6 characters.';
            break;
          case 'auth/invalid-email':
            this.registerError = 'Please enter a valid email.';
            break;
          case 'auth/network-request-failed':
            this.registerError = 'Network error. Please check your connection.';
            break;
          default:
            this.registerError = 'Registration failed. Please try again.';
        }
      },
    });
  }
}
