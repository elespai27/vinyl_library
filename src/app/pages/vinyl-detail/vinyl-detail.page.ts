import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { VinylService } from 'src/app/services/vinyl.service';
import { Vinyl } from 'src/app/interfaces/vinyl';
import { FooterNavComponent } from 'src/app/components/footer-nav/footer-nav.component';
//import { GenrePieChartComponent } from 'src/app/components/genre-pie-chart/genre-pie-chart.component';

@Component({
  selector: 'app-vinyl-detail',
  standalone: true,
  templateUrl: './vinyl-detail.page.html',
  styleUrls: ['./vinyl-detail.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonIcon,
    CommonModule,
    FormsModule,
    FooterNavComponent,
    //GenrePieChartComponent,
  ],
})
export class VinylDetailPage implements OnInit {
  vinyl?: Vinyl;
  loading = true;
  error = '';

  constructor(
    private vinylService: VinylService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.vinylService.getVinylById(id).subscribe({
        next: (data) => {
          this.vinyl = data;
          this.loading = false;
        },
        error: () => {
          this.error = 'Vinyl not found or error loading vinyl data';
          this.loading = false;
        },
      });
    } else {
      this.error = 'No vinyl ID specified';
      this.loading = false;
    }
  }

  deleteVinyl() {
    if (!this.vinyl?.id) return;

    if (!confirm('Are you sure you want to delete this vinyl?')) {
      return;
    }

    this.vinylService.deleteVinyl(this.vinyl.id).subscribe({
      next: () => {
        this.router.navigate(['/collection']);
      },
      error: () => {
        this.error = 'Error deleting vinyl';
      },
    });
  }

  editVinyl() {
    if (!this.vinyl?.id) return;
    this.router.navigate(['/vinyl-form', this.vinyl.id]);
  }
}
