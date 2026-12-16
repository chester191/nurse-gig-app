import { Component } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../environments/environment';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-facility',
  template: `
    <div class="facility">
      <h2>Post a Shift</h2>
      <input [(ngModel)]="role" placeholder="Role (e.g. RN)" />
      <input [(ngModel)]="start" type="datetime-local" />
      <input [(ngModel)]="end" type="datetime-local" />
      <input [(ngModel)]="rate" type="number" placeholder="Facility bill rate" />
      <button (click)="post()">Post Shift</button>
      <p *ngIf="message">{{ message }}</p>
    </div>
  `,
  styles: [`.facility { max-width: 400px; margin: 30px auto; display: flex; flex-direction: column; gap: 10px; }`]
})
export class FacilityComponent {
  role = 'RN';
  start = '';
  end = '';
  rate = 60;
  message = '';

  constructor(private http: HttpClient, private auth: AuthService) {}

  post() {
    const headers = new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
    const body = {
      facility_id: 1, // default for testing; expand later
      role: this.role,
      start_time: this.start,
      end_time: this.end,
      facility_bill_rate: this.rate
    };
    this.http.post(`${environment.apiUrl}/shifts`, body, { headers }).subscribe({
      next: () => this.message = 'Shift posted!',
      error: () => this.message = 'Failed — make sure you are logged in as a facility user'
    });
  }
}
