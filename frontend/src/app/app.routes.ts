import { Routes } from '@angular/router';

import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/home-page.component').then((m) => m.HomePageComponent),
      },
      {
        path: 'about',
        loadComponent: () => import('./pages/about-page.component').then((m) => m.AboutPageComponent),
      },
      {
        path: 'contact',
        loadComponent: () => import('./pages/contact-page.component').then((m) => m.ContactPageComponent),
      },
      {
        path: 'books',
        loadComponent: () => import('./pages/books-page.component').then((m) => m.BooksPageComponent),
      },
      {
        path: 'books/:slug',
        loadComponent: () => import('./pages/book-detail-page.component').then((m) => m.BookDetailPageComponent),
      },
      {
        path: 'auth',
        canActivate: [guestGuard],
        loadComponent: () => import('./pages/auth-page.component').then((m) => m.AuthPageComponent),
      },
    ],
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./layouts/dashboard-layout.component').then((m) => m.DashboardLayoutComponent),
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'my-books' },
          {
            path: 'my-books',
            loadComponent: () => import('./pages/dashboard-my-books-page.component').then((m) => m.DashboardMyBooksPageComponent),
          },
          {
            path: 'all-books',
            loadComponent: () => import('./pages/dashboard-all-books-page.component').then((m) => m.DashboardAllBooksPageComponent),
          },
          {
            path: 'notes',
            loadComponent: () => import('./pages/dashboard-notes-page.component').then((m) => m.DashboardNotesPageComponent),
          },
          {
            path: 'profile',
            loadComponent: () => import('./pages/profile-page.component').then((m) => m.ProfilePageComponent),
          },
          {
            path: 'books/:slug/payment',
            loadComponent: () => import('./pages/payment-page.component').then((m) => m.PaymentPageComponent),
          },
        ],
      },
      {
        path: 'books/:slug/read',
        loadComponent: () => import('./pages/reader-page.component').then((m) => m.ReaderPageComponent),
      },
    ],
  },
  {
    path: 'admin/login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/admin-login-page.component').then((m) => m.AdminLoginPageComponent),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./layouts/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
      },
      {
        path: 'books',
        loadComponent: () => import('./pages/admin-books-page.component').then((m) => m.AdminBooksPageComponent),
      },
      {
        path: 'payments',
        loadComponent: () => import('./pages/admin-payments-page.component').then((m) => m.AdminPaymentsPageComponent),
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/admin-users-page.component').then((m) => m.AdminUsersPageComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
