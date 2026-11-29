import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, errorMessage } from '../core/api';
import { Dashboard } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [...UI],
  template: `
    <div class="page">
      <div class="page-head">
        <div><div class="eyebrow">Overview</div><h1>Operations Dashboard</h1></div>
      </div>
      @if (error()) { <div class="alert bad">{{ error() }}</div> }
      @if (data(); as d) {
        <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px">
          <div class="card"><div class="small muted">Active Fleet</div><div class="num" style="font-size:26px;font-weight:700">{{ d.active }} / {{ d.totalAircraft }}</div></div>
          <div class="card"><div class="small muted">Departures Today</div><div class="num" style="font-size:26px;font-weight:700">{{ d.departuresToday }}</div></div>
          <div class="card"><div class="small muted">In Flight</div><div class="num" style="font-size:26px;font-weight:700">{{ d.inFlight }}</div></div>
          <div class="card"><div class="small muted">Upcoming Confirmed</div><div class="num" style="font-size:26px;font-weight:700">{{ d.upcomingConfirmed }}</div></div>
          <div class="card"><div class="small muted">Pending Payments</div><div class="num" style="font-size:26px;font-weight:700">{{ d.pendingPayments }}</div></div>
          <div class="card"><div class="small muted">Open Maintenance</div><div class="num" style="font-size:26px;font-weight:700">{{ d.openMaintenance }}</div></div>
          <div class="card"><div class="small muted">Utilization (30d)</div><div class="num" style="font-size:26px;font-weight:700">{{ d.utilizationLast30Days }}%</div></div>
          <div class="card"><div class="small muted">Revenue This Month</div><div class="num" style="font-size:26px;font-weight:700">{{ d.revenueThisMonth | money }}</div></div>
        </div>
      }
    </div>
  `,
})
export class DashboardPage implements OnInit {
  private api = inject(Api);
  data = signal<Dashboard | null>(null);
  error = signal('');
  ngOnInit() { this.api.dashboard().subscribe({ next: d => this.data.set(d), error: e => this.error.set(errorMessage(e)) }); }
}
