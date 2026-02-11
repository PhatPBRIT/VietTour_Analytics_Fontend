import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MapService extends ApiService {
  getMapData(year: number): Observable<any> {
    return this.get<any>(`/map/${year}`);
  }
}