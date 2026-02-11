import { HttpClient, HttpHeaders, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, timeout } from 'rxjs/operators';
import { StorageService } from './storage.service';

export interface ApiResponse<T = any> {
  success?: boolean;
  data?: T;
  message?: string;
  error?: any;
  isSuccess?: boolean;
  result?: T;
  errors?: string[];
  statusCode?: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  protected baseUrl = 'http://192.168.126.129/api';
  private requestTimeout = 30000;

  constructor(
    protected http: HttpClient,
    protected storage: StorageService
  ) {}

  protected getHeaders(): HttpHeaders {
    let token: string | null = null;
    if (this.storage?.isAvailable()) {
      token = this.storage.getItem('token');
    }

    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    });
  }

  protected get<T>(endpoint: string, params?: any): Observable<ApiResponse<T>> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders(),
      params: httpParams
    }).pipe(
      timeout(this.requestTimeout),
      retry(1),
      catchError(this.handleError)
    );
  }

  protected post<T>(endpoint: string, data: any): Observable<ApiResponse<T>> {
    return this.http.post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.requestTimeout),
      catchError(this.handleError)
    );
  }

  protected put<T>(endpoint: string, data: any): Observable<ApiResponse<T>> {
    return this.http.put<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.requestTimeout),
      catchError(this.handleError)
    );
  }

  protected delete<T>(endpoint: string): Observable<ApiResponse<T>> {
    return this.http.delete<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.requestTimeout),
      catchError(this.handleError)
    );
  }

  protected patch<T>(endpoint: string, data: any): Observable<ApiResponse<T>> {
    return this.http.patch<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.requestTimeout),
      catchError(this.handleError)
    );
  }

  protected uploadFile<T>(endpoint: string, file: File, additionalData?: any): Observable<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    let token: string | null = null;
    if (this.storage.isAvailable()) {
      token = this.storage.getItem('token');
    }

    const headers = new HttpHeaders({
      ...(token && { 'Authorization': `Bearer ${token}` })
    });

    return this.http.post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, formData, {
      headers
    }).pipe(
      timeout(this.requestTimeout * 2),
      catchError(this.handleError)
    );
  }

  protected downloadFile(endpoint: string, params?: any): Observable<Blob> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders(),
      params: httpParams,
      responseType: 'blob'
    }).pipe(
      timeout(this.requestTimeout * 2),
      catchError(this.handleError)
    );
  }

  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'Có lỗi xảy ra';

    if (error.status === 0) {
      errorMessage = 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra đường truyền.';
    } else {
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.error?.title) {
        errorMessage = error.error.title;
      } else if (error.error?.errors && Array.isArray(error.error.errors)) {
        errorMessage = error.error.errors.join(', ');
      } else if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else if (error.message) {
        errorMessage = error.message;
      } else {
        errorMessage = `Lỗi ${error.status}: ${error.statusText}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  };

  protected extractData<T>(response: ApiResponse<T>): T | any {
    if (response && typeof response === 'object') {
      if (response.data !== undefined) {
        return response.data;
      }
      if (response.result !== undefined) {
        return response.result;
      }
      if ((response.success === true || response.isSuccess === true) && response.hasOwnProperty('data')) {
        return response.data;
      }
      if (Array.isArray(response)) {
        return response;
      }
    }
    return response as any;
  }

  protected isSuccess(response: ApiResponse): boolean {
    return response.success === true ||
      response.isSuccess === true ||
      response.statusCode === 200 ||
      (!response.hasOwnProperty('success') && !response.hasOwnProperty('isSuccess'));
  }
}