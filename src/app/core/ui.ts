import { Component, Pipe, PipeTransform, computed, input } from '@angular/core';
import { label, money, niceDate, niceDateTime, niceTime } from './format';

@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform { transform(v: number | null | undefined) { return money(v); } }

@Pipe({ name: 'label' })
export class LabelPipe implements PipeTransform { transform(v: string | null | undefined) { return label(v); } }

@Pipe({ name: 'day' })
export class DayPipe implements PipeTransform { transform(v: string | null | undefined) { return niceDate(v); } }

@Pipe({ name: 'when' })
export class WhenPipe implements PipeTransform { transform(v: string | null | undefined) { return niceDateTime(v); } }

@Pipe({ name: 'time' })
export class TimePipe implements PipeTransform { transform(v: string | null | undefined) { return niceTime(v); } }

const TONES: Record<string, string> = {
  ACTIVE: 'ok', CONFIRMED: 'ok', SUCCESS: 'ok', COMPLETED: '',
  IN_FLIGHT: 'info', IN_PROGRESS: 'info',
  PENDING_PAYMENT: 'warn', SCHEDULED: 'warn', GROUNDED: 'bad',
  CANCELLED: 'bad', FAILED: 'bad', RETIRED: '', REFUNDED: 'brass',
};

/** Coloured pill for any status value. */
@Component({
  selector: 'app-status',
  template: `<span class="badge" [class]="'badge ' + tone()">{{ text() }}</span>`,
})
export class StatusBadge {
  readonly value = input.required<string>();
  protected tone = computed(() => TONES[this.value()] ?? '');
  protected text = computed(() => label(this.value()));
}

export const UI = [MoneyPipe, LabelPipe, DayPipe, WhenPipe, TimePipe, StatusBadge];
