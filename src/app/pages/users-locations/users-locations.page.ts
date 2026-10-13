import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonToolbar, IonTitle } from '@ionic/angular/standalone';
import { User } from 'src/app/interfaces/user';
import { UserService } from 'src/app/services/user.service';
import { MapComponent } from "src/app/components/map/map.component";
import { FooterNavComponent } from "src/app/components/footer-nav/footer-nav.component";
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-users-locations',
  templateUrl: './users-locations.page.html',
  styleUrls: ['./users-locations.page.scss'],
  standalone: true,
  imports: [IonTitle, IonToolbar, IonHeader, CommonModule, FormsModule, MapComponent, IonContent, FooterNavComponent]
})
export class UsersLocationsPage implements OnInit {
  usersWithLocation: User[] = [];
  currentUserId?: string;

  constructor(private userService: UserService, private authService: AuthService) { }

  ngOnInit() {
  this.authService.getCurrentUser().subscribe(user => {
    this.currentUserId = user?.uid;
  });

  this.userService.getMe().subscribe(user => {
  this.usersWithLocation = user.geolocation ? [user] : [];
});
}

}
