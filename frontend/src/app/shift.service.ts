import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ShiftService {
  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers() {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getAvailable() {
    return this.http.get<any[]>(`${environment.apiUrl}/shifts/available`, { headers: this.headers() });
  }

  book(shiftId: number) {
    return this.http.post(`${environment.apiUrl}/shifts/${shiftId}/book`, {}, { headers: this.headers() });
  }

  myBookings() {
    return this.http.get<any[]>(`${environment.apiUrl}/bookings/me`, { headers: this.headers() });
  }

  facilities() {
    return this.http.get<any[]>(`${environment.apiUrl}/facilities`, { headers: this.headers() });
  }

  createFacility(body: any) {
    return this.http.post<any>(`${environment.apiUrl}/facilities`, body, { headers: this.headers() });
  }

  facilityShifts() {
    return this.http.get<any[]>(`${environment.apiUrl}/shifts`, { headers: this.headers() });
  }

  postShift(body: any) {
    return this.http.post(`${environment.apiUrl}/shifts`, body, { headers: this.headers() });
  }

  cancel(shiftId: number) {
    return this.http.post(`${environment.apiUrl}/shifts/${shiftId}/cancel`, {}, { headers: this.headers() });
  }
}
