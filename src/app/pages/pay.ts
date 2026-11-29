import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Api, errorMessage } from '../core/api';
import { newKey } from '../core/format';
import { Booking, PaymentMethod } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [FormsModule, ...UI],
  template: `
    <div class="page" style="max-width:520px">
      <div class="card">
        <div class="eyebrow">Checkout</div>
        <h1>Complete payment</h1>
        @if (booking(); as b) {
          <p class="small muted">Ref <span class="mono">{{ b.bookingRef }}</span> · {{ b.origin }} → {{ b.destination }}</p>
          <div class="num" style="font-size:22px;font-weight:700;margin:10px 0">{{ b.flightCharges | money }}</div>
        }
        @if (error()) { <div class="alert bad">{{ error() }}</div> }
        <form (ngSubmit)="pay()" style="display:grid;gap:12px;margin-top:14px">
          <label>Payment method
            <select [(ngModel)]="method" name="method">
              <option value="CARD">Card</option>
              <option value="UPI">UPI</option>
              <option value="NET_BANKING">Net banking</option>
            </select>
          </label>
          <button class="btn" [disabled]="busy()">{{ busy() ? 'Processing...' : 'Pay & confirm booking' }}</button>
        </form>
      </div>
    </div>
  `,
})
export class PayPage implements OnInit {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id = Number(this.route.snapshot.paramMap.get('id'));
  booking = signal<Booking | null>(null);
  method: PaymentMethod = 'CARD';
  idempotencyKey = newKey();
  busy = signal(false);
  error = signal('');

  ngOnInit() {
    this.api.booking(this.id).subscribe({ next: b => this.booking.set(b), error: err => this.error.set(errorMessage(err)) });
  }

  pay() {
    this.busy.set(true);
    this.error.set('');
    this.api.pay(this.id, this.method, this.idempotencyKey).subscribe({
      next: () => this.router.navigate(['/invoice', this.id]),
      error: err => { this.error.set(errorMessage(err)); this.busy.set(false); },
    });
  }
}
