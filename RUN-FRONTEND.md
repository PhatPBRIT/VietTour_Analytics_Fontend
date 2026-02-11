# Hướng Dẫn Chạy Frontend VietTour Analytics

## Yêu Cầu Hệ Thống
- Node.js 18+ 
- Angular CLI 21+
- NPM hoặc Yarn

## Cách Chạy

### 1. Cài Đặt Dependencies
```bash
cd viettour-analytics
npm install
```

### 2. Chạy Development Server
```bash
# Chạy trên port 4200
ng serve --port 4200

# Hoặc chạy và tự động mở browser
ng serve --port 4200 --open
```

### 3. Truy Cập Ứng Dụng
- URL: http://localhost:4200
- Dashboard sẽ hiển thị với dữ liệu mẫu

## Tính Năng Hiện Tại

### ✅ Đã Hoàn Thành
- **Dashboard tổng quan** với KPI cards
- **Biểu đồ Top tỉnh thành** (Bar Chart)
- **Biểu đồ thị phần vùng miền** (Doughnut Chart) 
- **Biểu đồ xu hướng theo tháng** (Line Chart)
- **Bản đồ Việt Nam** tương tác
- **Ranking tỉnh thành** với progress bars
- **Thống kê vùng miền** chi tiết
- **Responsive design** cho mobile/tablet
- **Loading states** và error handling
- **Mock data** phong phú cho demo

### 🔄 Đang Sử Dụng Mock Data
Do backend chưa kết nối được, frontend đang sử dụng dữ liệu mẫu:
- 8 tỉnh thành hàng đầu
- 5 vùng miền chính
- Xu hướng 12 tháng
- KPI metrics tổng quan

## Cấu Trúc Dashboard

### KPI Cards (Hàng Đầu)
- **Tổng lượt khách**: 26M lượt
- **Khách quốc tế**: 8.5M lượt  
- **Chiếm tỷ trọng top 5**: 64.2%

### Biểu Đồ & Visualizations
1. **Top Tỉnh Thành** - Bar chart
2. **Thị Phần Vùng** - Doughnut chart
3. **Xu Hướng Tháng** - Line chart
4. **Bản Đồ Việt Nam** - Interactive map

### Ranking & Stats
- **Top 8 tỉnh thành** với progress bars
- **5 vùng miền** với thống kê chi tiết
- **Growth indicators** và market share

## Kết Nối Backend

### Cấu Hình Hiện Tại
```typescript
// environment.ts
apiUrl: 'http://localhost:7079/api'
enableMockData: true  // Bật mock data
```

### Khi Backend Sẵn Sàng
1. Đảm bảo backend chạy trên port 7079
2. Tắt mock data: `enableMockData: false`
3. Restart frontend

## Lệnh Hữu Ích

```bash
# Build production
ng build --configuration production

# Chạy tests
ng test

# Lint code
ng lint

# Analyze bundle
ng build --stats-json
npx webpack-bundle-analyzer dist/viettour-analytics/stats.json
```

## Troubleshooting

### Lỗi Port Đã Sử Dụng
```bash
# Tìm process đang dùng port 4200
netstat -ano | findstr :4200
# Kill process
taskkill /PID <PID> /F
```

### Lỗi Dependencies
```bash
# Clear cache và reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Backend Connection Issues
- Kiểm tra backend có chạy trên port 7079
- Tạm thời sử dụng mock data (`enableMockData: true`)
- Xem console để debug API errors

## Performance

### Bundle Size
- Main bundle: ~300KB
- Styles: ~9KB
- Total initial: ~309KB

### Loading Times
- First load: ~3-4 giây
- Subsequent loads: ~1-2 giây
- Chart rendering: ~500ms

## Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

**Lưu ý**: Dashboard hiện đang hoạt động hoàn toàn với mock data và có thể demo đầy đủ tính năng mà không cần backend.