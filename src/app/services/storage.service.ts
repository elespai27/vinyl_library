import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, switchMap, filter, take, map } from 'rxjs';
import { StorageUploadResponse } from '../interfaces/storage-upload-response.interface';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private apiUrl = `${environment.apiUrl}/storage/upload`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  uploadImage(dataUrl: string): Observable<StorageUploadResponse> {
    const base64String = this.getBase64FromDataUrl(dataUrl);
    const contentType = this.getContentTypeFromDataUrl(dataUrl);

    return this.getAuthOptions().pipe(
      switchMap(options =>
        this.http.post<StorageUploadResponse>(this.apiUrl, {
          image: base64String,
          filename: `image-${Date.now()}.${this.getExtensionFromContentType(contentType)}`,
          contentType
        }, options)
      )
    );
  }

  private getAuthOptions(): Observable<{ headers: { Authorization: string } }> {
    return this.authService.getCurrentUser().pipe(
      filter((user): user is NonNullable<typeof user> => !!user),
      take(1),
      switchMap(user => from(user.getIdToken())),
      map(token => ({
        headers: {
          Authorization: `Bearer ${token}`
        }
      }))
    );
  }

  private getBase64FromDataUrl(dataUrl: string): string {
    return dataUrl.replace(/^data:image\/\w+;base64,/, '');
  }

  private getContentTypeFromDataUrl(dataUrl: string): string {
    const match = dataUrl.match(/^data:(image\/\w+);base64,/);
    return match?.[1] || 'image/jpeg';
  }

  private getExtensionFromContentType(contentType: string): string {
    switch (contentType) {
      case 'image/jpeg':
        return 'jpg';
      case 'image/png':
        return 'png';
      case 'image/webp':
        return 'webp';
      default:
        return 'jpg';
    }
  }
}
