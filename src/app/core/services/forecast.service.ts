import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class ForecastService extends ApiService {
  constructor(http: HttpClient, storage: StorageService) {
    super(http, storage);
  }

  
  getForecast(provinceId: number): Observable<any> {
    return this.get<any>(`/forecast/${provinceId}`);
  }
}