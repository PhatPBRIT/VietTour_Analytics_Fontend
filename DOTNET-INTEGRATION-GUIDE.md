# Hướng dẫn tích hợp .NET Core Backend với Angular Frontend

## 🎯 **Thông tin Backend**
- **URL**: https://localhost:7079
- **Swagger**: https://localhost:7079/swagger/index.html
- **Database**: SQL Server (VietTourAnalytics)
- **Authentication**: JWT với 120 phút expiry
- **AI Integration**: Gemini AI

## ✅ **Đã cấu hình**

### **1. Environment Configuration**
```typescript
// src/environments/environment.ts
apiUrl: 'https://localhost:7079/api'
swaggerUrl: 'https://localhost:7079/swagger/index.html'
```

### **2. JWT Configuration**
- Token key: `access_token`
- Refresh token key: `refresh_token`
- User info key: `current_user`
- Expiry: 120 minutes (theo backend config)

### **3. API Services**
- ✅ ApiService: Tương thích với .NET Core response format
- ✅ BackendAdapterService: Endpoints cho .NET Core API
- ✅ AuthService: JWT authentication với .NET Core
- ✅ HTTP Interceptor: Auto token handling

## 🔧 **Cần tùy chỉnh theo API thực tế**

### **1. Kiểm tra API Endpoints**

Truy cập Swagger để xem các endpoints có sẵn:
```
https://localhost:7079/swagger/index.html
```

### **2. Cập nhật Endpoints trong BackendAdapterService**

```typescript
// Ví dụ: Nếu API có endpoints khác
login(credentials: any): Observable<any> {
  return this.post('/Account/Login', credentials); // ⬅️ Thay đổi endpoint
}

getDashboardOverview(params?: any): Observable<any> {
  return this.get('/Dashboard/Overview', params); // ⬅️ Thay đổi endpoint
}
```

### **3. Kiểm tra Response Format**

Test một API call để xem format response:

```typescript
// Thêm vào component để test
ngOnInit() {
  this.backendAdapter.checkHealth().subscribe({
    next: (response) => {
      console.log('Backend Response Format:', response);
      // Dựa vào response này để adjust extractData() method
    },
    error: (error) => console.error('Backend connection failed:', error)
  });
}
```

### **4. Cập nhật Data Transformation**

Trong `DashboardService`, cập nhật transformation methods:

```typescript
private transformProvincesData(data: any[]): Province[] {
  return data.map(item => ({
    id: item.id || item.provinceId,           // ⬅️ Adjust field names
    province: item.name || item.provinceName, // ⬅️ Adjust field names
    region: item.region || item.regionName,   // ⬅️ Adjust field names
    visitors: item.totalVisitors || item.visitors,
    // ... other fields
  }));
}
```

## 🚀 **Testing và Debugging**

### **1. Test Backend Connection**

```typescript
// Thêm vào app.component.ts để test connection
ngOnInit() {
  this.testBackendConnection();
}

testBackendConnection() {
  this.backendAdapter.testConnection().subscribe({
    next: (isConnected) => {
      if (isConnected) {
        console.log('✅ Backend connected successfully');
      } else {
        console.log('❌ Backend connection failed');
      }
    },
    error: (error) => {
      console.error('❌ Backend connection error:', error);
    }
  });
}
```

### **2. Debug API Calls**

Mở Developer Tools → Network tab để xem:
- Request URLs có đúng không
- Headers có token không
- Response format như thế nào
- Status codes

### **3. Common Issues & Solutions**

#### **CORS Error**
Nếu gặp CORS error, cần cấu hình trong .NET Core:

```csharp
// Program.cs hoặc Startup.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular",
        policy =>
        {
            policy.WithOrigins("http://localhost:4200")
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        });
});

app.UseCors("AllowAngular");
```

#### **SSL Certificate Error**
Nếu gặp SSL error với localhost:
1. Trust the .NET Core development certificate
2. Hoặc thay đổi URL thành `http://localhost:5000` (nếu có)

#### **Authentication Issues**
- Kiểm tra JWT secret key có match không
- Kiểm tra token format trong response
- Kiểm tra expiry time

## 📊 **Sử dụng trong Components**

### **1. Dashboard Component**

```typescript
export class DashboardComponent implements OnInit {
  provinces: Province[] = [];
  kpiMetrics: KPIMetrics | null = null;
  isLoading = false;
  errorMessage = '';

  constructor(
    private dashboardService: DashboardService,
    private backendAdapter: BackendAdapterService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;
    this.errorMessage = '';

    // Load provinces
    this.dashboardService.getTopProvinces(2024, 10).subscribe({
      next: (provinces) => {
        this.provinces = provinces;
        console.log('Provinces loaded:', provinces);
      },
      error: (error) => {
        this.errorMessage = error.message;
        console.error('Error loading provinces:', error);
      }
    });

    // Load KPI metrics
    this.dashboardService.getKPIMetrics(2024).subscribe({
      next: (kpi) => {
        this.kpiMetrics = kpi;
        console.log('KPI loaded:', kpi);
      },
      error: (error) => {
        console.error('Error loading KPI:', error);
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  exportData() {
    this.dashboardService.exportToExcel(2024, 'excel').subscribe({
      next: (blob) => {
        // Download file
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'viettour-data.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Export failed:', error);
      }
    });
  }
}
```

### **2. Authentication Component**

```typescript
export class LoginComponent {
  credentials = { username: '', password: '' };
  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login() {
    if (!this.credentials.username || !this.credentials.password) {
      this.errorMessage = 'Vui lòng nhập đầy đủ thông tin';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        console.log('Login successful:', response);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.errorMessage = error.message;
        console.error('Login failed:', error);
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }
}
```

## 🎯 **Next Steps**

### **1. Immediate Tasks**
1. ✅ Start .NET Core backend
2. ✅ Start Angular frontend (`npm start`)
3. ✅ Test connection via browser console
4. ✅ Check Swagger documentation
5. ✅ Update endpoints based on actual API

### **2. Development Tasks**
1. **Map all API endpoints** từ Swagger vào services
2. **Test authentication flow** với real user accounts
3. **Implement data loading** cho tất cả components
4. **Add error handling** cho từng API call
5. **Test export/import** functionality

### **3. Production Tasks**
1. **Update production URLs** trong environment.prod.ts
2. **Configure HTTPS** certificates
3. **Setup logging** và monitoring
4. **Performance optimization**
5. **Security review**

## 🔍 **Monitoring và Debugging**

### **API Call Logging**
```typescript
// Thêm vào ApiService để log tất cả API calls
protected get<T>(endpoint: string, params?: any): Observable<ApiResponse<T>> {
  console.log(`🔄 API GET: ${this.baseUrl}${endpoint}`, params);
  
  return this.http.get<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
    headers: this.getHeaders(),
    params: httpParams
  }).pipe(
    tap(response => console.log(`✅ API Response:`, response)),
    catchError(error => {
      console.error(`❌ API Error:`, error);
      return this.handleError(error);
    })
  );
}
```

### **Performance Monitoring**
```typescript
// Track API response times
const startTime = performance.now();
this.apiCall().subscribe({
  next: (response) => {
    const duration = performance.now() - startTime;
    console.log(`⏱️ API took ${duration.toFixed(2)}ms`);
  }
});
```

## 📞 **Support**

Nếu gặp vấn đề:

1. **Check Backend**: Đảm bảo .NET Core API đang chạy
2. **Check Swagger**: Verify endpoints tại https://localhost:7079/swagger
3. **Check Console**: Xem lỗi trong browser console
4. **Check Network**: Xem requests trong DevTools Network tab
5. **Check Database**: Đảm bảo SQL Server connection string đúng

---

**Lưu ý**: File này sẽ được cập nhật khi có thêm thông tin về API endpoints cụ thể từ backend .NET Core của bạn.