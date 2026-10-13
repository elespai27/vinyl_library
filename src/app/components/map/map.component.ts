import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { User } from 'src/app/interfaces/user';
import { GoogleMapsModule } from '@angular/google-maps';
import { CommonModule } from '@angular/common';

type UserWithValidGeolocation = User & {
  geolocation: { lat: number; lng: number; address: string };
};

@Component({
  selector: 'app-map',
  standalone: true,
  templateUrl: './map.component.html',
  imports: [GoogleMapsModule, CommonModule],
  styleUrls: ['./map.component.scss'],
})
export class MapComponent implements OnInit, OnChanges {
  @Input() userLocations: User[] = [];
  @Input() currentUserId?: string;

  center: google.maps.LatLngLiteral = {
    lat: 40.4168,
    lng: -3.7038,
  };

  zoom = 6;

  markers: google.maps.LatLngLiteral[] = [];
  markerOptions: google.maps.MarkerOptions = {
    draggable: false,
  };

  mapOptions: google.maps.MapOptions = {
    mapTypeId: 'roadmap',
    zoomControl: true,
    scrollwheel: true,
    disableDoubleClickZoom: false,
    maxZoom: 18,
    minZoom: 3,
  };

  constructor() {}

  ngOnInit() {
    this.updateMarkersFromUsers();
  }

  ngOnChanges() {
    this.updateMarkersFromUsers();
  }

  private hasValidGeolocation(user: User): user is UserWithValidGeolocation {
    return !!user.geolocation &&
      typeof user.geolocation.lat === 'number' &&
      typeof user.geolocation.lng === 'number';
  }

  updateMarkersFromUsers() {
    const usersWithLocation = this.userLocations.filter((user): user is UserWithValidGeolocation =>
      this.hasValidGeolocation(user)
    );

    this.markers = usersWithLocation.map((user) => ({
      lat: user.geolocation.lat,
      lng: user.geolocation.lng,
    }));

    const currentUser = usersWithLocation.find(
      (user) => user.id === this.currentUserId
    );

    if (currentUser) {
      this.center = {
        lat: currentUser.geolocation.lat,
        lng: currentUser.geolocation.lng,
      };
      this.zoom = 10;
      return;
    }

    if (this.markers.length > 0) {
      this.center = this.markers[0];
      this.zoom = this.markers.length > 1 ? 4 : 10;
    }
  }
}
