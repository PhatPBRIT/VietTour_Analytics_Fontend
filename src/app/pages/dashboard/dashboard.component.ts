import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef, NgZone, Pipe, PipeTransform, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, of, forkJoin } from 'rxjs';
import { takeUntil, catchError, finalize } from 'rxjs/operators';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { AuthService } from '../../core/services/auth.service';
import { StatsService } from '../../core/services/stats.service';
import { TourismService } from '../../core/services/tourism.service';
import { ChatService } from '../../core/services/chat.service';

import { LoginModalComponent } from '../../shared/components/login-modal/login-modal.component';
import { PremiumCardComponent } from '../../shared/components/premium-card/premium-card.component';
import { ChartComponent } from '../../shared/chart/chart.component';

@Pipe({ name: 'safeHtml', standalone: true })
export class SafeHtmlPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}
  transform(value: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(value || '');
  }
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LoginModalComponent,
    PremiumCardComponent,
    ChartComponent,
    SafeHtmlPipe
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('chatScroll') private chatScrollContainer!: ElementRef;
  private destroy$ = new Subject<void>();
  
  years: number[] = [2019, 2020, 2021, 2022, 2023, 2024];
  year = 2024;
  
  loading = false;
  isExporting = false;
  currentUser: any = null;
  isAuthenticated = false;
  showLoginModal = false;
  
  showChat = false;
  userInput = '';
  messages: any[] = [];
  isChatLoading = false;

  topProvinces: any[] = [];
  regionStats: any[] = [];
  kpiData: any[] = []; 
  trendData: any[] = []; 
  businessInsights: any[] = [];

  regionChartData: any;   
  trendChartData: any;

  constructor(
    private authService: AuthService,
    private statsService: StatsService,
    private tourismService: TourismService,
    private chatService: ChatService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.authService.currentUser$
        .pipe(takeUntil(this.destroy$))
        .subscribe(user => {
          this.currentUser = user;
          this.isAuthenticated = !!user;
        });

      // --- FIX QUAN TRỌNG: Dùng NgZone để ép cập nhật giao diện ---
      this.chatService.messages$
        .pipe(takeUntil(this.destroy$))
        .subscribe(msgs => {
          this.ngZone.run(() => {
            this.messages = msgs;
            this.cdr.detectChanges(); // Ép Angular kiểm tra thay đổi ngay lập tức
            this.scrollToBottom();
          });
        });

      this.chatService.isLoading$
        .pipe(takeUntil(this.destroy$))
        .subscribe(loading => {
          this.ngZone.run(() => {
            this.isChatLoading = loading;
            this.cdr.detectChanges(); // Cập nhật trạng thái loading ngay lập tức để tắt/bật spinner
            if (loading) {
              this.scrollToBottom();
            }
          });
        });
      // ------------------------------------------------------------

      this.loadDashboardData();
      this.trendData = []; 
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onYearChange() {
    this.loadDashboardData();
  }

  toggleChat() {
    this.showChat = !this.showChat;
    if (this.showChat) {
      // Chờ animation mở cửa sổ chat xong rồi mới cuộn
      setTimeout(() => this.scrollToBottom(), 100);
    }
  }

  sendMessage() {
    if (!this.userInput.trim()) return;
    const msg = this.userInput;
    this.userInput = '';
    
    // Gửi tin nhắn
    this.chatService.sendMessage(msg, this.currentUser?.id || 1);
    
    // Cuộn xuống ngay lập tức để thấy tin nhắn của mình
    this.scrollToBottom();
  }

  scrollToBottom() {
    if (isPlatformBrowser(this.platformId)) {
      // Tăng thời gian chờ lên 150ms để chắc chắn HTML đã render xong
      setTimeout(() => {
        try {
          if (this.chatScrollContainer) {
            const element = this.chatScrollContainer.nativeElement;
            element.scrollTop = element.scrollHeight;
            
            // Thử thêm phương thức scroll mới cho mượt
            element.scrollTo({
              top: element.scrollHeight,
              behavior: 'smooth'
            });
          }
        } catch (e) {
          console.error('Scroll error:', e);
        }
      }, 150);
    }
  }

  refreshData() {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.loading = true;
    this.cdr.detectChanges();

    const safetyTimeout = setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.cdr.detectChanges();
      }
    }, 5000);

    forkJoin({
      allData: this.tourismService.getByYear(this.year).pipe(catchError(() => of([]))),
      topProv: this.statsService.getTopProvinces(this.year, 100).pipe(catchError(() => of([]))),
      intlData: this.tourismService.getInternationalStats(this.year).pipe(catchError(() => of([])))
    })
    .pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        clearTimeout(safetyTimeout);
        this.ngZone.run(() => { // Đảm bảo tắt loading dashboard trong Zone
          this.loading = false;
          this.cdr.detectChanges();
        });
      })
    )
    .subscribe(res => {
      const tourismData = this.safeArray(res.allData);
      const provinceData = this.safeArray(res.topProv);
      const internationalData = this.safeArray(res.intlData);
      
      this.ngZone.run(() => { // Xử lý dữ liệu trong Zone
        this.processRealData(tourismData, provinceData, internationalData);
      });
    });
  }

  private processRealData(allData: any[], topProv: any[], intlData: any[]) {
    const getVal = (item: any, ...keys: string[]) => {
      if (!item) return 0;
      for (const key of keys) {
        if (item[key] !== undefined && item[key] !== null) return Number(item[key]);
      }
      return 0;
    };

    const getStr = (item: any, ...keys: string[]) => {
      if (!item) return 'Chưa rõ';
      for (const key of keys) {
        if (item[key]) return item[key];
      }
      return 'Chưa rõ';
    };

    const total = allData.reduce((sum, item) => sum + getVal(item, 'TotalVisitors', 'totalVisitors', 'Total', 'total'), 0);
    const intl = allData.reduce((sum, item) => sum + getVal(item, 'InternationalVisitors', 'internationalVisitors', 'International'), 0);
    const revenue = allData.reduce((sum, item) => sum + getVal(item, 'TotalRevenue', 'totalRevenue', 'Revenue', 'revenue'), 0);
    
    this.updateKPI(total, intl, revenue);

    let cleanProvinces = topProv.filter(p => {
      const name = getStr(p, 'Province', 'province', 'ProvinceName', 'provinceName');
      return name !== 'Các tỉnh khác' && name !== 'N/A' && name !== 'Chưa rõ';
    });

    cleanProvinces.sort((a, b) => {
      const valA = getVal(a, 'Total', 'total', 'TotalVisitors', 'totalVisitors');
      const valB = getVal(b, 'Total', 'total', 'TotalVisitors', 'totalVisitors');
      return valB - valA;
    });

    const top5 = cleanProvinces.slice(0, 5).map(p => ({
      province: getStr(p, 'Province', 'province', 'ProvinceName', 'provinceName'),
      visitors: getVal(p, 'Total', 'total', 'TotalVisitors', 'totalVisitors'),
      revenue: getVal(p, 'Revenue', 'totalRevenue', 'TotalRevenue')
    }));

    this.topProvinces = top5;

    const regionMap = new Map<string, {visitors: number, count: number}>();
    allData.forEach(item => {
      let region = getStr(item, 'Region', 'region');
      if (item.Province && item.Province.Region) {
        region = item.Province.Region.Name || region;
      }
      if (!region || region === 'Chưa rõ' || region === 'Vùng Khác') return;

      const val = getVal(item, 'TotalVisitors', 'totalVisitors', 'visitors');
      const current = regionMap.get(region) || {visitors: 0, count: 0};
      regionMap.set(region, {visitors: current.visitors + val, count: current.count + 1});
    });

    this.regionStats = Array.from(regionMap.entries())
      .map(([region, val]) => ({
        region,
        totalVisitors: val.visitors,
        provinceCount: val.count,
        percentage: 0,
        marketShare: 0
      }))
      .sort((a, b) => b.totalVisitors - a.totalVisitors);

    const totalRegionVisitors = this.regionStats.reduce((sum, r) => sum + r.totalVisitors, 0);
    this.regionStats.forEach(r => {
      r.percentage = totalRegionVisitors > 0 ? (r.totalVisitors / totalRegionVisitors) * 100 : 0;
      r.marketShare = r.percentage;
    });

    this.regionChartData = {
      labels: this.regionStats.map(r => r.region),
      datasets: [{
        label: 'Thị phần (%)',
        data: this.regionStats.map(r => parseFloat(r.percentage.toFixed(1))),
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#6366f1'],
        borderWidth: 0
      }]
    };

    const targetProvinceNames = top5.map(p => p.province);
    const marketMap = new Map<string, any>();
    
    targetProvinceNames.forEach(name => {
      marketMap.set(name, { Korea: 0, China: 0, US: 0, TotalKnown: 0 });
    });

    intlData.forEach((item: any) => {
      const pName = getStr(item, 'Province', 'province');
      if (marketMap.has(pName)) {
        const pData = marketMap.get(pName);
        const nationality = getStr(item, 'Nationality', 'nationality');
        const count = getVal(item, 'Count', 'count', 'VisitorCount');
        
        if (nationality.includes('Hàn Quốc')) pData.Korea += count;
        else if (nationality.includes('Trung Quốc')) pData.China += count;
        else if (['Mỹ', 'Úc', 'Anh', 'Pháp', 'Đức'].some(n => nationality.includes(n))) pData.US += count;
        
        pData.TotalKnown += count;
      }
    });

    const chartLabels = targetProvinceNames;
    const dataKorea: number[] = [];
    const dataChina: number[] = [];
    const dataUS: number[] = [];
    const dataOthers: number[] = [];

    chartLabels.forEach(provName => {
      const mData = marketMap.get(provName) || { Korea: 0, China: 0, US: 0, TotalKnown: 0 };
      const provinceRecord = allData.find(p => getStr(p, 'ProvinceName', 'Province', 'provinceName', 'province') === provName);
      
      const realTotalIntl = provinceRecord ? getVal(provinceRecord, 'InternationalVisitors', 'internationalVisitors') : mData.TotalKnown;
      
      const others = Math.max(0, realTotalIntl - mData.TotalKnown);

      dataKorea.push(parseFloat((mData.Korea / 1000000).toFixed(2)));
      dataChina.push(parseFloat((mData.China / 1000000).toFixed(2)));
      dataUS.push(parseFloat((mData.US / 1000000).toFixed(2)));
      dataOthers.push(parseFloat((others / 1000000).toFixed(2)));
    });

    this.trendChartData = {
      labels: chartLabels, 
      datasets: [
        { label: 'Hàn Quốc', data: dataKorea, backgroundColor: '#8b5cf6', stack: 'mk' },
        { label: 'Trung Quốc', data: dataChina, backgroundColor: '#ef4444', stack: 'mk' },
        { label: 'Âu/Mỹ', data: dataUS, backgroundColor: '#3b82f6', stack: 'mk' },
        { label: 'Khác', data: dataOthers, backgroundColor: '#cbd5e1', stack: 'mk' }
      ]
    };

    this.generateInsights(marketMap, this.year);
  }

  private generateInsights(marketMap: Map<string, any>, currentYear: number) {
    this.businessInsights = [];

    marketMap.forEach((val, province) => {
      const maxVal = Math.max(val.Korea, val.China, val.US);
      if (maxVal <= 0) return;

      let trend = '';
      let advice = '';
      let market = '';

      if (val.Korea === maxVal) market = 'Hàn Quốc';
      else if (val.China === maxVal) market = 'Trung Quốc';
      else market = 'Âu/Mỹ';

      if (currentYear <= 2020) {
        if (market === 'Trung Quốc') {
          trend = `Lượng khách Trung Quốc chiếm tỷ trọng lớn nhưng đang có dấu hiệu chững lại.`;
          advice = `Chuẩn bị kịch bản đa dạng hóa thị trường. Tận dụng nguồn thu hiện tại để nâng cấp cơ sở hạ tầng chờ đón làn sóng mới.`;
        } else if (market === 'Hàn Quốc') {
          trend = `Thị trường khách Hàn bắt đầu tăng trưởng mạnh tại các điểm đến nghỉ dưỡng.`;
          advice = `Hợp tác với các công ty lữ hành Hàn Quốc. Xây dựng các gói Golf Tour kết hợp nghỉ dưỡng cao cấp.`;
        } else {
          trend = `Khách Âu/Mỹ duy trì ổn định, tập trung vào các trải nghiệm văn hóa.`;
          advice = `Bảo tồn cảnh quan, phát triển du lịch xanh (Eco-tourism) để giữ chân tệp khách khó tính này.`;
        }
      } 
      else if (currentYear >= 2021 && currentYear <= 2022) {
        trend = `Thị trường đang trong giai đoạn phục hồi. ${market} là nhóm khách quay trở lại đầu tiên.`;
        advice = `Tập trung vào an toàn vệ sinh và du lịch không chạm (Contactless). Đẩy mạnh marketing số để gợi nhớ thương hiệu. Ưu đãi "Welcome Back" cho khách cũ.`;
      } 
      else {
        if (province.includes('Hà Nội') || province.includes('TP.HCM')) {
          if (market === 'Hàn Quốc') {
            trend = `Khách Hàn thế hệ trẻ (Gen Z) tăng mạnh, thích cafe, check-in và mua sắm.`;
            advice = `Phát triển các tổ hợp 'Instagrammable'. Menu phải có tiếng Hàn. Bán các set quà tặng (coffee, bánh) bao bì đẹp để mang về.`;
          } else {
            trend = `Trung tâm kinh tế thu hút lượng lớn khách MICE (Hội thảo/Công tác) từ ${market}.`;
            advice = `Nâng cấp dịch vụ phòng họp, xe đưa đón VIP. Liên kết với các khách sạn 5 sao để cung cấp dịch vụ trọn gói (All-in-one).`;
          }
        } else if (province.includes('Đà Nẵng') || province.includes('Khánh Hòa') || province.includes('Quảng Ninh')) {
           if (market === 'Trung Quốc') {
             trend = `Khách đoàn Trung Quốc quay trở lại với số lượng lớn (Mass Tourism).`;
             advice = `Tối ưu quy trình vận hành để đón khách đoàn đông. Tích hợp thanh toán Alipay/WeChat Pay. Bán hàng lưu niệm số lượng lớn.`;
           } else if (market === 'Hàn Quốc') {
             trend = `Đà Nẵng/Nha Trang được coi là 'trạm nghỉ dưỡng' yêu thích của người Hàn.`;
             advice = `Mở rộng dịch vụ Spa, Massage, Nhà hàng BBQ chuẩn vị Hàn. Biển hiệu bắt buộc song ngữ.`;
           }
        } else if (province.includes('Lâm Đồng') || province.includes('Lào Cai')) {
             trend = `Xu hướng du lịch 'Chữa lành' (Healing) và tránh nóng thu hút khách ${market}.`;
             advice = `Phát triển Homestay cao cấp, Glamping giữa thiên nhiên. Cung cấp trải nghiệm hái nông sản, trekking nhẹ nhàng.`;
        } else {
          trend = `Thị trường ${market} đang mở rộng tìm kiếm các điểm đến mới lạ (Off-the-beaten-path).`;
          advice = `Đây là cơ hội vàng để xây dựng thương hiệu độc bản. Tập trung vào văn hóa bản địa đặc sắc để tạo sự khác biệt so với các trung tâm lớn.`;
        }
      }

      this.businessInsights.push({
        province: province,
        market: market,
        trend: trend,
        advice: advice
      });
    });
  }

  private updateKPI(total: number, intl: number, revenue: number) {
    this.kpiData = [
      { 
        label: 'TỔNG LƯỢT KHÁCH', 
        value: this.formatNumber(total), 
        change:'', 
        changeType: 'neutral', 
        icon: 'fas fa-users' 
      },
      { 
        label: 'KHÁCH QUỐC TẾ', 
        value: this.formatNumber(intl), 
        change:'', 
        changeType: 'neutral',  
        icon: 'fas fa-globe' 
      },
      { 
        label: 'DOANH THU', 
        value: this.formatCurrency(revenue),
        change:'', 
        changeType: 'neutral', 
        icon: 'fas fa-coins' 
      }
    ];
  }

  private safeArray(input: any): any[] {
    if (!input) return [];
    if (Array.isArray(input)) return input;
    if (input.data && Array.isArray(input.data)) return input.data;
    return [];
  }

  formatNumber(num: number): string {
    if (!num) return '0';
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString('vi-VN');
  }

  formatCurrency(num: number): string {
    if (!num) return '0 đ';
    const billions = num / 1_000_000_000;
    if (billions >= 1000) {
      return (billions / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'K Tỷ';
    }
    return billions.toLocaleString('vi-VN', { maximumFractionDigits: 0 }) + ' Tỷ';
  }

  getProgressWidth(current: number, max: number): number {
    return max > 0 ? Math.min((current / max) * 100, 100) : 0;
  }

  showLogin() { this.showLoginModal = true; }
  hideLogin() { this.showLoginModal = false; }
  onLoginSuccess() { this.hideLogin(); }
  logout() { this.authService.logout(); this.isAuthenticated = false; this.currentUser = null; }
  
  exportData() { 
    this.exportToPDF();
  }

  public exportToPDF(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const dashboardContent = document.getElementById('dashboard-content');
    
    if (dashboardContent) {
      this.isExporting = true;
      this.cdr.detectChanges();

      html2canvas(dashboardContent, {
        scale: 2, 
        useCORS: true,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.offsetWidth,
        onclone: (clonedDoc) => {
          const clonedChat = clonedDoc.querySelector('.chat-widget-container');
          const clonedActions = clonedDoc.querySelector('.header-actions');
          
          if (clonedChat) (clonedChat as HTMLElement).style.display = 'none';
          if (clonedActions) (clonedActions as HTMLElement).style.display = 'none';
        }
      }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        const imgProps = pdf.getImageProperties(imgData);
        const imgWidth = imgProps.width;
        const imgHeight = imgProps.height;

        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);

        const newWidth = imgWidth * ratio;
        const newHeight = imgHeight * ratio;

        const x = (pdfWidth - newWidth) / 2;
        const y = 5;

        pdf.addImage(imgData, 'PNG', x, y, newWidth, newHeight);
        pdf.save(`Bao_Cao_Dashboard_${this.year}.pdf`);

        this.ngZone.run(() => {
          this.isExporting = false;
          this.cdr.detectChanges();
        });

      }).catch(err => {
        console.error('Lỗi xuất PDF:', err);
        this.ngZone.run(() => {
          this.isExporting = false;
          this.cdr.detectChanges();
        });
      });
    }
  }
}