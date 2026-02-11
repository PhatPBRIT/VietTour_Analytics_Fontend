import { Component, Input, OnChanges, ViewChild, ElementRef, SimpleChanges, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  fill?: boolean;
  tension?: number;
}

export interface ChartOptions {
  responsive?: boolean;
  maintainAspectRatio?: boolean;
}

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-container">
      <div class="chart-header" *ngIf="title">
        <h3>{{ title }}</h3>
        <p *ngIf="subtitle">{{ subtitle }}</p>
      </div>
      
      <div class="chart-wrapper" [style.height.px]="height">
        <canvas #chartCanvas [width]="width" [height]="height"></canvas>
        
        <div class="chart-loading" *ngIf="loading">
          <p>Đang tải...</p>
        </div>
        
        <div class="chart-no-data" *ngIf="!loading && !hasData">
          <p>Chưa có dữ liệu</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chart-container {
      background: white; border-radius: 12px; padding: 20px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.05); position: relative;
      border: 1px solid #e2e8f0;
    }
    .chart-header { text-align: center; margin-bottom: 15px; }
    .chart-header h3 { margin: 0; font-size: 1.1rem; color: #1e293b; font-weight: 700; }
    .chart-header p { margin: 4px 0 0; font-size: 0.85rem; color: #64748b; }
    .chart-wrapper { position: relative; width: 100%; display: flex; justify-content: center; }
    canvas { max-width: 100%; }
    .chart-loading, .chart-no-data {
      position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      color: #94a3b8; font-style: italic; font-size: 0.9rem;
    }
  `]
})
export class ChartComponent implements OnChanges {
  @Input() chartType: 'bar' | 'doughnut' = 'bar';
  @Input() chartData?: ChartData;
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() width: number = 600;
  @Input() height: number = 300;
  @Input() loading: boolean = false;

  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  private isBrowser: boolean;
  
  get hasData(): boolean {
    return !!this.chartData && !!this.chartData.datasets && this.chartData.datasets.length > 0 && this.chartData.datasets[0].data.length > 0;
  }

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isBrowser && (changes['chartData'] || changes['chartType'])) {
      setTimeout(() => this.renderChart(), 0);
    }
  }

  private renderChart(): void {
    const canvas = this.chartCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    
    if (!ctx || !this.hasData) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (this.chartType === 'doughnut') {
      this.drawDoughnutChart(ctx, canvas);
    } else {
      this.drawBarChart(ctx, canvas);
    }
  }

  private drawBarChart(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
    const dataset = this.chartData!.datasets[0];
    const data = dataset.data;
    const labels = this.chartData!.labels;
    const bgColors = Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor : [dataset.backgroundColor || '#3b82f6'];

    const padding = 40;
    const chartWidth = canvas.width - (padding * 2);
    const chartHeight = canvas.height - (padding * 2);
    const maxValue = Math.max(...data) || 1;

    const barWidth = (chartWidth / data.length) * 0.6;
    const spacing = (chartWidth / data.length) * 0.4;

    ctx.beginPath();
    ctx.strokeStyle = '#e2e8f0';
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();

    data.forEach((value, i) => {
      const barHeight = (value / maxValue) * chartHeight;
      const x = padding + spacing/2 + i * (barWidth + spacing);
      const y = canvas.height - padding - barHeight;

      const color = Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor[i % dataset.backgroundColor.length] : (dataset.backgroundColor as string);
      ctx.fillStyle = color || '#3b82f6';
      ctx.fillRect(x, y, barWidth, barHeight);

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(value.toString(), x + barWidth/2, y - 8);

      ctx.fillStyle = '#1e293b';
      ctx.font = '11px Inter, sans-serif';
      const label = labels[i].length > 10 ? labels[i].substring(0, 8) + '..' : labels[i];
      ctx.fillText(label, x + barWidth/2, canvas.height - padding + 20);
    });
  }

  private drawDoughnutChart(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
    const dataset = this.chartData!.datasets[0];
    const data = dataset.data;
    const labels = this.chartData!.labels;
    const bgColors = Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor : ['#3b82f6'];

    const total = data.reduce((a, b) => a + b, 0);
    let startAngle = -0.5 * Math.PI; 
    
    // Điều chỉnh vị trí: Dành 65% bên trái cho biểu đồ, phần còn lại cho Chú thích
    const chartAreaWidth = canvas.width * 0.65;
    const centerX = chartAreaWidth / 2;
    const centerY = canvas.height / 2;
    const outerRadius = Math.min(centerX, centerY) - 20;
    const innerRadius = outerRadius * 0.6; 

    // 1. Vẽ các miếng tròn
    data.forEach((value, i) => {
      const sliceAngle = (value / total) * 2 * Math.PI;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
      ctx.closePath();

      ctx.fillStyle = Array.isArray(bgColors) ? bgColors[i % bgColors.length] : (bgColors as string);
      ctx.fill();
      
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Vẽ % lên biểu đồ nếu miếng đủ lớn
      if (value / total > 0.05) {
        const midAngle = startAngle + sliceAngle / 2;
        const textRadius = (innerRadius + outerRadius) / 2;
        const textX = centerX + Math.cos(midAngle) * textRadius;
        const textY = centerY + Math.sin(midAngle) * textRadius;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const percent = ((value / total) * 100).toFixed(1);
        ctx.fillText(`${percent}%`, textX, textY);
      }

      startAngle = endAngle;
    });

    // Cắt lỗ tròn ở giữa
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    
    // Vẽ text ở tâm
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("Thị phần", centerX, centerY);

    // 2. Vẽ Chú thích (Legend) bên phải
    const legendX = chartAreaWidth + 10;
    let legendY = (canvas.height - (labels.length * 25)) / 2;
    if (legendY < 20) legendY = 20; // Đảm bảo không bị trôi lên quá cao

    labels.forEach((label, i) => {
        const y = legendY + (i * 28);
        const color = Array.isArray(bgColors) ? bgColors[i % bgColors.length] : (bgColors as string);
        
        // Ô màu
        ctx.fillStyle = color;
        ctx.fillRect(legendX, y, 14, 14);
        
        // Tên vùng
        ctx.fillStyle = '#334155';
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(label, legendX + 22, y);
    });
  }
}