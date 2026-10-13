import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Vinyl } from '../interfaces/vinyl';
import { Observable, from, switchMap, map, filter, take } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';


@Injectable({ providedIn: 'root' })
export class VinylService {
  private apiUrl = `${environment.apiUrl}/vinyls`;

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
          map(token => ({
            headers: { Authorization: `Bearer ${token}` }
          }))
        )
      )
    );
  }

  addVinyl(vinyl: Vinyl): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap(options => this.http.post<any>(`${this.apiUrl}`, vinyl, options))
    );
  }

  getUserVinyls(): Observable<Vinyl[]> {
    return this.getAuthOptions().pipe(
      switchMap(options => this.http.get<Vinyl[]>(`${this.apiUrl}/me`, options))
    );
  }

  updateVinyl(id: string, data: Partial<Vinyl>): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap(options => this.http.put<any>(`${this.apiUrl}/${id}`, data, options))
    );
  }

  deleteVinyl(id: string): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap(options => this.http.delete<any>(`${this.apiUrl}/${id}`, options))
    );
  }

  getVinylById(id: string): Observable<Vinyl> {
    return this.getAuthOptions().pipe(
      switchMap(options => this.http.get<Vinyl>(`${this.apiUrl}/${id}`, options))
    );
  }
}
