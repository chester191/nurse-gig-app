import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-shell',
  template: `
    <header class="shell-top">
      <div class="mark">Nurse Gig</div>
      <nav>
        <a *ngIf="user?.role === 'worker'" routerLink="/shifts" routerLinkActive="active">Open shifts</a>
        <a *ngIf="user?.role === 'facility'" routerLink="/facility" routerLinkActive="active">Facility board</a>
      </nav>
      <div class="who">
        <span>{{ user?.name }}</span>
        <span class="pill" *ngIf="user?.role === 'worker'">Score {{ user?.worker_score ?? '—' }}</span>
        <span class="pill">{{ user?.role }}</span>
        <button class="btn btn-ghost" style="color:#f4efe6;border-color:rgba(255,255,255,.35)" type="button" (click)="logout()">Log out</button>
      </div>
    </header>
    <router-outlet></router-outlet>
  `
})
export class ShellComponent implements OnInit {
  user: any = null;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.user = this.auth.user();
    this.auth.me().subscribe({
      next: (user) => {
        this.user = user;
        if (user.role === 'facility' && (this.router.url === '/' || this.router.url === '/shifts')) {
          this.router.navigate(['/facility']);
        }
      },
      error: () => this.logout()
    });
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
