import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Aircraft, AircraftCategory, AircraftStatus, AuditEntry, AuthResponse, AvailableAircraft, Booking, BookingStatus, Charge,
  Dashboard, Invoice, Maintenance, MaintenanceStatus, MaintenanceType, Notification, Payment, PaymentMethod, RevenueRow, Role,
  StatusCount, TransactionRow, User, UtilizationRow,
} from './models';

export type AircraftBody = Omit<Aircraft, 'id' | 'status'>;

/** One method per backend endpoint. */
@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  readonly base = environment.apiUrl;

  // auth
  login(email: string, password: string) { return this.http.post<AuthResponse>(`${this.base}/auth/login`, { email, password }); }
  register(body: { fullName: string; email: string; password: string; phone?: string }) {
    return this.http.post<AuthResponse>(`${this.base}/auth/register`, body);
  }
  me() { return this.http.get<User>(`${this.base}/auth/me`); }
  myNotifications() { return this.http.get<Notification[]>(`${this.base}/notifications/my`); }

  // fleet
  fleet() { return this.http.get<Aircraft[]>(`${this.base}/aircraft`); }
  saveAircraft(id: number | null, body: AircraftBody) {
    return id ? this.http.put<Aircraft>(`${this.base}/aircraft/${id}`, body) : this.http.post<Aircraft>(`${this.base}/aircraft`, body);
  }
  setAircraftStatus(id: number, status: AircraftStatus) { return this.http.patch<Aircraft>(`${this.base}/aircraft/${id}/status`, { status }); }
  available(departure: string, hours: number, passengers: number, category?: AircraftCategory | null) {
    let params = new HttpParams().set('departure', departure).set('hours', hours).set('passengers', passengers);
    if (category) params = params.set('category', category);
    return this.http.get<AvailableAircraft[]>(`${this.base}/aircraft/available`, { params });
  }

  // bookings
  book(body: { aircraftId: number; origin: string; destination: string; departureTime: string; hours: number; passengers: number;
               specialRequests?: string; customerEmail?: string }) {
    return this.http.post<Booking>(`${this.base}/bookings`, body);
  }
  myBookings() { return this.http.get<Booking[]>(`${this.base}/bookings/my`); }
  bookings(status?: BookingStatus | '') {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<Booking[]>(`${this.base}/bookings`, { params });
  }
  departures() { return this.http.get<Booking[]>(`${this.base}/bookings/departures`); }
  inFlight() { return this.http.get<Booking[]>(`${this.base}/bookings/in-flight`); }
  booking(id: number) { return this.http.get<Booking>(`${this.base}/bookings/${id}`); }
  cancel(id: number) { return this.http.post<Booking>(`${this.base}/bookings/${id}/cancel`, {}); }
  depart(id: number) { return this.http.post<Booking>(`${this.base}/bookings/${id}/depart`, {}); }
  complete(id: number) { return this.http.post<Booking>(`${this.base}/bookings/${id}/complete`, {}); }
  invoice(id: number) { return this.http.get<Invoice>(`${this.base}/bookings/${id}/invoice`); }
  addCharge(id: number, description: string, amount: number) {
    return this.http.post<Charge>(`${this.base}/bookings/${id}/charges`, { description, amount });
  }

  // payments
  pay(bookingId: number, method: PaymentMethod, idempotencyKey: string, simulateFailure = false) {
    return this.http.post<Payment>(`${this.base}/payments`, { bookingId, method, idempotencyKey, simulateFailure });
  }
  payments() { return this.http.get<Payment[]>(`${this.base}/payments`); }
  refund(id: number) { return this.http.post<Payment>(`${this.base}/payments/${id}/refund`, {}); }

  // maintenance
  maintenance(openOnly = false) { return this.http.get<Maintenance[]>(`${this.base}/maintenance`, { params: { open: openOnly } }); }
  createMaintenance(body: { aircraftId: number; type: MaintenanceType; title: string; notes?: string; startTime: string; endTime: string;
                            engineerId?: number | null }) {
    return this.http.post<Maintenance>(`${this.base}/maintenance`, body);
  }
  assignEngineer(id: number, engineerId: number | null) { return this.http.patch<Maintenance>(`${this.base}/maintenance/${id}/assign`, { engineerId }); }
  setMaintenanceStatus(id: number, status: MaintenanceStatus, notes?: string) {
    return this.http.patch<Maintenance>(`${this.base}/maintenance/${id}/status`, { status, notes });
  }

  // users and audit
  users(role?: Role) {
    const params = role ? new HttpParams().set('role', role) : undefined;
    return this.http.get<User[]>(`${this.base}/users`, { params });
  }
  createUser(body: { fullName: string; email: string; password: string; phone?: string; role: Role }) {
    return this.http.post<User>(`${this.base}/users`, body);
  }
  setUserActive(id: number, value: boolean) { return this.http.patch<User>(`${this.base}/users/${id}/active?value=${value}`, {}); }
  audit() { return this.http.get<AuditEntry[]>(`${this.base}/audit`); }

  // reports
  dashboard() { return this.http.get<Dashboard>(`${this.base}/reports/dashboard`); }
  bookingSummary() { return this.http.get<StatusCount[]>(`${this.base}/reports/bookings`); }
  utilization(from: string, to: string) { return this.http.get<UtilizationRow[]>(`${this.base}/reports/utilization`, { params: { from, to } }); }
  revenue(from: string, to: string) { return this.http.get<RevenueRow[]>(`${this.base}/reports/revenue`, { params: { from, to } }); }
  transactions(from: string, to: string) { return this.http.get<TransactionRow[]>(`${this.base}/reports/transactions`, { params: { from, to } }); }
  maintenanceSchedule() { return this.http.get<Maintenance[]>(`${this.base}/reports/maintenance`); }
  csv(type: string, from?: string, to?: string): Observable<Blob> {
    const params: Record<string, string> = {};
    if (from) params['from'] = from;
    if (to) params['to'] = to;
    return this.http.get(`${this.base}/reports/${type}.csv`, { params, responseType: 'blob' });
  }
}

/** Turns any HTTP error into a message fit to show the user. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Cannot reach the server. Check your connection and try again.';
    const body = err.error;
    if (body?.fields) return Object.entries(body.fields).map(([k, v]) => `${k}: ${v}`).join(' · ');
    if (body?.message) return body.message;
    if (err.status === 401) return 'Your session has expired. Please sign in again.';
    if (err.status === 403) return 'You do not have permission for this action.';
  }
  return 'Something went wrong. Please try again.';
}
