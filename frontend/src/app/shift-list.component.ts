import { Component, OnInit } from '@angular/core';
import { ShiftService } from './shift.service';

@Component({
  selector: 'app-shift-list',
  template: `
    <div class="page">
      <div class="page-head">
        <div>
          <h1>Open shifts</h1>
          <p class="sub">The rate you see is locked to your account. Another worker may see a different number.</p>
        </div>
      </div>
      <div class="tabs">
        <button type="button" [class.active]="tab === 'open'" (click)="tab = 'open'">Available</button>
        <button type="button" [class.active]="tab === 'mine'" (click)="tab = 'mine'">My bookings</button>
      </div>
      <p class="error" *ngIf="error">{{ error }}</p>
      <p class="ok" *ngIf="notice">{{ notice }}</p>

      <div class="shift-grid" *ngIf="tab === 'open'">
        <div class="card empty" *ngIf="!loading && shifts.length === 0">No open shifts right now.</div>
        <article class="card shift" *ngFor="let s of shifts">
          <div>
            <div class="kicker">{{ s.role }} · {{ s.city }}, {{ s.state }}</div>
            <h3>{{ s.facility_name }}</h3>
            <div class="meta">{{ s.start_time | date:'EEE d MMM, HH:mm' }} – {{ s.end_time | date:'HH:mm' }}</div>
          </div>
          <div class="rate">
            <span class="strike" *ngIf="s.strikethrough_rate">{{ s.strikethrough_rate | currency:'USD':'symbol':'1.2-2' }}</span>
            <strong>{{ s.offered_rate | currency:'USD':'symbol':'1.2-2' }}</strong>
            <div class="meta">per hour</div>
            <button class="btn btn-good" type="button" [disabled]="bookingId === s.id" (click)="book(s)">
              {{ bookingId === s.id ? 'Booking…' : 'Book shift' }}
            </button>
          </div>
        </article>
      </div>

      <div class="shift-grid" *ngIf="tab === 'mine'">
        <div class="card empty" *ngIf="!loading && bookings.length === 0">You have not booked a shift yet.</div>
        <article class="card shift" *ngFor="let b of bookings">
          <div>
            <div class="kicker">{{ b.role }} · {{ b.city }}, {{ b.state }}</div>
            <h3>{{ b.facility_name }}</h3>
            <div class="meta">{{ b.start_time | date:'EEE d MMM, HH:mm' }} – {{ b.end_time | date:'HH:mm' }}</div>
          </div>
          <div class="rate">
            <strong>{{ b.agreed_rate | currency:'USD':'symbol':'1.2-2' }}</strong>
            <div class="meta">agreed rate</div>
            <span class="status" [class.filled]="b.status === 'booked'">{{ b.status }}</span>
          </div>
        </article>
      </div>
    </div>
  `
})
export class ShiftListComponent implements OnInit {
  tab = 'open';
  shifts: any[] = [];
  bookings: any[] = [];
  loading = true;
  error = '';
  notice = '';
  bookingId: number | null = null;

  constructor(private api: ShiftService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.api.getAvailable().subscribe({
      next: (rows) => { this.shifts = rows; this.loading = false; },
      error: (err) => { this.error = err.error?.error || 'Could not load shifts'; this.loading = false; }
    });
    this.api.myBookings().subscribe({
      next: (rows) => this.bookings = rows,
      error: () => {}
    });
  }

  book(shift: any) {
    this.notice = '';
    this.error = '';
    this.bookingId = shift.id;
    this.api.book(shift.id).subscribe({
      next: () => {
        this.notice = 'Booked at $' + Number(shift.offered_rate).toFixed(2) + '/hr.';
        this.bookingId = null;
        this.tab = 'mine';
        this.load();
      },
      error: (err) => {
        this.error = err.error?.error || 'Booking failed';
        this.bookingId = null;
      }
    });
  }
}
