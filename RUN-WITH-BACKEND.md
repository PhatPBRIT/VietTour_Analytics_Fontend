# Chạy Frontend với Backend .NET Core

## 🚀 Cách Chạy (Đã Sửa Lỗi SSL)

### Option 1: Sử dụng Script (Khuyến nghị)
```bash
cd viettour-analytics
./start-with-ssl-bypass.bat
```

### Option 2: Sử dụng NPM Script
```bash
cd viettour-analytics
npm run start:ssl
```

### Option 3: Chạy Manual với Environment Variable
```bash
cd viettour-analytics
set NODE_TLS_REJECT_UNAUTHORIZED=0
ng serve --port 4200 --open
```

## ✅ Đã Sửa Lỗi SSL Certificate

### Vấn đề trước đây:
- `DEPTH_ZERO_SELF_SIGNED_CERT` error
- `fetch failed` với HTTPS endpoints
- Status 0 responses

### Giải pháp đã áp dụng:
1. **Environment Variable**: `NODE_TLS_REJECT_UNAUTHORIZED=0`
2. **Server.ts**: Thêm SSL bypass cho SSR
3. **Package.json**: Script `start:ssl` với SSL bypass
4. **Batch file**: Script tự động với SSL bypass

## 📊 Kết Quả Mong Đợi

### Console Logs:
```
🔗 VIETTOUR ANALYTICS - PRODUCTION MODE
📊 Đang kết nối với SQL Server thật
🔧 Backend cần chạy trên port 7079
✅ SSL Certificate validation disabled for development

🔄 API GET: https://localhost:7079/api/stats/top-provinces-alltime
📊 Backend response: { success: true, data: [...] }
✅ Extracted data: [8 provinces data]
```

### Dashboard sẽ hiển thị:
- ✅ KPI Cards với dữ liệu thật từ SQL Server
- ✅ Top 8 tỉnh thành từ backend
- ✅ Biểu đồ với dữ liệu thật
- ✅ Status "PRODUCTION" thay vì "DEMO"

## 🔧 Troubleshooting

### Nếu vẫn lỗi SSL:
1. Restart terminal/command prompt
2. Chạy lại với script: `./start-with-ssl-bypass.bat`
3. Kiểm tra environment variable: `echo %NODE_TLS_REJECT_UNAUTHORIZED%`

### Nếu Backend không response:
1. Kiểm tra backend đang chạy: https://localhost:7079/swagger
2. Test endpoint manual: `curl -k https://localhost:7079/api/stats/top-provinces-alltime`
3. Xem backend logs có lỗi gì không

### Nếu data không hiển thị:
1. Mở Developer Tools (F12)
2. Xem Console logs để debug
3. Kiểm tra Network tab có API calls thành công không

## 🎯 Backend Requirements

### Backend phải có các endpoints:
- `GET /api/stats/top-provinces-alltime`
- `GET /api/master/provinces`
- `GET /api/forecast/{id}`
- `GET /api/stats/overview`

### Response format mong đợi:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "province": "Hà Nội",
      "visitors": 4745000,
      "region": "Đồng bằng sông Hồng"
    }
  ]
}
```

## 🔒 Security Note

**Chỉ sử dụng SSL bypass trong development!**
- Production phải có SSL certificate hợp lệ
- Không commit `NODE_TLS_REJECT_UNAUTHORIZED=0` vào production code
- Chỉ dùng cho localhost development