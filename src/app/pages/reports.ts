import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, errorMessage } from '../core/api';
import { downloadBlob } from '../core/format';
import { StatusCount } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [...UI],
  template: `
    <div class="page">
      <div class="page-head">
        <div><div class="eyebrow">Analytics</div><h1>Reports &amp; Exports</h1></div>
        <div style="display:flex;gap:8px">
          <button class="btn sm" (click)="exportCsv('bookings')">Export Bookings CSV</button>
          <button class="btn ghost sm" (click)="exportCsv('maintenance')">Export Maintenance CSV</button>
        </div>
      </div>
      @if (error()) { <div class="alert bad">{{ error() }}</div> }
      <div class="card">
        <h3>Booking Status Summary</h3>
        <table class="tbl">
          <thead><tr><th>Status</th><th class="right">Count</th></tr></thead>
          <tbody>
            @for (row of summary(); track row.status) {
              <tr><td><app-status [value]="row.status" /></td><td class="right num">{{ row.count }}</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class ReportsPage implements OnInit {
  private api = inject(Api);
  summary = signal<StatusCount[]>([]);
  error = signal('');
  ngOnInit() { this.api.bookingSummary().subscribe({ next: d => this.summary.set(d), error: e => this.error.set(errorMessage(e)) }); }
  exportCsv(type: string) {
    this.api.csv(type).subscribe({ next: blob => downloadBlob(blob, `${type}.csv`), error: e => this.error.set(errorMessage(e)) });
  }
}
