import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class StatsService extends ApiService {
  getTopProvinces(year: number, top: number = 5): Observable<any[]> {
    return this.get<any[]>('/stats/top-provinces', { year, top }).pipe(
      map(res => this.extractData(res))
    );
  }

  getVisitorByRegion(year: number): Observable<any[]> {
    return this.get<any[]>('/stats/region', { year }).pipe(
      map(res => this.extractData(res))
    );
  }

  getTopProvincesAllTime(): Observable<any[]> {
    return this.get<any[]>('/stats/top-provinces-alltime').pipe(
      map(res => this.extractData(res))
    );
  }

  getGrowth(provinceId: number, startYear: number, endYear: number): Observable<any[]> {
    return this.get<any[]>('/stats/growth', { provinceId, startYear, endYear }).pipe(
      map(res => this.extractData(res))
    );
  }
}