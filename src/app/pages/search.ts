import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api, errorMessage } from '../core/api';
import { addDays, localDateTime, today } from '../core/format';
import { AircraftCategory, AvailableAircraft } from '../core/models';
import { UI } from '../core/ui';

@Component({
  imports: [FormsModule, ...UI],
  template: `
    <div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">Private Charter</div>
          <h1>Charter a flight</h1>
          <p>Search real-time aircraft availability with automatic turnaround checks.</p>
        </div>
      </div>

      <form class="card" (ngSubmit)="search()" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;align-items:end">
        <label>Date <input type="date" [(ngModel)]="date" name="date" required /></label>
        <label>Departure <input type="time" [(ngModel)]="time" name="time" required /></label>
        <label>Flight hours <input type="number" [(ngModel)]="hours" name="hours" min="1" max="24" required /></label>
        <label>Passengers <input type="number" [(ngModel)]="passengers" name="passengers" min="1" max="20" required /></label>
        <label>Category
          <select [(ngModel)]="category" name="category">
            <option value="">All categories</option>
            <option value="TURBOPROP">Turboprop</option>
            <option value="LIGHT_JET">Light jet</option>
            <option value="MIDSIZE_JET">Midsize jet</option>
            <option value="HEAVY_JET">Heavy jet</option>
          </select>
        </label>
        <button class="btn" [disabled]="busy()">{{ busy() ? 'Searching...' : 'Find aircraft' }}</button>
      </form>

      @if (error()) { <div class="alert bad" style="margin-top:16px">{{ error() }}</div> }

      <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;margin-top:20px">
        @for (item of results(); track item.aircraft.id) {
          <div class="card">
            <div class="card-head">
              <div>
                <strong>{{ item.aircraft.model }}</strong>
                <div class="small muted">{{ item.aircraft.manufacturer }} · {{ item.aircraft.registration }}</div>
              </div>
              <app-status [value]="item.aircraft.category" />
            </div>
            <p class="small muted">{{ item.aircraft.seats }} seats · {{ item.aircraft.rangeKm }} km range · Base {{ item.aircraft.homeBase }}</p>
            <div class="card-head" style="margin-top:12px;margin-bottom:0">
              <div>
                <div class="num" style="font-size:18px;font-weight:700">{{ item.total | money }}</div>
                <div class="small muted">{{ item.hours }}h + tax</div>
              </div>
              <button class="btn sm" (click)="select(item)">Book charter</button>
            </div>
          </div>
        } @empty {
          @if (!busy()) { <p class="muted">No available aircraft match your criteria.</p> }
        }
      </div>
    </div>
  `,
})
export class SearchPage implements OnInit {
  private api = inject(Api);
  private router = inject(Router);

  date = addDays(today(), 2);
  time = '10:00';
  hours = 2;
  passengers = 4;
  category: AircraftCategory | '' = '';
  busy = signal(false);
  error = signal('');
  results = signal<AvailableAircraft[]>([]);

  ngOnInit() { this.search(); }

  search() {
    this.busy.set(true);
    this.error.set('');
    this.api.available(localDateTime(this.date, this.time), this.hours, this.passengers, this.category || null).subscribe({
      next: list => { this.results.set(list); this.busy.set(false); },
      error: err => { this.error.set(errorMessage(err)); this.busy.set(false); },
    });
  }

  select(item: AvailableAircraft) {
    this.router.navigate(['/book', item.aircraft.id], {
      queryParams: { departure: localDateTime(this.date, this.time), hours: this.hours, passengers: this.passengers },
    });
  }
}
