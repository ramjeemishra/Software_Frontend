import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, errorMessage } from '../core/api';
import { User } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [...UI],
  template: `
    <div class="page">
      <div class="page-head"><div><div class="eyebrow">Admin</div><h1>Users &amp; Staff</h1></div></div>
      @if (error()) { <div class="alert bad">{{ error() }}</div> }
      <div class="card">
        <table class="tbl">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            @for (u of users(); track u.id) {
              <tr>
                <td>{{ u.fullName }}</td>
                <td>{{ u.email }}</td>
                <td>{{ u.role | label }}</td>
                <td>{{ u.active ? 'Active' : 'Inactive' }}</td>
                <td><button class="btn ghost sm" (click)="toggle(u)">{{ u.active ? 'Deactivate' : 'Activate' }}</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminUsersPage implements OnInit {
  private api = inject(Api);
  users = signal<User[]>([]);
  error = signal('');
  ngOnInit() { this.load(); }
  load() { this.api.users().subscribe({ next: d => this.users.set(d), error: e => this.error.set(errorMessage(e)) }); }
  toggle(u: User) { this.api.setUserActive(u.id, !u.active).subscribe({ next: () => this.load(), error: e => this.error.set(errorMessage(e)) }); }
}
