import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../interfaces/user';
import { Observable, from, switchMap, map, filter, take } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private apiUrl = `${environment.apiUrl}/users`;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  private getAuthOptions(): Observable<{ headers: { Authorization: string } }> {
    return this.authService.getCurrentUser().pipe(
      filter((user): user is NonNullable<typeof user> => !!user),
      take(1),
      switchMap((user) =>
        from(user.getIdToken()).pipe(
          map((token) => ({
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })),
        ),
      ),
    );
  }

  // El backend permite POST /api/users sin autenticación
  createOrUpdateUser(user: User): Observable<any> {
    return this.http.post(`${this.apiUrl}`, user);
  }

  // Obtener usuario por UID
  getMe(): Observable<User> {
    return this.getAuthOptions().pipe(
      switchMap((options) => this.http.get<User>(`${this.apiUrl}/me`, options)),
    );
  }
  // Guardar token de pushWeb
  savePushToken(payload: { token: string; platform: 'web' | 'android' }): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap((options) =>
        this.http.post(`${this.apiUrl}/push-token`, payload, options),
      ),
    );
  }

  // Actualizar usuario (parcial)
  updateUser(profileData: Partial<User>): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap((options) =>
        this.http.put(`${this.apiUrl}/me`, profileData, options),
      ),
    );
  }

  // Eliminar usuario por UID
  deleteUser(): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap((options) => this.http.delete(`${this.apiUrl}/me`, options)),
    );
  }

  geocodeCity(
    city: string,
  ): Observable<{ lat: number; lng: number; address: string }> {
    return this.getAuthOptions().pipe(
      switchMap((options) =>
        this.http.get<{ lat: number; lng: number; address: string }>(
          `${environment.apiUrl}/maps/geocode`,
          {
            ...options,
            params: { address: city },
          },
        ),
      ),
    );
  }
}
