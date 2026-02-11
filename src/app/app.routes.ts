import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { TourismComponent } from './pages/tourism/tourism.component';
import { ForecastComponent } from './pages/forecast/forecast.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'tourism', component: TourismComponent },
  { path: 'forecast', component: ForecastComponent },
  { path: '**', redirectTo: '' }
];