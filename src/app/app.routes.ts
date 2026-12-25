import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('./components/home-page/home-page').then((m) => m.HomePage),
  },
  {
    path: 'wishlist',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/watch-list-page/watch-list-page').then((m) => m.WatchListPage),
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('./components/details-page/details-page').then((m) => m.DetailsPage),
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./components/register-page/register-page').then((m) => m.RegisterPage),
  },
  {
    path: 'setting',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/setting-page/setting-page').then((m) => m.SettingPage),
  },
  {
    path: '**',
    loadComponent: () => import('./components/not-found/not-found').then((m) => m.NotFound),
  },
];
