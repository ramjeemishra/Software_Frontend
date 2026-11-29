import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, errorMessage } from '../core/api';
import { Booking } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [RouterLink, ...UI],
  template: `
    <div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">Reservations</div>
          <h1>My bookings</h1>
        </div>
        <a class="btn sm" routerLink="/">New charter</a>
      </div>
      @if (error()) { <div class="alert bad">{{ error() }}</div> }
      <div class="card">
        <table class="tbl">
          <thead><tr><th>Ref</th><th>Route</th><th>Aircraft</th><th>Departure</th><th>Status</th><th class="right">Amount</th><th>Actions</th></tr></thead>
          <tbody>
            @for (b of bookings(); track b.id) {
              <tr>
                <td class="mono">{{ b.bookingRef }}</td>
                <td>{{ b.origin }} → {{ b.destination }}</td>
                <td>{{ b.aircraft.model }}</td>
                <td>{{ b.departureTime | when }}</td>
                <td><app-status [value]="b.status" /></td>
                <td class="right num">{{ b.flightCharges | money }}</td>
                <td>
                  @if (b.status === 'PENDING_PAYMENT') { <a [routerLink]="['/pay', b.id]">Pay</a> · }
                  <a [routerLink]="['/invoice', b.id]">Invoice</a>
                  @if (b.status === 'PENDING_PAYMENT' || b.status === 'CONFIRMED') {
                    · <button class="btn ghost sm" (click)="cancel(b.id)">Cancel</button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="muted">No bookings yet.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class MyBookingsPage implements OnInit {
  private api = inject(Api);
  bookings = signal<Booking[]>([]);
  error = signal('');

  ngOnInit() { this.load(); }
  load() { this.api.myBookings().subscribe({ next: d => this.bookings.set(d), error: e => this.error.set(errorMessage(e)) }); }
  cancel(id: number) { this.api.cancel(id).subscribe({ next: () => this.load(), error: e => this.error.set(errorMessage(e)) }); }
}
