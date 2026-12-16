import { Component, OnInit } from '@angular/core';
import { ShiftService } from './shift.service';

@Component({
  selector: 'app-shift-list',
  template: `
    <div class="shifts">
      <h2>Available Shifts (Personalized Rates)</h2>
      <div *ngFor="let shift of shifts" class="card">
        <h3>{{ shift.facility_name }} — {{ shift.role }}</h3>
        <p>{{ shift.start_time | date:'medium' }}</p>
        <p class="rate">
          <span class="strike" *ngIf="shift.strikethrough_rate">{{ shift.strikethrough_rate | currency }}</span>
          {{ shift.offered_rate | currency }}/hr
        </p>
        <button (click)="book(shift.id)" [disabled]="shift.status !== 'open'">Book This Shift</button>
      </div>
      <p *ngIf="!shifts.length">No open shifts. Insert one via SQL or facility endpoint.</p>
    </div>
  `,
  styles: [`
    .shifts { max-width: 600px; margin: 20px auto; }
    .card { border: 1px solid #ccc; padding: 15px; margin: 10px 0; border-radius: 8px; }
    .rate { font-size: 1.2em; font-weight: bold; }
    .strike { text-decoration: line-through; color: #999; margin-right: 10px; }
  `]
})
export class ShiftListComponent implements OnInit {
  shifts: any[] = [];
  constructor(private shiftService: ShiftService) {}
  ngOnInit() { this.load(); }
  load() {
    this.shiftService.getAvailable().subscribe({
      next: data => this.shifts = data,
      error: () => alert('Failed to load shifts — login as worker first')
    });
  }
  book(id: number) {
    this.shiftService.book(id).subscribe({
      next: () => { alert('Booked!'); this.load(); },
      error: err => alert('Could not book')
    });
  }
}
