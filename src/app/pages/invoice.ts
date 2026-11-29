import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Api, errorMessage } from '../core/api';
import { Invoice } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [...UI],
  template: `
    <div class="page" style="max-width:760px">
      @if (error()) { <div class="alert bad">{{ error() }}</div> }
      @if (invoice(); as inv) {
        <div class="card">
          <div class="card-head">
            <div>
              <div class="eyebrow">Tax Invoice</div>
              <h1>{{ inv.booking.bookingRef }}</h1>
              <p class="small muted">{{ inv.booking.origin }} → {{ inv.booking.destination }} · {{ inv.booking.departureTime | when }}</p>
            </div>
            <app-status [value]="inv.booking.status" />
          </div>
          <table class="tbl">
            <tbody>
              <tr><td>Charter flight ({{ inv.booking.hours }}h)</td><td class="right num">{{ inv.flightCharges | money }}</td></tr>
              @for (c of inv.extraCharges; track c.id) {
                <tr><td>{{ c.description }}</td><td class="right num">{{ c.amount | money }}</td></tr>
              }
              <tr><td>Tax ({{ inv.taxRate * 100 }}%)</td><td class="right num">{{ inv.tax | money }}</td></tr>
              <tr><th>Total</th><th class="right num">{{ inv.total | money }}</th></tr>
              <tr><td>Paid</td><td class="right num">{{ inv.paid | money }}</td></tr>
              <tr><th>Balance Due</th><th class="right num">{{ inv.balanceDue | money }}</th></tr>
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class InvoicePage implements OnInit {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  invoice = signal<Invoice | null>(null);
  error = signal('');

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.invoice(id).subscribe({ next: d => this.invoice.set(d), error: e => this.error.set(errorMessage(e)) });
  }
}
