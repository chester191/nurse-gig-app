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
}
