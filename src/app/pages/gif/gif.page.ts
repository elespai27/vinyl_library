import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { FooterNavComponent } from 'src/app/components/footer-nav/footer-nav.component';

@Component({
  selector: 'app-gif',
  templateUrl: './gif.page.html',
  styleUrls: ['./gif.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, FooterNavComponent]
})
export class GifPage  {}
