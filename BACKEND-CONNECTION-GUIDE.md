# Hướng Dẫn Kết Nối Backend

## 🎯 Tình Trạng Hiện Tại

✅ **Frontend đã sẵn sàng** - Tất cả lỗi TypeScript đã được sửa
✅ **Mock data hoạt động** - UI hiển thị dữ liệu mẫu
✅ **Backend integration layer** - Đã chuẩn bị sẵn services
⚠️ **Cần kết nối backend thực** - Hiện tại đang dùng mock data

## 🔧 Cấu Hình Backend

### Backend URL đã được cấu hình:
- **API URL**: `https://localhost:7079/api`
- **Swagger**: `https://localhost:7079/swagger/index.html`

### Từ appsettings.json của bạn:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=LAPTOP-05H3NFGA\\SQLEXPRESS01;Database=VietTourAnalytics;Trusted_Connection=True;TrustServerCertificate=True"
  },
  "Jwt": {
    "Key": "VietTourAnalytics_SuperSecretKey_123456789",
    "Issuer": "VietTourAnalyticsAPI",
    "Audience": "VietTourAnalyticsClient",
    "ExpireMinutes": 120
  },
  "Gemini": {
    "ApiKey": "AIzaSyAtuhDW7j1WAAyRjSlVCUb4cY17qPRF77U"
  }
}
```

## 🚀 Cách Chạy

### 1. Khởi động Backend (.NET Core)
```bash
# Trong thư mục backend của bạn
dotnet run
# hoặc
dotnet watch run
```

### 2. Khởi động Frontend (Angular)
```bash
# Cách 1: Dùng script có sẵn
start-frontend.bat

# Cách 2: Chạy trực tiếp
ng serve --port 4201 --open
```

## 🔍 Kiểm Tra Kết Nối

### Khi frontend khởi động, nó sẽ tự động:
1. **Test backend connection** - Gọi `/api/health`
2. **Test database connection** - Gọi `/api/health/database`  
3. **Test Gemini AI** - Gọi `/api/ai/forecast`

### Nếu backend chưa chạy:
- ✅ Frontend vẫn hoạt động với **mock data**
- ⚠️ Hiển thị thông báo "Không thể kết nối đến backend"
- 🔄 Tự động retry khi backend sẵn sàng

## 📋 API Endpoints Cần Có Trong Backend

### Authentication
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/register`
- `POST /api/auth/refresh-token`

### Dashboard
- `GET /api/dashboard` - Tổng quan
- `GET /api/dashboard/kpi` - KPI metrics
- `GET /api/dashboard/provinces` - Top provinces
- `GET /api/dashboard/regions` - Region statistics

### Tourism Data
- `GET /api/tourism` - Tourism data với filters
- `GET /api/tourism/statistics` - Statistics
- `GET /api/tourism/forecast` - Forecast data

### AI Integration (Gemini)
- `POST /api/ai/forecast` - Generate forecast
- `POST /api/ai/analyze` - Analyze data

### Health Check
- `GET /api/health` - Backend health
- `GET /api/health/database` - Database health

## 🛠️ Troubleshooting

### SSL Certificate Issues
Nếu gặp lỗi SSL với HTTPS:
1. Thêm certificate exception trong browser
2. Hoặc chuyển backend sang HTTP trong development

### CORS Issues
Backend cần enable CORS cho `http://localhost:4201`:
```csharp
// Trong Startup.cs hoặc Program.cs
services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", builder =>
    {
        builder.WithOrigins("http://localhost:4201", "https://localhost:4201")
               .AllowAnyMethod()
               .AllowAnyHeader()
               .AllowCredentials();
    });
});

app.UseCors("AllowAngular");
```

## 📊 Mock Data vs Real Data

### Hiện tại (Mock Data):
- ✅ UI hoàn chỉnh với dữ liệu mẫu
- ✅ Tất cả components hoạt động
- ✅ Charts và visualizations

### Khi kết nối Backend:
- 🔄 Tự động chuyển từ mock sang real data
- 📈 Real-time updates
- 🔐 Authentication
- 💾 Data persistence

## 🎉 Kết Quả

Khi backend chạy thành công, bạn sẽ thấy:
- ✅ Connection status chuyển sang màu xanh
- 📊 Dữ liệu thực từ database
- 🤖 Gemini AI predictions
- 🔐 Login/logout functionality

---

**Lưu ý**: Frontend đã sẵn sàng 100%. Chỉ cần backend chạy là có thể kết nối ngay!