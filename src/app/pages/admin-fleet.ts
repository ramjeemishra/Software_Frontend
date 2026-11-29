import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, errorMessage } from '../core/api';
import { Aircraft, AircraftStatus } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [...UI],
  template: `
    <div class="page">
      <div class="page-head"><div><div class="eyebrow">Admin</div><h1>Fleet Management</h1></div></div>
      @if (error()) { <div class="alert bad">{{ error() }}</div> }
      <div class="card">
        <table class="tbl">
          <thead><tr><th>Reg</th><th>Model</th><th>Category</th><th>Seats</th><th class="right">Hourly Rate</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            @for (a of fleet(); track a.id) {
              <tr>
                <td class="mono">{{ a.registration }}</td>
                <td>{{ a.manufacturer }} {{ a.model }}</td>
                <td>{{ a.category | label }}</td>
                <td>{{ a.seats }}</td>
                <td class="right num">{{ a.hourlyRate | money }}</td>
                <td><app-status [value]="a.status" /></td>
                <td>
                  @if (a.status !== 'ACTIVE') { <button class="btn sm" (click)="setStatus(a.id, 'ACTIVE')">Activate</button> }
                  @if (a.status === 'ACTIVE') { <button class="btn ghost sm" (click)="setStatus(a.id, 'GROUNDED')">Ground</button> }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminFleetPage implements OnInit {
  private api = inject(Api);
  fleet = signal<Aircraft[]>([]);
  error = signal('');
  ngOnInit() { this.load(); }
  load() { this.api.fleet().subscribe({ next: d => this.fleet.set(d), error: e => this.error.set(errorMessage(e)) }); }
  setStatus(id: number, status: AircraftStatus) {
    this.api.setAircraftStatus(id, status).subscribe({ next: () => this.load(), error: e => this.error.set(errorMessage(e)) });
  }
}
