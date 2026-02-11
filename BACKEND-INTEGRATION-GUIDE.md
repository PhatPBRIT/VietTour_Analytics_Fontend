# Hướng dẫn tích hợp Backend với Frontend Angular

## 🎯 Tổng quan

Hướng dẫn này giúp bạn kết nối backend có sẵn với frontend Angular VietTour Analytics một cách chuyên nghiệp và hiệu quả.

## 📋 Checklist tích hợp

### ✅ Đã hoàn thành
- [x] Cấu hình Environment variables
- [x] Tạo HTTP Interceptor cho authentication
- [x] Cập nhật ApiService với error handling
- [x] Tạo BackendAdapterService để tương thích
- [x] Cập nhật DashboardService
- [x] Tạo Loading và Error components
- [x] Cấu hình App Config

### 🔧 Cần tùy chỉnh theo backend của bạn

## 1. **Cấu hình URL Backend**

Mở file `src/environments/environment.ts` và thay đổi:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://your-backend-url:port/api', // ⬅️ Thay đổi URL này
  wsUrl: 'ws://your-backend-url:port',        // ⬅️ Nếu có WebSocket
  enableMockData: false, // true nếu muốn fallback mock data
  timeout: 30000,
  retryAttempts: 3
};
```

## 2. **Tùy chỉnh Response Format**

Nếu backend của bạn có format response khác, cập nhật trong `backend-adapter.service.ts`:

```typescript
// Ví dụ: Backend trả về { status: "success", result: data }
protected extractData<T>(response: ApiResponse<T>): T {
  return response.result || response.data || response as any;
}

protected isSuccess(response: ApiResponse): boolean {
  return response.status === 'success' || response.success === true;
}
```

## 3. **Cập nhật API Endpoints**

Trong `BackendAdapterService`, thay đổi các endpoints theo API của bạn:

```typescript
// Ví dụ thay đổi endpoints
login(credentials: any): Observable<any> {
  return this.post('/user/login', credentials); // ⬅️ Thay đổi endpoint
}

getDashboardData(params?: any): Observable<any> {
  return this.get('/dashboard/overview', params); // ⬅️ Thay đổi endpoint
}
```

## 4. **Cấu hình Authentication**

### Token Storage
Tùy chỉnh cách lưu token trong `api.interceptor.ts`:

```typescript
// Nếu backend dùng tên token khác
const token = localStorage.getItem('your_token_name'); // ⬅️ Thay đổi tên token

// Nếu backend dùng header khác
req = request.clone({
  headers: request.headers.set('X-Auth-Token', token) // ⬅️ Thay đổi header
});
```

### Refresh Token
Cập nhật logic refresh token:

```typescript
private refreshToken(refreshToken: string): Observable<any> {
  const refreshUrl = '/your-refresh-endpoint'; // ⬅️ Thay đổi endpoint
  
  return new Observable(observer => {
    fetch(refreshUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        refresh_token: refreshToken // ⬅️ Thay đổi field name nếu cần
      })
    })
    .then(response => response.json())
    .then(data => {
      observer.next(data);
      observer.complete();
    })
    .catch(error => observer.error(error));
  });
}
```

## 5. **Data Transformation**

Cập nhật các method transform trong `DashboardService`:

```typescript
private transformProvincesData(data: any[]): Province[] {
  return data.map(item => ({
    id: item.your_id_field,           // ⬅️ Thay đổi field mapping
    province: item.your_name_field,   // ⬅️ Thay đổi field mapping
    region: item.your_region_field,   // ⬅️ Thay đổi field mapping
    visitors: item.your_visitor_field // ⬅️ Thay đổi field mapping
    // ... các field khác
  }));
}
```

## 6. **Error Handling**

Tùy chỉnh xử lý lỗi trong `ApiService`:

```typescript
private handleError = (error: HttpErrorResponse) => {
  let errorMessage = 'Có lỗi xảy ra';
  
  // Tùy chỉnh theo format lỗi của backend bạn
  if (error.error?.error_message) {
    errorMessage = error.error.error_message; // ⬅️ Thay đổi field
  } else if (error.error?.message) {
    errorMessage = error.error.message;
  }
  
  return throwError(() => new Error(errorMessage));
};
```

##  Cách sử dụng trong Components

### 1. **Inject Service**
```typescript
constructor(
  private dashboardService: DashboardService,
  private backendAdapter: BackendAdapterService
) {}
```

### 2. **Load Data với Error Handling**
```typescript
loadDashboardData(): void {
  this.dashboardService.getTopProvinces(2024, 10).subscribe({
    next: (provinces) => {
      this.provinces = provinces;
      this.isLoading = false;
    },
    error: (error) => {
      this.errorMessage = error.message;
      this.isLoading = false;
    }
  });
}
```

### 3. **Sử dụng Loading Component**
```html
<app-loading 
  *ngIf="isLoading" 
  message="Đang tải dữ liệu dashboard..."
  [overlay]="true">
</app-loading>

<app-error-message 
  *ngIf="errorMessage"
  [message]="errorMessage"
  [showRetry]="true"
  (retry)="loadDashboardData()">
</app-error-message>
```

##  Testing và Debug

### 1. **Test API Connection**
```typescript
// Thêm vào ngOnInit của component
this.backendAdapter.get('/health').subscribe({
  next: (response) => console.log('Backend connected:', response),
  error: (error) => console.error('Backend connection failed:', error)
});
```

### 2. **Debug Network Requests**
- Mở Developer Tools → Network tab
- Kiểm tra các request đến backend
- Xem response format và status codes

### 3. **Console Logging**
```typescript
// Thêm logging trong services
console.log('API Request:', endpoint, params);
console.log('API Response:', response);
```

##  Troubleshooting

### Lỗi CORS
Nếu gặp lỗi CORS, cấu hình backend để allow origin:
```
Access-Control-Allow-Origin: http://localhost:4200
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

### Lỗi 401 Unauthorized
- Kiểm tra token có được gửi đúng không
- Kiểm tra format header Authorization
- Kiểm tra token có hết hạn không

### Lỗi Network/Timeout
- Kiểm tra backend có đang chạy không
- Kiểm tra URL có đúng không
- Tăng timeout trong environment

### Data không hiển thị
- Kiểm tra data transformation có đúng không
- Kiểm tra response format của backend
- Kiểm tra console có lỗi không

##  Monitoring và Performance

### 1. **API Response Time**
```typescript
// Thêm vào ApiService
const startTime = Date.now();
return this.http.get(url).pipe(
  tap(() => {
    const duration = Date.now() - startTime;
    console.log(`API ${endpoint} took ${duration}ms`);
  })
);
```

### 2. **Error Tracking**
```typescript
// Gửi lỗi đến service tracking
private logError(error: any): void {
  // Gửi đến Sentry, LogRocket, etc.
  console.error('API Error:', error);
}
```

##  Next Steps

1. **Test tất cả endpoints** của backend
2. **Cập nhật UI components** để hiển thị data thực
3. **Thêm validation** cho input data
4. **Implement caching** cho performance
5. **Thêm offline support** nếu cần
6. **Setup monitoring** và error tracking

##  Support

Nếu gặp vấn đề:
1. Kiểm tra console browser có lỗi không
2. Kiểm tra Network tab trong DevTools
3. Test API trực tiếp bằng Postman/curl
4. Kiểm tra backend logs

---

**Lưu ý**: Hãy backup code trước khi thay đổi và test từng bước một để dễ debug nếu có lỗi.