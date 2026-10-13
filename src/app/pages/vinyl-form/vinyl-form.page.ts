import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormGroupDirective,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { FooterNavComponent } from 'src/app/components/footer-nav/footer-nav.component';
import { Router, RouterModule } from '@angular/router';
import { VinylService } from 'src/app/services/vinyl.service';
//import { AuthService } from 'src/app/services/auth.service';
import { DiscogsService } from 'src/app/services/discogs.service';
import { CameraService } from 'src/app/services/camera.service';
import { StorageService } from 'src/app/services/storage.service';
import { ActivatedRoute } from '@angular/router';
import { of, switchMap, catchError } from 'rxjs';

@Component({
  selector: 'app-vinyl-form',
  templateUrl: './vinyl-form.page.html',
  styleUrls: ['./vinyl-form.page.scss'],
  standalone: true,
  imports: [IonIcon,
    IonContent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    FooterNavComponent,
    RouterModule,
  ],
})
export class VinylFormPage implements OnInit {
  form: FormGroup;
  editingId?: string;
  isUploadingImage = false; // State of image upload

  @ViewChild(FormGroupDirective) formDirective!: FormGroupDirective;

  constructor(
    private fb: FormBuilder,
    private vinylService: VinylService,
    private router: Router,
    private route: ActivatedRoute,
    //private authService: AuthService,
    private discogsService: DiscogsService,
    private cameraService: CameraService,
    private storageService: StorageService,
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      artist: ['', Validators.required],
      year: [''],
      label: [''],
      genre: [''],
      format: [''],
      coverUrl: [''],
      barcode: [''],
      releaseId: [null],
      estimatedValue: [null],
      currency: [''],
      marketLowestPrice: [null],
      marketNumForSale: [null],
      marketHave: [null],
      marketWant: [null],
      marketPulse: [null],
      priceUpdatedAt: [''],
      mediaCondition: [''],
    });
  }

  // New function to handle image picking and uploading
  async pickCoverImage() {
    try {
      this.isUploadingImage = true;

      const result = await this.cameraService.captureAlbumCover();

      if (result.success && result.dataUrl) {
        this.storageService.uploadImage(result.dataUrl).subscribe({
          next: (response) => {
            if (response.success && response.url) {
              this.form.patchValue({ coverUrl: response.url });
            }
            this.isUploadingImage = false;
          },
          error: () => {
            console.error('Error uploading image');
            alert('Error uploading image. Please try again.');
            this.isUploadingImage = false;
          },
        });
      } else if (result.cancelled) {
        console.log('User cancelled the selection');
        this.isUploadingImage = false;
      } else {
        alert(result.error || 'Could not capture image');
        this.isUploadingImage = false;
      }
    } catch (error) {
      console.error('Unexpected error while selecting image');
      alert('An unexpected error occurred');
      this.isUploadingImage = false;
    }
  }

  async scanBarcode() {
    try {
      const result = await this.cameraService.scanBarcode();

      if (result.success && result.value) {
        this.discogsService.searchByBarcode(result.value).subscribe({
          next: (resp: any) => {
            const firstRelease = resp.results?.[0];
            if (firstRelease) {
              let title = firstRelease.title || '';
              let artist = firstRelease.artists?.[0]?.name || '';

              if (!artist && title.includes(' - ')) {
                const parts = title.split(' - ');
                artist = parts.shift()?.trim() || '';
                title = parts.join(' - ').trim();
              }

              this.form.patchValue({
                title,
                artist,
                year: firstRelease.year ? String(firstRelease.year) : '',
                label: Array.isArray(firstRelease.labels)
                  ? firstRelease.labels.join(', ')
                  : '',
                genre: Array.isArray(firstRelease.genres)
                  ? firstRelease.genres.join(', ')
                  : '',
                format: Array.isArray(firstRelease.formats)
                  ? firstRelease.formats.map((f: any) => f.name || f).join(', ')
                  : '',
                coverUrl: firstRelease.cover_image?.startsWith('http')
                  ? firstRelease.cover_image
                  : '',
                barcode: result.value,
                releaseId: firstRelease.id || null,
              });
            }
          },
          error: (err) => console.error('Error Discogs:', err),
        });
      }
    } catch (error) {
      console.error('Scan error:', error);
    }
  }

  ngOnInit() {
    this.editingId = this.route.snapshot.paramMap.get('id') || undefined;

    if (this.editingId) {
      this.vinylService.getVinylById(this.editingId).subscribe({
        next: (vinyl) => {
          if (vinyl) {
            this.form.patchValue(vinyl);
          }
        },
        error: (err) => {
          console.error('Error loading vinyl:', err);
          alert('Could not load vinyl');
        },
      });
    }
  }

  onSubmit() {
    if (this.isUploadingImage) {
      alert('Image is still uploading. Please wait a moment.');
      return;
    }

    if (!this.form.valid) {
      this.form.markAllAsTouched();
      alert('All required fields must be filled out');
      return;
    }

    const vinylData = {
      ...this.form.value,
    };

    const saveVinyl = (data: any) =>
      this.editingId
        ? this.vinylService.updateVinyl(this.editingId, data)
        : this.vinylService.addVinyl(data);

    if (vinylData.releaseId) {
      this.discogsService
        .getReleaseById(vinylData.releaseId)
        .pipe(
          catchError((err) => {
            console.error('Error loading Discogs release:', err);
            return of(null);
          }),
          switchMap((release: any) => {
            if (!release) {
              return saveVinyl(vinylData);
            }

            const lowestPrice =
              release.lowest_price?.value ?? release.lowest_price ?? null;
            const currency =
              release.lowest_price?.currency ?? vinylData.currency ?? '';
            const marketWant = release.community?.want ?? null;
            const marketHave = release.community?.have ?? null;
            const marketNumForSale = release.num_for_sale ?? null;

            let marketPulse: 'hot' | 'balanced' | 'cold' = 'cold';

            if ((marketWant ?? 0) > 100 && (marketNumForSale ?? 0) < 5) {
              marketPulse = 'hot';
            } else if ((marketWant ?? 0) > 20 || (marketNumForSale ?? 0) > 0) {
              marketPulse = 'balanced';
            }

            const enrichedVinylData = {
              ...vinylData,
              estimatedValue: lowestPrice,
              currency,
              marketLowestPrice: lowestPrice,
              marketNumForSale,
              marketHave,
              marketWant,
              marketPulse,
              priceUpdatedAt: new Date().toISOString(),
            };

            return saveVinyl(enrichedVinylData);
          }),
        )
        .subscribe({
          next: () => {
            alert(
              this.editingId
                ? 'Vinyl updated successfully'
                : 'Vinyl added successfully',
            );

            if (!this.editingId) {
              setTimeout(() => {
                this.formDirective?.resetForm();
                this.form.reset();
              }, 100);
            }

            setTimeout(() => this.router.navigate(['/collection']), 300);
          },
          error: (err) => {
            console.error('Error saving vinyl:', err);
            alert(`Error: ${err?.message || 'Could not save vinyl'}`);
          },
        });

      return;
    }

    saveVinyl(vinylData).subscribe({
      next: () => {
        alert(
          this.editingId
            ? 'Vinyl updated successfully'
            : 'Vinyl added successfully',
        );

        if (!this.editingId) {
          setTimeout(() => {
            this.formDirective?.resetForm();
            this.form.reset();
          }, 100);
        }

        setTimeout(() => this.router.navigate(['/collection']), 300);
      },
      error: (err) => {
        console.error('Error saving vinyl:', err);
        alert(`Error: ${err?.message || 'Could not save vinyl'}`);
      },
    });
  }
}
