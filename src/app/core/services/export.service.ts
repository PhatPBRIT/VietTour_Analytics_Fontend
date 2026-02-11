import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ExportService extends ApiService {
  exportExcel(year: number): Observable<Blob> {
    return this.downloadFile(`/export/excel/${year}`);
  }
}