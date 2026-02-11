import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService extends ApiService {
  // Cổng 7079 của Backend Swagger
  private authUrl = 'http://192.168.126.129/api/auth';
  
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // Inject HttpClient riêng (đặt tên là httpClient) để không đụng hàng với class cha
  constructor(private httpClient: HttpClient, storage: StorageService) {
    super(httpClient, storage);
    this.loadStoredUser();
  }

  // --- XÓA TỪ KHÓA 'override' Ở CÁC HÀM DƯỚI ĐÂY ---

  login(credentials: any): Observable<boolean> {
    // Dùng this.httpClient (của riêng class này) để gọi trực tiếp
    return this.httpClient.post<any>(`${this.authUrl}/login`, credentials).pipe(
      map(res => {
        if (res && res.token) {
          this.storage.setItem('token', res.token);
          this.storage.setItem('user', JSON.stringify(res.user));
          this.currentUserSubject.next(res.user);
          return true;
        }
        return false;
      })
    );
  }

  register(info: any): Observable<any> {
    // Gọi trực tiếp để tránh lỗi loading
    return this.httpClient.post<any>(`${this.authUrl}/register`, info);
  }

  logout(): void {
    this.storage.removeItem('token');
    this.storage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  // Các hàm tiện ích giữ nguyên
  isLoggedIn(): boolean {
    return !!this.storage.getItem('token');
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  private loadStoredUser(): void {
    const user = this.storage.getItem('user');
    if (user) {
      try {
        this.currentUserSubject.next(JSON.parse(user));
      } catch {
        this.logout();
      }
    }
  }
}