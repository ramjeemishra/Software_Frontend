import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/search').then(m => m.SearchPage), title: 'Charter a flight' },
  { path: 'login', loadComponent: () => import('./pages/login').then(m => m.LoginPage), title: 'Sign in' },
  { path: 'register', loadComponent: () => import('./pages/register').then(m => m.RegisterPage), title: 'Create account' },
  { path: 'book/:aircraftId', canActivate: [authGuard], loadComponent: () => import('./pages/book').then(m => m.BookPage), title: 'Confirm booking' },
  { path: 'pay/:id', canActivate: [authGuard], loadComponent: () => import('./pages/pay').then(m => m.PayPage), title: 'Payment' },
  { path: 'my-bookings', canActivate: [authGuard], loadComponent: () => import('./pages/my-bookings').then(m => m.MyBookingsPage), title: 'My bookings' },
  { path: 'invoice/:id', canActivate: [authGuard], loadComponent: () => import('./pages/invoice').then(m => m.InvoicePage), title: 'Invoice' },
  { path: 'dashboard', canActivate: [roleGuard('ADMIN', 'OPERATIONS')], loadComponent: () => import('./pages/dashboard').then(m => m.DashboardPage), title: 'Dashboard' },
  { path: 'operations', canActivate: [roleGuard('ADMIN', 'OPERATIONS')], loadComponent: () => import('./pages/operations').then(m => m.OperationsPage), title: 'Flight operations' },
  { path: 'maintenance', canActivate: [roleGuard('ADMIN', 'OPERATIONS', 'ENGINEER')], loadComponent: () => import('./pages/maintenance').then(m => m.MaintenancePage), title: 'Maintenance' },
  { path: 'admin/fleet', canActivate: [roleGuard('ADMIN')], loadComponent: () => import('./pages/admin-fleet').then(m => m.AdminFleetPage), title: 'Fleet' },
  { path: 'admin/users', canActivate: [roleGuard('ADMIN')], loadComponent: () => import('./pages/admin-users').then(m => m.AdminUsersPage), title: 'Users' },
  { path: 'admin/reports', canActivate: [roleGuard('ADMIN')], loadComponent: () => import('./pages/reports').then(m => m.ReportsPage), title: 'Reports' },
  { path: '**', redirectTo: '' },
];
