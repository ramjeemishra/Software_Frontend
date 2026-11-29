import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, errorMessage } from '../core/api';
import { Booking } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [...UI],
  template: `
    <div class="page">
      <div class="page-head"><div><div class="eyebrow">Dispatch</div><h1>Flight Operations</h1></div></div>
      @if (error()) { <div class="alert bad">{{ error() }}</div> }
      <div class="card">
        <h3>All Bookings</h3>
        <table class="tbl">
          <thead><tr><th>Ref</th><th>Customer</th><th>Aircraft</th><th>Route</th><th>Departure</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            @for (b of bookings(); track b.id) {
              <tr>
                <td class="mono">{{ b.bookingRef }}</td>
                <td>{{ b.customer.fullName }}</td>
                <td>{{ b.aircraft.registration }}</td>
                <td>{{ b.origin }} → {{ b.destination }}</td>
                <td>{{ b.departureTime | when }}</td>
                <td><app-status [value]="b.status" /></td>
                <td>
                  @if (b.status === 'CONFIRMED') { <button class="btn sm" (click)="depart(b.id)">Depart</button> }
                  @if (b.status === 'IN_FLIGHT') { <button class="btn sm" (click)="complete(b.id)">Complete</button> }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="muted">No bookings found.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class OperationsPage implements OnInit {
  private api = inject(Api);
  bookings = signal<Booking[]>([]);
  error = signal('');
  ngOnInit() { this.load(); }
  load() { this.api.bookings().subscribe({ next: d => this.bookings.set(d), error: e => this.error.set(errorMessage(e)) }); }
  depart(id: number) { this.api.depart(id).subscribe({ next: () => this.load(), error: e => this.error.set(errorMessage(e)) }); }
  complete(id: number) { this.api.complete(id).subscribe({ next: () => this.load(), error: e => this.error.set(errorMessage(e)) }); }
}
