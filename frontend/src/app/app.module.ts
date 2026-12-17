import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { LoginComponent } from './login.component';
import { ShiftListComponent } from './shift-list.component';
import { FacilityComponent } from './facility.component';
import { ShellComponent } from './shell.component';
import { AuthGuard } from './auth.guard';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'shifts', component: ShiftListComponent },
      { path: 'facility', component: FacilityComponent },
      { path: '', pathMatch: 'full', redirectTo: 'shifts' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  declarations: [AppComponent, LoginComponent, ShiftListComponent, FacilityComponent, ShellComponent],
  imports: [BrowserModule, HttpClientModule, FormsModule, RouterModule.forRoot(routes)],
  bootstrap: [AppComponent]
})
export class AppModule {}
