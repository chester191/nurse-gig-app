import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'nurse_token';
  private userKey = 'nurse_user';

  constructor(private http: HttpClient) {}

  register(email: string, password: string, name: string, role: string) {
    return this.http.post<any>(`${environment.apiUrl}/auth/register`, { email, password, name, role })
      .pipe(tap(res => this.save(res)));
  }

  login(email: string, password: string) {
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap(res => this.save(res)));
  }

  me() {
    return this.http.get<any>(`${environment.apiUrl}/me`, { headers: { Authorization: `Bearer ${this.getToken()}` } })
      .pipe(tap(user => localStorage.setItem(this.userKey, JSON.stringify(user))));
  }

  private save(res: any) {
    localStorage.setItem(this.tokenKey, res.token);
    localStorage.setItem(this.userKey, JSON.stringify(res.user));
  }

  getToken() { return localStorage.getItem(this.tokenKey); }
  user() {
    const raw = localStorage.getItem(this.userKey);
    return raw ? JSON.parse(raw) : null;
  }
  isLoggedIn() { return !!this.getToken(); }
  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }
}
