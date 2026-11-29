import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Api, errorMessage } from '../core/api';

@Component({
  imports: [FormsModule],
  template: `
    <div class="page" style="max-width:540px">
      <div class="card">
        <div class="eyebrow">Reservation</div>
        <h1>Confirm booking</h1>
        <p class="muted small">Aircraft #{{ aircraftId }} · {{ departureTime }} · {{ hours }}h · {{ passengers }} pax</p>
        @if (error()) { <div class="alert bad">{{ error() }}</div> }
        <form (ngSubmit)="submit()" style="display:grid;gap:12px;margin-top:16px">
          <label>Origin (e.g. BOM) <input [(ngModel)]="origin" name="origin" required /></label>
          <label>Destination (e.g. DEL) <input [(ngModel)]="destination" name="destination" required /></label>
          <label>Special requests <textarea [(ngModel)]="specialRequests" name="specialRequests" rows="2"></textarea></label>
          <button class="btn" [disabled]="busy()">{{ busy() ? 'Creating hold...' : 'Proceed to payment' }}</button>
        </form>
      </div>
    </div>
  `,
})
export class BookPage {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  aircraftId = Number(this.route.snapshot.paramMap.get('aircraftId'));
  departureTime = this.route.snapshot.queryParamMap.get('departure') || '';
  hours = Number(this.route.snapshot.queryParamMap.get('hours') || 2);
  passengers = Number(this.route.snapshot.queryParamMap.get('passengers') || 1);

  origin = 'Mumbai (BOM)';
  destination = 'Delhi (DEL)';
  specialRequests = '';
  busy = signal(false);
  error = signal('');

  submit() {
    this.busy.set(true);
    this.error.set('');
    this.api.book({
      aircraftId: this.aircraftId,
      origin: this.origin,
      destination: this.destination,
      departureTime: this.departureTime,
      hours: this.hours,
      passengers: this.passengers,
      specialRequests: this.specialRequests || undefined,
    }).subscribe({
      next: b => this.router.navigate(['/pay', b.id]),
      error: err => { this.error.set(errorMessage(err)); this.busy.set(false); },
    });
  }
}
