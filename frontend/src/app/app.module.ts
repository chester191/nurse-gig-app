import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { LoginComponent } from './login.component';
import { ShiftListComponent } from './shift-list.component';

const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'shifts', component: ShiftListComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  declarations: [AppComponent, LoginComponent, ShiftListComponent],
  imports: [BrowserModule, HttpClientModule, FormsModule, RouterModule.forRoot(routes)],
  bootstrap: [AppComponent]
})
export class AppModule {}
