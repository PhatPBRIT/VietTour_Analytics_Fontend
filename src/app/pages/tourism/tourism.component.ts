import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TourismService } from '../../core/services/tourism.service';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-tourism',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tourism.component.html',
  styleUrls: ['./tourism.component.css']
})
export class TourismComponent implements OnInit {
  year = 2024;
  data: any[] = [];
  loading = false;
  maxVal = 1;

  constructor(private tourismService: TourismService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    if (this.loading) return;

    this.loading = true;

    this.tourismService.getByYear(this.year).subscribe({
      next: (res) => {
        let rawData = Array.isArray(res) ? res : (res as any)?.data || [];
        
        this.data = rawData.sort((a: any, b: any) => {
          const valA = a.totalVisitors || a.TotalVisitors || a.visitors || a.Total || 0;
          const valB = b.totalVisitors || b.TotalVisitors || b.visitors || b.Total || 0;
          return valB - valA;
        });

        this.calculateMax();
        this.loading = false;
      },
      error: () => {
        this.data = [];
        this.loading = false;
      }
    });
  }

  calculateMax(): void {
    if (this.data && this.data.length > 0) {
      this.maxVal = Math.max(...this.data.map(d => 
        d.totalVisitors || d.TotalVisitors || d.visitors || d.Total || 0
      ));
      if (this.maxVal === 0) this.maxVal = 1;
    }
  }

  getPercentage(value: number): number {
    if (!value) return 0;
    return (value / this.maxVal) * 100;
  }

  exportExcel(): void {
    if (!this.data || this.data.length === 0) {
      alert('Chưa có dữ liệu để xuất! Vui lòng nhấn nút "TRUY XUẤT DỮ LIỆU" trước.');
      return;
    }

    const exportData = this.data.map((item, index) => ({
      'STT': index + 1,
      'Khu Vực / Tỉnh Thành': item.provinceName || item.ProvinceName || item.Province,
      'Phân Vùng': item.region || item.Region,
      'Lượt Khách': item.totalVisitors || item.TotalVisitors || item.visitors || item.Total || 0
    }));

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `DuLich_${this.year}`);
    XLSX.writeFile(wb, `Bao_Cao_Du_Lich_${this.year}.xlsx`);
  }
}