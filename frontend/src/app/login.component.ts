import { Component } from '@angular/core';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  template: `
    <div class="login">
      <h2>Nurse Gig Login</h2>
      <input [(ngModel)]="email" placeholder="Email" />
      <input [(ngModel)]="password" type="password" placeholder="Password" />
      <button (click)="login()">Login</button>
      <hr>
      <h3>Register as Worker</h3>
      <input [(ngModel)]="regEmail" placeholder="Email" />
      <input [(ngModel)]="regPassword" type="password" placeholder="Password" />
      <input [(ngModel)]="regName" placeholder="Name" />
      <button (click)="register()">Register Worker</button>
    </div>
  `,
  styles: [`.login { max-width: 300px; margin: 50px auto; display: flex; flex-direction: column; gap: 10px; }`]
})
export class LoginComponent {
  email = ''; password = '';
  regEmail = ''; regPassword = ''; regName = '';
  constructor(private auth: AuthService, private router: Router) {}
  login() {
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/shifts']),
      error: err => alert('Login failed')
    });
  }
  register() {
    this.auth.register(this.regEmail, this.regPassword, this.regName, 'worker').subscribe({
      next: () => this.router.navigate(['/shifts']),
      error: err => alert('Register failed')
    });
  }
}
