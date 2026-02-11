import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, Subscription, interval } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { LoginModalComponent } from '../../shared/components/login-modal/login-modal.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LoginModalComponent], 
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  
  currentUser$: Observable<any>; 
  showLoginModal = false;        
  showUserMenu = false;          
  
  private sub: Subscription = new Subscription();

  // Dữ liệu "Data Ecosystem" (Thay thế cho System Status cũ)
  ecoMetrics = [
    { 
      label: 'Live Data Stream', 
      value: '120 events/s', 
      status: 'active',
      icon: 'fas fa-satellite-dish',
      color: '#10b981'
    },
    { 
      label: 'AI Prediction Model', 
      value: 'Accuracy 94.2%', 
      status: 'stable',
      icon: 'fas fa-brain',
      color: '#8b5cf6'
    },
    { 
      label: 'Data Freshness', 
      value: '< 0.5s Latency', 
      status: 'realtime',
      icon: 'fas fa-bolt',
      color: '#f59e0b'
    },
    { 
      label: 'Integration Source', 
      value: '50+ OTA Connected', 
      status: 'linked',
      icon: 'fas fa-link',
      color: '#3b82f6'
    }
  ];

  // Dữ liệu phân tích nâng cao (Analytics Cards)
  analyticsData = {
    totalVisitors: 15240900,
    forecastNextMonth: 16500000,
    growthRate: 12.5
  };

  topMarkets = [
    { country: 'Hàn Quốc', flag: '🇰🇷', percent: 35, color: '#ec4899' },
    { country: 'Trung Quốc', flag: '🇨🇳', percent: 25, color: '#ef4444' },
    { country: 'Mỹ', flag: '🇺🇸', percent: 15, color: '#3b82f6' }
  ];

  trendingDest = {
    name: 'Ninh Bình',
    growth: 45,
    rank: 1,
    image: 'https://cdn.vntrip.vn/cam-nang/wp-content/uploads/2017/08/trang-an-ninh-binh-vntrip.jpg' // Ảnh minh họa
  };

  portalCards = [
    {
      icon: 'fas fa-chart-line',
      iconColor: '#2563eb',
      title: 'Real-time Stats',
      description: 'Truy vấn dữ liệu Top Tỉnh thành và biểu đồ tăng trưởng từ Redis Cache.',
      route: '/dashboard'
    },
    {
      icon: 'fas fa-file-export',
      iconColor: '#16a34a',
      title: 'Export Engine',
      description: 'Xuất báo cáo kỹ thuật định dạng XLSX chuyên nghiệp.',
      route: '/tourism'
    },
    {
      icon: 'fas fa-brain',
      iconColor: '#8b5cf6',
      title: 'Predictive Hub',
      description: 'Dự báo thông minh bằng mô hình hồi quy (Linear Regression).',
      route: '/forecast'
    }
  ];

  constructor(private authService: AuthService) {
    this.currentUser$ = this.authService.currentUser$;
  }

  ngOnInit() {
    this.sub.add(
      interval(2500).subscribe(() => {
        this.simulateLiveMetrics();
      })
    );
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  simulateLiveMetrics() {
    // Giả lập dữ liệu nhảy múa cho sinh động
    const events = 110 + Math.floor(Math.random() * 30);
    this.ecoMetrics[0].value = `${events} events/s`;

    // Tăng nhẹ lượng khách
    this.analyticsData.totalVisitors += Math.floor(Math.random() * 5);
  }
  
  openLogin() { this.showLoginModal = true; }
  closeLogin() { this.showLoginModal = false; }
  onLoginSuccess() { this.showLoginModal = false; }
  toggleUserMenu() { this.showUserMenu = !this.showUserMenu; }
  logout() {
    this.authService.logout();
    this.showUserMenu = false;
  }
}