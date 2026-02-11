import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, switchMap, filter, take } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';

@Injectable()
export class ApiInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Only add token if we're in browser
    let token: string | null = null;
    if (this.isBrowser && typeof localStorage !== 'undefined') {
      token = localStorage.getItem(environment.jwtConfig.tokenKey);
    }
    
    if (token) {
      req = this.addTokenHeader(req, token);
    }

    // Thêm headers cần thiết cho .NET Core API
    req = req.clone({
      setHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        // Xử lý lỗi 401 (Unauthorized) chỉ khi ở browser
        if (error.status === 401 && token && this.isBrowser) {
          return this.handle401Error(req, next);
        }
        
        // Xử lý các lỗi khác
        return throwError(() => this.handleError(error));
      })
    );
  }

  private addTokenHeader(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
      headers: request.headers.set('Authorization', `Bearer ${token}`)
    });
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isBrowser || typeof localStorage === 'undefined') {
      return throwError(() => new Error('Unauthorized'));
    }

    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      const refreshToken = localStorage.getItem(environment.jwtConfig.refreshTokenKey);
      
      if (refreshToken) {
        return this.refreshToken(refreshToken).pipe(
          switchMap((token: any) => {
            this.isRefreshing = false;
            this.refreshTokenSubject.next(token.access_token);
            
            localStorage.setItem(environment.jwtConfig.tokenKey, token.access_token);
            return next.handle(this.addTokenHeader(request, token.access_token));
          }),
          catchError((err) => {
            this.isRefreshing = false;
            this.logout();
            return throwError(() => err);
          })
        );
      }
    }

    return this.refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap((token) => next.handle(this.addTokenHeader(request, token)))
    );
  }

  private refreshToken(refreshToken: string): Observable<any> {
    // .NET Core refresh token endpoint
    const refreshUrl = `${environment.apiUrl}/auth/refresh`;
    
    return new Observable(observer => {
      fetch(refreshUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: refreshToken })
      })
      .then(response => {
        if (!response.ok) {
          throw new Error('Refresh token failed');
        }
        return response.json();
      })
      .then(data => {
        observer.next(data);
        observer.complete();
      })
      .catch(error => observer.error(error));
    });
  }

  private logout(): void {
    if (this.isBrowser && typeof localStorage !== 'undefined') {
      localStorage.removeItem(environment.jwtConfig.tokenKey);
      localStorage.removeItem(environment.jwtConfig.refreshTokenKey);
      localStorage.removeItem(environment.jwtConfig.userKey);
    }
    
    if (this.isBrowser) {
      window.location.href = '/login';
    }
  }

  private handleError(error: HttpErrorResponse): any {
    let errorMessage = 'Có lỗi xảy ra';
    
    if (error.error instanceof ErrorEvent) {
      // Lỗi client-side
      errorMessage = `Lỗi: ${error.error.message}`;
    } else {
      // Lỗi server-side từ .NET Core API
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || error.error?.title || 'Dữ liệu không hợp lệ';
          break;
        case 401:
          errorMessage = 'Không có quyền truy cập. Vui lòng đăng nhập lại.';
          break;
        case 403:
          errorMessage = 'Bị cấm truy cập. Không đủ quyền hạn.';
          break;
        case 404:
          errorMessage = 'Không tìm thấy dữ liệu yêu cầu.';
          break;
        case 500:
          errorMessage = 'Lỗi server nội bộ. Vui lòng thử lại sau.';
          break;
        case 0:
          errorMessage = 'Không thể kết nối đến server. Kiểm tra kết nối mạng.';
          break;
        default:
          errorMessage = error.error?.message || error.error?.title || `Lỗi ${error.status}: ${error.message}`;
      }
    }
    
    console.error('API Error:', error);
    return { message: errorMessage, status: error.status, error: error.error };
  }
}