import { Component, OnInit } from '@angular/core';
import { ShiftService } from './shift.service';

@Component({
  selector: 'app-facility',
  template: `
    <div class="page">
      <div class="page-head">
        <div>
          <h1>Facility board</h1>
          <p class="sub">Post coverage. Workers book instantly at the rate the board offers them.</p>
        </div>
      </div>
      <div class="layout">
        <form class="card form-card" (ngSubmit)="submit()">
          <h2>Post a shift</h2>
          <label>Facility</label>
          <select [(ngModel)]="facilityId" name="facilityId">
            <option [ngValue]="0">+ New facility</option>
            <option *ngFor="let f of facilities" [ngValue]="f.id">{{ f.name }} · {{ f.city }}</option>
          </select>
          <div *ngIf="facilityId === 0">
            <label>New facility name</label>
            <input [(ngModel)]="newName" name="newName" placeholder="Sunrise Care Center">
            <div class="split">
              <div>
                <label>City</label>
                <input [(ngModel)]="city" name="city">
              </div>
              <div>
                <label>State</label>
                <input [(ngModel)]="state" name="state">
              </div>
            </div>
          </div>
          <label>Role</label>
          <select [(ngModel)]="role" name="role">
            <option>RN</option>
            <option>LPN</option>
            <option>CNA</option>
          </select>
          <div class="split">
            <div>
              <label>Starts</label>
              <input [(ngModel)]="startTime" name="startTime" type="datetime-local" required>
            </div>
            <div>
              <label>Ends</label>
              <input [(ngModel)]="endTime" name="endTime" type="datetime-local" required>
            </div>
          </div>
          <label>Bill rate ($/hr the facility pays)</label>
          <input [(ngModel)]="billRate" name="billRate" type="number" min="1" step="0.5" required>
          <button class="btn btn-primary" type="submit" [disabled]="busy">{{ busy ? 'Posting…' : 'Post shift' }}</button>
          <p class="ok" *ngIf="notice">{{ notice }}</p>
          <p class="error" *ngIf="error">{{ error }}</p>
        </form>

        <section class="card list-card">
          <h2>Posted shifts</h2>
          <div class="card empty" *ngIf="shifts.length === 0">Nothing posted yet.</div>
          <article class="shift" *ngFor="let s of shifts" style="padding: 12px 0; border-bottom: 1px solid var(--line);">
            <div>
              <div class="kicker">{{ s.role }} · {{ s.facility_name }}</div>
              <h3 style="font-size:18px;">{{ s.start_time | date:'EEE d MMM, HH:mm' }} – {{ s.end_time | date:'HH:mm' }}</h3>
              <div class="meta" *ngIf="s.worker_name">Booked by {{ s.worker_name }} at {{ s.agreed_rate | currency:'USD':'symbol':'1.2-2' }}/hr</div>
              <div class="meta" *ngIf="!s.worker_name">Bill rate {{ s.facility_bill_rate | currency:'USD':'symbol':'1.2-2' }}/hr</div>
            </div>
            <div class="rate">
              <span class="status" [class.open]="s.status === 'open'" [class.filled]="s.status === 'filled'" [class.cancelled]="s.status === 'cancelled'">{{ s.status }}</span>
              <div *ngIf="s.status === 'open'" style="margin-top:8px;">
                <button class="btn btn-danger" type="button" (click)="cancel(s)">Cancel</button>
              </div>
            </div>
          </article>
        </section>
      </div>
    </div>
  `
})
export class FacilityComponent implements OnInit {
  facilities: any[] = [];
  shifts: any[] = [];
  facilityId = 0;
  newName = '';
  city = '';
  state = '';
  role = 'RN';
  startTime = '';
  endTime = '';
  billRate = 55;
  busy = false;
  error = '';
  notice = '';

  constructor(private api: ShiftService) {}

  ngOnInit() {
    const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
    start.setMinutes(0, 0, 0);
    const end = new Date(start.getTime() + 8 * 60 * 60 * 1000);
    this.startTime = this.stamp(start);
    this.endTime = this.stamp(end);
    this.reload();
  }

  reload() {
    this.api.facilities().subscribe({
      next: (rows) => {
        this.facilities = rows;
        if (this.facilityId === 0 && rows.length && !this.newName) this.facilityId = rows[0].id;
      }
    });
    this.api.facilityShifts().subscribe({
      next: (rows) => this.shifts = rows,
      error: (err) => this.error = err.error?.error || 'Could not load shifts'
    });
  }

  submit() {
    this.error = '';
    this.notice = '';
    this.busy = true;
    const post = (facilityId: number) => {
      this.api.postShift({
        facility_id: facilityId,
        role: this.role,
        start_time: this.startTime,
        end_time: this.endTime,
        facility_bill_rate: this.billRate
      }).subscribe({
        next: () => {
          this.busy = false;
          this.notice = 'Shift is live.';
          this.reload();
        },
        error: (err) => { this.busy = false; this.error = err.error?.error || 'Could not post shift'; }
      });
    };

    if (this.facilityId === 0) {
      if (!this.newName) { this.busy = false; this.error = 'Name the facility.'; return; }
      this.api.createFacility({ name: this.newName, city: this.city, state: this.state }).subscribe({
        next: (facility) => { this.facilityId = facility.id; post(facility.id); },
        error: (err) => { this.busy = false; this.error = err.error?.error || 'Could not create facility'; }
      });
      return;
    }
    post(this.facilityId);
  }

  cancel(shift: any) {
    this.api.cancel(shift.id).subscribe({
      next: () => this.reload(),
      error: (err) => this.error = err.error?.error || 'Could not cancel'
    });
  }

  private stamp(d: Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
