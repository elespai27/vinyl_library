import { Injectable, inject } from '@angular/core';
import {
  Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  UserCredential,
  sendPasswordResetEmail,
} from '@angular/fire/auth';
import { from, Observable, BehaviorSubject } from 'rxjs';


@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private auth: Auth = inject(Auth);
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();
  private isAuthReady = new BehaviorSubject<boolean>(false);
  public authReady$ = this.isAuthReady.asObservable();

  constructor() {
    this.initializeAuthListener();
  }

  private initializeAuthListener(): void {
    onAuthStateChanged(this.auth, (user) => {
      this.userSubject.next(user);
      this.isAuthReady.next(true);
    });
  }

  resetPassword(email: string): Promise<void> {
    const normalizedEmail = email.trim();
    this.auth.useDeviceLanguage();
    return sendPasswordResetEmail(this.auth, normalizedEmail);
  }

  register(email: string, password: string): Observable<UserCredential> {
    return from(
      createUserWithEmailAndPassword(this.auth, email.trim(), password),
    );
  }

  login(email: string, password: string): Observable<UserCredential> {
    return from(signInWithEmailAndPassword(this.auth, email.trim(), password));
  }

  logout(): Observable<void> {
    return from(signOut(this.auth));
  }

  getAuthState(): Observable<User | null> {
    return this.user$;
  }

  getCurrentUser(): Observable<User | null> {
    return this.user$;
  }
}
