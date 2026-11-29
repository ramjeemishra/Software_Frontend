import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, errorMessage } from '../core/api';
import { Maintenance, MaintenanceStatus } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [...UI],
  template: `
    <div class="page">
      <div class="page-head"><div><div class="eyebrow">Engineering</div><h1>Maintenance Jobs</h1></div></div>
      @if (error()) { <div class="alert bad">{{ error() }}</div> }
      <div class="card">
        <table class="tbl">
          <thead><tr><th>Aircraft</th><th>Type</th><th>Title</th><th>Window</th><th>Engineer</th><th>Status</th><th>Update</th></tr></thead>
          <tbody>
            @for (m of jobs(); track m.id) {
              <tr>
                <td class="mono">{{ m.aircraft.registration }}</td>
                <td><app-status [value]="m.type" /></td>
                <td>{{ m.title }}</td>
                <td>{{ m.startTime | when }}</td>
                <td>{{ m.engineer?.fullName || 'Unassigned' }}</td>
                <td><app-status [value]="m.status" /></td>
                <td>
                  @if (m.status === 'SCHEDULED') { <button class="btn sm" (click)="setStatus(m.id, 'IN_PROGRESS')">Start</button> }
                  @if (m.status === 'IN_PROGRESS') { <button class="btn sm" (click)="setStatus(m.id, 'COMPLETED')">Complete</button> }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="muted">No maintenance records.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class MaintenancePage implements OnInit {
  private api = inject(Api);
  jobs = signal<Maintenance[]>([]);
  error = signal('');
  ngOnInit() { this.load(); }
  load() { this.api.maintenance().subscribe({ next: d => this.jobs.set(d), error: e => this.error.set(errorMessage(e)) }); }
  setStatus(id: number, status: MaintenanceStatus) {
    this.api.setMaintenanceStatus(id, status).subscribe({ next: () => this.load(), error: e => this.error.set(errorMessage(e)) });
  }
}
