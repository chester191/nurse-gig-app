import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'nurse_token';
  constructor(private http: HttpClient) {}

  register(email: string, password: string, name: string, role: string) {
    return this.http.post<any>(`${environment.apiUrl}/auth/register`, { email, password, name, role })
      .pipe(tap(res => localStorage.setItem(this.tokenKey, res.token)));
  }

  login(email: string, password: string) {
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap(res => localStorage.setItem(this.tokenKey, res.token)));
  }

  getToken() { return localStorage.getItem(this.tokenKey); }
  isLoggedIn() { return !!this.getToken(); }
  logout() { localStorage.removeItem(this.tokenKey); }
}
