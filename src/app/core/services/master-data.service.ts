import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class MasterDataService extends ApiService {
  constructor(http: HttpClient, storage: StorageService) {
    super(http, storage);
  }

  // GET /api/master/regions
  getRegions(): Observable<any> {
    return this.get<any>('/master/regions');
  }

  // GET /api/master/provinces
  getProvinces(): Observable<any> {
    return this.get<any>('/master/provinces');
  }

  // GET /api/master/years
  getYears(): Observable<any> {
    return this.get<any>('/master/years');
  }

  getMapStyles(): Observable<any> {
    return this.get<any>('/master/map-styles');
  }
}