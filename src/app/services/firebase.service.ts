import { Injectable } from '@angular/core';
import { Auth, User, onAuthStateChanged } from '@angular/fire/auth';


@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
  constructor(private auth: Auth) {}

  /**
   * Devuelve un Observable que emite el usuario autenticado o null.
   */
  onUserStateChanged(callback: (user: User | null) => void): void {
    onAuthStateChanged(this.auth, callback);
  }

  /**
   * Devuelve el usuario autenticado actual (o null si no hay sesión activa)
   */
  getCurrentUser(): User | null {
    return this.auth.currentUser;
  }
}
