import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Auth } from '../core/auth';

@Component({
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page" style="max-width:440px">
      <div class="card">
        <div class="eyebrow">Account</div>
        <h1>Sign in</h1>
        <p class="muted small">Access charter bookings, operations, or maintenance.</p>
        @if (error()) { <div class="alert bad">{{ error() }}</div> }
        <form (ngSubmit)="submit()" style="display:grid;gap:12px;margin-top:16px">
          <label>Email <input type="email" [(ngModel)]="email" name="email" required /></label>
          <label>Password <input type="password" [(ngModel)]="password" name="password" required /></label>
          <button class="btn" [disabled]="busy()">{{ busy() ? 'Signing in...' : 'Sign in' }}</button>
        </form>
        <p class="small muted" style="margin-top:14px">New customer? <a routerLink="/register">Create an account</a></p>
      </div>
    </div>
  `,
})
export class LoginPage {
  private auth = inject(Auth);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = '';
  password = '';
  busy = signal(false);
  error = signal('');

  submit() {
    this.busy.set(true);
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: res => {
        const next = this.route.snapshot.queryParamMap.get('next');
        this.router.navigateByUrl(next || this.auth.homeFor(res.user.role));
      },
      error: err => {
        this.error.set(errorMessage(err));
        this.busy.set(false);
      },
    });
  }
}
