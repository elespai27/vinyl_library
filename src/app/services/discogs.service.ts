import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from, switchMap, map, filter, take } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment';
import { User } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class DiscogsService {
  private searchUrl = `${environment.apiUrl}/discogs/search`;
  private releaseUrl = `${environment.apiUrl}/discogs/release`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getAuthOptions(): Observable<{ headers: HttpHeaders }> {
    return this.authService.getCurrentUser().pipe(
      filter((user): user is User => !!user),
      take(1),
      switchMap(user => from(user.getIdToken())),
      map(token => ({
        headers: new HttpHeaders({
          Authorization: `Bearer ${token}`
        })
      }))
    );
  }

  searchByBarcode(barcode: string): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap(options =>
        this.http.get(this.searchUrl, {
          ...options,
          params: { barcode }
        })
      )
    );
  }

  searchByQuery(q: string): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap(options =>
        this.http.get(this.searchUrl, {
          ...options,
          params: { q }
        })
      )
    );
  }

  getReleaseById(id: number): Observable<any> {
    return this.getAuthOptions().pipe(
      switchMap(options =>
        this.http.get<any>(`${this.releaseUrl}/${id}`, options)
      )
    );
  }
}
