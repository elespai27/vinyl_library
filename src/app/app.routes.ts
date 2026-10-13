import { Routes } from '@angular/router';
import { AuthGuard } from './auth-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'collection',
    pathMatch: 'full',
  },
  // RUTAS PÚBLICAS (solo para usuarios NO autenticados)
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then( m => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then( m => m.RegisterPage),
  },
  // RUTAS PRIVADAS (solo para usuarios autenticados)
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.page').then( m => m.ProfilePage),
    canActivate: [AuthGuard]
  },
  {
    path: 'collection',
    loadComponent: () => import('./pages/collection/collection.page').then( m => m.CollectionPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'vinyl-detail/:id',
    loadComponent: () => import('./pages/vinyl-detail/vinyl-detail.page').then( m => m.VinylDetailPage),
    canActivate: [AuthGuard]
  },
  // AÑADIR vinilo nuevo (SIN :id)
  {
    path: 'vinyl-form',
    loadComponent: () => import('./pages/vinyl-form/vinyl-form.page').then( m => m.VinylFormPage),
    canActivate: [AuthGuard]
  },
  // EDITAR vinilo existente (CON :id)
  {
    path: 'vinyl-form/:id',
    loadComponent: () => import('./pages/vinyl-form/vinyl-form.page').then( m => m.VinylFormPage),
    canActivate: [AuthGuard]
  },
  {
    path: 'users-locations',
    loadComponent: () => import('./pages/users-locations/users-locations.page').then( m => m.UsersLocationsPage)
  },
  {
  path: 'gif',
  loadComponent: () => import('./pages/gif/gif.page').then(m => m.GifPage),
  canActivate: [AuthGuard]
},

];
