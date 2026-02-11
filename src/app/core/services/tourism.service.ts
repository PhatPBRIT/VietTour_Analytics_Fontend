import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class TourismService extends ApiService {
  getByYear(year: number): Observable<any[]> {
    return this.get<any[]>('/tourism', { year }).pipe(
      map(res => this.extractData(res))
    );
  }

  getTop(year: number, limit: number = 5): Observable<any[]> {
    return this.get<any[]>('/tourism/top', { year, limit }).pipe(
      map(res => this.extractData(res))
    );
  }

  getProvinceGrowth(provinceId: number): Observable<any[]> {
    return this.get<any[]>(`/tourism/province/${provinceId}`).pipe(
      map(res => this.extractData(res))
    );
  }

  getRegionStats(year: number): Observable<any[]> {
    return this.get<any[]>('/tourism/regions', { year }).pipe(
      map(res => this.extractData(res))
    );
  }

  getInternationalStats(year?: number): Observable<any[]> {
    const params: any = {};
    if (year) params.year = year;
    return this.get<any[]>('/tourism/international-guests', params).pipe(
      map(res => this.extractData(res))
    );
  }
}