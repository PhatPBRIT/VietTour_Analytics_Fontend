import { Component, Input, Output, EventEmitter, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-vietnam-map',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="vietnam-map-container">
      <!-- Map Header -->
      <div class="map-header">
        <div class="map-title">
          <h3>Bản Đồ Du Lịch Việt Nam</h3>
          <p>Phân bố lượng khách theo tỉnh thành - Năm {{ selectedYear }}</p>
        </div>
        
        <div class="map-controls">
          <select 
            class="year-selector"
            [(ngModel)]="selectedYear" 
            (ngModelChange)="onYearChange($event)"
          >
            <option *ngFor="let year of availableYears" [value]="year">
              {{ year }}
            </option>
          </select>
        </div>
      </div>

      <!-- Simple Map Placeholder -->
      <div class="map-content">
        <div class="map-placeholder">
          <div class="vietnam-outline">
            <h4>🗺️ Bản đồ Việt Nam</h4>
            <p>Hiển thị dữ liệu du lịch theo tỉnh thành</p>
            <div class="major-provinces">
              <div class="province-item" *ngFor="let province of majorProvinces" 
                   (click)="onProvinceClick(province)">
                <span class="province-name">{{ province.name }}</span>
                <span class="province-visitors">{{ province.visitors | number }} khách</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .vietnam-map-container {
      background: white;
      border-radius: 8px;
      padding: 16px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .map-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .map-title h3 {
      margin: 0;
      color: #1f2937;
      font-size: 18px;
    }

    .map-title p {
      margin: 4px 0 0 0;
      color: #6b7280;
      font-size: 14px;
    }

    .year-selector {
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      background: white;
    }

    .map-content {
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .map-placeholder {
      text-align: center;
      padding: 20px;
      border: 2px dashed #e5e7eb;
      border-radius: 8px;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .vietnam-outline h4 {
      color: #3b82f6;
      margin: 0 0 8px 0;
    }

    .vietnam-outline p {
      color: #6b7280;
      margin: 0 0 16px 0;
    }

    .major-provinces {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 300px;
      margin: 0 auto;
    }

    .province-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 12px;
      background: #f3f4f6;
      border-radius: 6px;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .province-item:hover {
      background: #e5e7eb;
    }

    .province-name {
      font-weight: 500;
      color: #1f2937;
    }

    .province-visitors {
      color: #3b82f6;
      font-size: 14px;
    }
  `]
})
export class VietnamMapComponent implements OnInit {
  @Input() selectedYear: number = 2024;
  @Output() yearChanged = new EventEmitter<number>();
  @Output() provinceSelected = new EventEmitter<any>();

  availableYears: number[] = [];
  isLoading = false;
  isBrowser: boolean;

  majorProvinces = [
    { id: 1, name: 'Hà Nội', region: 'Đồng bằng sông Hồng', visitors: 4745000 },
    { id: 2, name: 'TP. Hồ Chí Minh', region: 'Đông Nam Bộ', visitors: 4200000 },
    { id: 3, name: 'Đà Nẵng', region: 'Nam Trung Bộ', visitors: 3180000 },
    { id: 4, name: 'Lâm Đồng', region: 'Tây Nguyên', visitors: 3250000 },
    { id: 5, name: 'Khánh Hòa', region: 'Nam Trung Bộ', visitors: 2890000 }
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.initializeYears();
  }

  ngOnInit(): void {
    // Simple initialization
  }

  private initializeYears(): void {
    const currentYear = new Date().getFullYear();
    this.availableYears = Array.from(
      { length: 10 }, 
      (_, i) => currentYear - i
    );
  }

  onYearChange(year: number): void {
    this.selectedYear = year;
    this.yearChanged.emit(year);
  }

  onProvinceClick(province: any): void {
    this.provinceSelected.emit(province);
  }
}