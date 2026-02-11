import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ForecastService } from '../../core/services/forecast.service';
import { MasterDataService } from '../../core/services/master-data.service';
import { AuthService } from '../../core/services/auth.service';
import { ChartComponent } from '../../shared/chart/chart.component'; 

@Component({
  selector: 'app-forecast',
  standalone: true,
  imports: [CommonModule, FormsModule, ChartComponent],
  templateUrl: './forecast.component.html',
  styleUrls: ['./forecast.component.css']
})
export class ForecastComponent implements OnInit {
  
  provinceId: number = 1;
  provinces: any[] = [];
  
  forecastData: any[] = [];
  aiAdvice: string = ''; 
  
  chartData: any;
  chartLoading = false;
  loading = false;
  errorMessage = '';

  isLoggedIn = false;
  currentUser: any = null;

  constructor(
    private forecastService: ForecastService,
    private masterDataService: MasterDataService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isLoggedIn = !!user;
    });

    this.loadProvinces();
  }

  loadProvinces() {
    this.masterDataService.getProvinces().subscribe({
      next: (res: any) => this.provinces = res.data || res,
      error: (err) => console.error(err)
    });
  }

  loadForecast() {
    if (!this.isLoggedIn) {
      alert("Vui lòng đăng nhập để sử dụng tính năng phân tích AI!");
      return;
    }

    this.loading = true;
    this.chartLoading = true;
    this.errorMessage = '';
    this.forecastData = []; 
    this.aiAdvice = '';
    this.chartData = null;

    this.forecastService.getForecast(this.provinceId).subscribe({
      next: (res: any) => {
        if (res && (res.success || res.Success) && res.data) {
          this.forecastData = res.data.dataPoints || [];
          this.aiAdvice = res.data.aiInsight || 'Không có lời khuyên.';
          this.updateChartData();
        } else {
          this.errorMessage = res.message || 'Không có dữ liệu.';
        }
        this.loading = false;
        this.chartLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        if (err.status === 401) {
            this.errorMessage = 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.';
        } else {
            this.errorMessage = err.error?.message || 'Lỗi kết nối AI.';
        }
        this.loading = false;
        this.chartLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  updateChartData() {
    if (!this.forecastData.length) return;

    const labels = this.forecastData.map(item => item.year.toString());
    const dataValues = this.forecastData.map(item => Number(item.value) / 1000000); 

    this.chartData = {
      labels: labels,
      datasets: [{
        label: 'Khách dự báo (Triệu lượt)',
        data: dataValues,
        backgroundColor: ['#10b981', '#34d399', '#6ee7b7'],
        borderWidth: 0,
        borderRadius: 8
      }]
    };
  }

  onProvinceChange() {
    if (this.provinceId && this.isLoggedIn) {
      this.loadForecast();
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  getGrowthRate(index: number): number {
    if (index === 0) return 0; 
    const current = this.forecastData[index].value;
    const previous = this.forecastData[index - 1].value;
    return ((current - previous) / previous) * 100;
  }
}