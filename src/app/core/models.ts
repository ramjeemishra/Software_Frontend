/** Shapes returned by the Spring Boot API (see com.airplane.dto.Views). */

export type Role = 'ADMIN' | 'OPERATIONS' | 'ENGINEER' | 'CUSTOMER';
export type AircraftCategory = 'TURBOPROP' | 'LIGHT_JET' | 'MIDSIZE_JET' | 'HEAVY_JET';
export type AircraftStatus = 'ACTIVE' | 'GROUNDED' | 'RETIRED';
export type BookingStatus = 'PENDING_PAYMENT' | 'CONFIRMED' | 'IN_FLIGHT' | 'COMPLETED' | 'CANCELLED';
export type PaymentMethod = 'CARD' | 'UPI' | 'NET_BANKING' | 'CASH';
export type PaymentStatus = 'SUCCESS' | 'FAILED' | 'REFUNDED';
export type MaintenanceType = 'SCHEDULED_CHECK' | 'REPAIR' | 'INSPECTION';
export type MaintenanceStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: Role;
  active: boolean;
  createdAt: string;
}

export interface AuthResponse { token: string; user: User; }

export interface Aircraft {
  id: number;
  registration: string;
  model: string;
  manufacturer: string;
  category: AircraftCategory;
  seats: number;
  rangeKm: number;
  cruiseSpeedKmh: number;
  hourlyRate: number;
  homeBase: string;
  status: AircraftStatus;
  description: string | null;
}

export interface AvailableAircraft { aircraft: Aircraft; hours: number; flightCharges: number; tax: number; total: number; }

export interface Booking {
  id: number;
  bookingRef: string;
  customer: User;
  aircraft: Aircraft;
  origin: string;
  destination: string;
  /** Local date-time, e.g. 2026-12-10T10:00:00 */
  departureTime: string;
  arrivalTime: string;
  hours: number;
  passengers: number;
  status: BookingStatus;
  flightCharges: number;
  specialRequests: string | null;
  createdAt: string;
  departedAt: string | null;
  completedAt: string | null;
}

export interface Charge { id: number; description: string; amount: number; createdAt: string; }

export interface Payment {
  id: number;
  bookingId: number;
  bookingRef: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId: string | null;
  createdAt: string;
}

export interface Invoice {
  booking: Booking;
  flightCharges: number;
  extraCharges: Charge[];
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
  paid: number;
  balanceDue: number;
  payments: Payment[];
}

export interface Maintenance {
  id: number;
  aircraft: Aircraft;
  type: MaintenanceType;
  title: string;
  notes: string | null;
  startTime: string;
  endTime: string;
  status: MaintenanceStatus;
  engineer: User | null;
  createdAt: string;
  completedAt: string | null;
}

export interface Notification { id: number; channel: string; subject: string; message: string; createdAt: string; }
export interface AuditEntry { id: number; actor: string; action: string; details: string; createdAt: string; }

export interface Dashboard {
  totalAircraft: number;
  active: number;
  grounded: number;
  retired: number;
  inMaintenanceNow: number;
  departuresToday: number;
  inFlight: number;
  upcomingConfirmed: number;
  pendingPayments: number;
  openMaintenance: number;
  utilizationLast30Days: number;
  revenueThisMonth: number;
}

export interface StatusCount { status: BookingStatus; count: number; }
export interface UtilizationRow {
  aircraftId: number; registration: string; model: string; flights: number; bookedHours: number;
  availableHours: number; utilization: number; revenue: number;
}
export interface RevenueRow { date: string; payments: number; amount: number; }
export interface TransactionRow {
  id: number; bookingRef: string; customer: string; amount: number; method: PaymentMethod;
  status: PaymentStatus; transactionId: string | null; createdAt: string;
}
