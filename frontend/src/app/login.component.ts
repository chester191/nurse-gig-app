import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="auth-page">
      <section class="auth-brand">
        <div>
          <div class="mark">Nurse Gig</div>
          <h1>Pick up the shift. Or fill the floor.</h1>
          <p>Workers see a rate locked to their account. Facilities post coverage and see who booked it.</p>
        </div>
        <div class="brand-points">
          <span>Personalized offers</span>
          <span>Instant book</span>
          <span>No approval step</span>
        </div>
      </section>
      <section class="auth-panel">
        <div class="card auth-card">
          <h2>{{ registerMode ? 'Create account' : 'Sign in' }}</h2>
          <p class="sub">{{ registerMode ? 'Choose how you will use the board.' : 'Use the same email you registered with.' }}</p>

          <div class="role-toggle" *ngIf="registerMode">
            <button type="button" [class.active]="role === 'worker'" (click)="role = 'worker'">I'm a worker</button>
            <button type="button" [class.active]="role === 'facility'" (click)="role = 'facility'">I run a facility</button>
          </div>

          <form (ngSubmit)="submit()">
            <label *ngIf="registerMode">Name</label>
            <input *ngIf="registerMode" [(ngModel)]="name" name="name" required placeholder="Your name">
            <label>Email</label>
            <input [(ngModel)]="email" name="email" type="email" required placeholder="you@clinic.com">
            <label>Password</label>
            <input [(ngModel)]="password" name="password" type="password" required placeholder="At least 6 characters">
            <button class="btn btn-primary" type="submit" [disabled]="busy">
              {{ busy ? 'Please wait…' : (registerMode ? 'Create account' : 'Sign in') }}
            </button>
          </form>
          <p class="error" *ngIf="error">{{ error }}</p>
          <p>
            <button class="linkish" type="button" (click)="registerMode = !registerMode; error = ''">
              {{ registerMode ? 'Already have an account? Sign in' : 'Need an account? Register' }}
            </button>
          </p>
        </div>
      </section>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  name = '';
  role = 'worker';
  registerMode = false;
  busy = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.isLoggedIn()) this.go(this.auth.user()?.role);
  }

  submit() {
    this.error = '';
    this.busy = true;
    const req = this.registerMode
      ? this.auth.register(this.email, this.password, this.name, this.role)
      : this.auth.login(this.email, this.password);
    req.subscribe({
      next: (res) => { this.busy = false; this.go(res.user.role); },
      error: (err) => { this.busy = false; this.error = err.error?.error || 'Could not sign in'; }
    });
  }

  private go(role: string) {
    this.router.navigate([role === 'facility' ? '/facility' : '/shifts']);
  }
}
