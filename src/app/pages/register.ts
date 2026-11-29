import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Auth } from '../core/auth';

@Component({
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page" style="max-width:460px">
      <div class="card">
        <div class="eyebrow">New Customer</div>
        <h1>Create account</h1>
        @if (error()) { <div class="alert bad">{{ error() }}</div> }
        <form (ngSubmit)="submit()" style="display:grid;gap:12px;margin-top:16px">
          <label>Full name <input [(ngModel)]="fullName" name="fullName" required /></label>
          <label>Email <input type="email" [(ngModel)]="email" name="email" required /></label>
          <label>Phone <input [(ngModel)]="phone" name="phone" /></label>
          <label>Password <input type="password" [(ngModel)]="password" name="password" required minlength="6" /></label>
          <button class="btn" [disabled]="busy()">{{ busy() ? 'Creating...' : 'Create account' }}</button>
        </form>
        <p class="small muted" style="margin-top:14px">Already have an account? <a routerLink="/login">Sign in</a></p>
      </div>
    </div>
  `,
})
export class RegisterPage {
  private auth = inject(Auth);
  private router = inject(Router);

  fullName = '';
  email = '';
  phone = '';
  password = '';
  busy = signal(false);
  error = signal('');

  submit() {
    this.busy.set(true);
    this.error.set('');
    this.auth.register({ fullName: this.fullName, email: this.email, password: this.password, phone: this.phone || undefined }).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: err => {
        this.error.set(errorMessage(err));
        this.busy.set(false);
      },
    });
  }
}
