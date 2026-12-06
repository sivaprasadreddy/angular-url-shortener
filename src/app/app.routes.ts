import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { PageNotFound } from './pages/page-not-found/page-not-found';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((mod) => mod.Login),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then((mod) => mod.Register),
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home').then((mod) => mod.Home),
  },
  {
    path: 'my-urls',
    loadComponent: () => import('./pages/my-urls/myurls').then((mod) => mod.MyUrls),
    canActivate: [authGuard],
  },
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./pages/admin/admin').then((mod) => mod.Admin),
    canActivate: [authGuard],
  },
  {
    path: '**',
    component: PageNotFound,
  },
];
