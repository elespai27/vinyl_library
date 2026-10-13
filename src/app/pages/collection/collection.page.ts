import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VinylService } from 'src/app/services/vinyl.service';
// import { AuthService } from 'src/app/services/auth.service';
import { Vinyl } from 'src/app/interfaces/vinyl';
import { Router } from '@angular/router';
import { FooterNavComponent } from 'src/app/components/footer-nav/footer-nav.component';
import {
  IonContent,
  IonIcon,
  IonCardContent,
  IonCardTitle,
  IonCardSubtitle,
  IonCardHeader,
  IonCard,
  IonCol,
  IonRow,
  IonGrid,
  IonSearchbar,
  IonToolbar,
  IonHeader,
  IonTitle,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-collection',
  templateUrl: './collection.page.html',
  styleUrls: ['./collection.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonTitle,
    IonToolbar,
    IonSearchbar,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCardContent,
    IonIcon,
    IonContent,
    CommonModule,
    FormsModule,
    FooterNavComponent,
  ],
})
export class CollectionPage implements OnInit {
  vinyls: Vinyl[] = [];
  filteredVinyls: Vinyl[] = [];
  loading = true;
  error = '';
  searchTerm = '';
  totalCollectionValue = 0;
  valuedVinylsCount = 0;
  unvaluedVinylsCount = 0;
  collectionCurrency = 'EUR';

  constructor(
    private vinylService: VinylService,
    // private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.vinylService.getUserVinyls().subscribe({
      next: (vinylArray) => {
        this.vinyls = vinylArray;
        this.filteredVinyls = [...vinylArray];
        this.calculateCollectionValue();
        this.loading = false;
      },
      error: () => {
        this.error = 'Error loading collection';
        this.loading = false;
      },
    });
  }

  filterVinyls() {
    const term = this.searchTerm.toLowerCase().trim();

    if (term === '') {
      this.filteredVinyls = [...this.vinyls]; //a shallow copy of the array
    } else {
      this.filteredVinyls = this.vinyls.filter((vinyl) => {
        const matchesArtist = vinyl.artist?.toLowerCase().includes(term);
        const matchesTitle = vinyl.title?.toLowerCase().includes(term);
        return matchesArtist || matchesTitle;
      });
    }
  }

  goToVinylDetail(id: string | undefined) {
    if (!id) {
      console.error('Vinyl ID is missing');
      return;
    }
    this.router.navigate(['/vinyl-detail', id]);
  }
  private calculateCollectionValue() {
    let total = 0;
    let valued = 0;
    let unvalued = 0;

    for (const vinyl of this.vinyls) {
      const value = this.getVinylMarketValue(vinyl);

      if (value !== null) {
        total += value;
        valued++;
      } else {
        unvalued++;
      }
    }

    this.totalCollectionValue = Number(total.toFixed(2));
    this.valuedVinylsCount = valued;
    this.unvaluedVinylsCount = unvalued;

    const firstCurrency = this.vinyls.find((v) => !!v.currency)?.currency;
    this.collectionCurrency = firstCurrency || 'EUR';
  }

  private getVinylMarketValue(vinyl: Vinyl): number | null {
    if (
      typeof vinyl.estimatedValue === 'number' &&
      !isNaN(vinyl.estimatedValue)
    ) {
      return vinyl.estimatedValue;
    }
    if (
      typeof vinyl.marketLowestPrice === 'number' &&
      !isNaN(vinyl.marketLowestPrice)
    ) {
      return vinyl.marketLowestPrice;
    }

    return null;
  }
}
