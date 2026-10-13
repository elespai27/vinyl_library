import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UsersLocationsPage } from './users-locations.page';

describe('UsersLocationsPage', () => {
  let component: UsersLocationsPage;
  let fixture: ComponentFixture<UsersLocationsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UsersLocationsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
