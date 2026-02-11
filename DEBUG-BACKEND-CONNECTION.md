# Debug Backend Connection Guide

## 🔍 Kiểm Tra Kết Nối Backend

### 1. Chạy Frontend với Backend Test
```bash
cd viettour-analytics
ng serve --port 4200 --open
```

### 2. Kiểm Tra Backend Test Component
- Dashboard sẽ hiển thị **Backend Connection Test** ở đầu trang
- Component sẽ tự động test các endpoints:
  - `/api/stats/top-provinces-alltime`
  - `/api/master/provinces` 
  - `/api/forecast/1`
  - `/api/stats/overview`

### 3. Xem Kết Quả Test
- ✅ **Success**: Endpoint hoạt động tốt
- ❌ **Failed**: Có lỗi kết nối
- 🔄 **Testing**: Đang kiểm tra

### 4. Debug Console Logs
Mở Developer Tools (F12) và xem:

#### Production Mode
```
🔗 VIETTOUR ANALYTICS - PRODUCTION MODE
📊 Đang kết nối với SQL Server thật
🔧 Backend cần chạy trên port 7079
```

#### API Calls
```
🔄 API GET: https://localhost:7079/api/stats/top-provinces-alltime
📊 Backend response: {...}
✅ Extracted data: [...]
```

#### Errors
```
❌ API GET Error: https://localhost:7079/api/stats/top-provinces-alltime
Error: fetch failed / SSL error / 404 Not Found
```

## 🛠️ Troubleshooting

### Lỗi SSL Certificate
**Triệu chứng**: `self-signed certificate` error
**Giải pháp**:
1. Thêm certificate exception trong browser
2. Hoặc đổi backend sang HTTP trong development

### Lỗi 404 Not Found
**Triệu chứng**: Status 404 trong test results
**Giải pháp**:
1. Kiểm tra backend có endpoint này không
2. Xem Swagger UI: https://localhost:7079/swagger
3. Cập nhật endpoint paths trong environment.ts

### Lỗi CORS
**Triệu chứng**: CORS policy error
**Giải pháp**:
1. Kiểm tra backend có enable CORS cho localhost:4200
2. Xem Program.cs có cấu hình CORS đúng không

### Backend Không Chạy
**Triệu chứng**: Connection refused / timeout
**Giải pháp**:
1. Chạy backend: `dotnet run`
2. Kiểm tra port 7079 có bị chiếm không
3. Xem backend logs có lỗi gì không

### SQL Server Connection
**Triệu chứng**: Backend chạy nhưng không có data
**Giải pháp**:
1. Kiểm tra SQL Server đang chạy
2. Test connection string trong appsettings.json
3. Kiểm tra database VietTourAnalytics có tồn tại
4. Xem có data trong tables không

## 📊 Expected Backend Response Format

### Top Provinces Endpoint
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "province": "Hà Nội",
      "region": "Đồng bằng sông Hồng", 
      "visitors": 4745000,
      "internationalVisitors": 1245000,
      "domesticVisitors": 3500000,
      "growth": 12.5
    }
  ]
}
```

### Master Provinces Endpoint
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Hà Nội",
      "region": "Đồng bằng sông Hồng"
    }
  ]
}
```

## 🎯 Next Steps

1. **Nếu tất cả tests PASS**: Backend kết nối thành công!
2. **Nếu có tests FAIL**: Xem error details và fix theo hướng dẫn
3. **Nếu data format khác**: Cập nhật transform logic trong services

## 🔧 Quick Fixes

### Tắt SSL Verification (Development Only)
```typescript
// environment.ts
apiUrl: 'http://localhost:7079/api' // HTTP thay vì HTTPS
```

### Enable Mock Data Temporarily
```typescript
// environment.ts
enableMockData: true // Dùng mock data khi backend có vấn đề
```

### Check Backend Endpoints
```bash
# Test manual
curl -k https://localhost:7079/api/stats/top-provinces-alltime
curl -k https://localhost:7079/swagger/v1/swagger.json
```