import { Component, Input, OnInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';

interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'TECHNICAL';
  message: string;
}

@Component({
  selector: 'app-system-logs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="system-logs">
      <div class="logs-header">
        <i class="fas fa-terminal"></i>
        <span>[SYSTEM OPERATION LOGS]</span>
        <div class="logs-controls">
          <button class="log-btn" (click)="clearLogs()" title="Clear logs">
            <i class="fas fa-trash"></i>
          </button>
          <button class="log-btn" (click)="toggleAutoScroll()" title="Toggle auto-scroll">
            <i class="fas" [class.fa-pause]="autoScroll" [class.fa-play]="!autoScroll"></i>
          </button>
        </div>
      </div>
      
      <div class="logs-content" #logsContainer>
        <div 
          class="log-entry" 
          *ngFor="let log of logs; trackBy: trackByIndex"
          [class]="'log-' + log.level.toLowerCase()"
        >
          <span class="log-time">[{{ log.timestamp }}]</span>
          <span class="log-level">{{ log.level }}:</span>
          <span class="log-message">{{ log.message }}</span>
        </div>
        
        <div class="log-cursor" *ngIf="showCursor">
          <span class="cursor-text">> Ready for user query...</span>
          <span class="cursor-blink">_</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .system-logs {
      background: #0f172a;
      color: #38bdf8;
      font-family: 'JetBrains Mono', 'Courier New', monospace;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid #1e293b;
    }

    .logs-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 15px 20px;
      background: #1e293b;
      color: white;
      font-weight: 800;
      border-bottom: 1px solid #334155;
      font-size: 12px;
    }

    .logs-header i {
      margin-right: 8px;
    }

    .logs-controls {
      display: flex;
      gap: 8px;
    }

    .log-btn {
      background: transparent;
      border: 1px solid #475569;
      color: #94a3b8;
      padding: 4px 8px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 10px;
      transition: var(--transition);
    }

    .log-btn:hover {
      background: #475569;
      color: white;
    }

    .logs-content {
      padding: 20px;
      font-size: 12px;
      line-height: 1.6;
      max-height: 300px;
      overflow-y: auto;
    }

    .log-entry {
      margin-bottom: 4px;
      display: flex;
      gap: 8px;
    }

    .log-time {
      color: #64748b;
    }

    .log-level {
      font-weight: 700;
      min-width: 80px;
    }

    .log-message {
      flex: 1;
    }

    /* Log Level Colors */
    .log-info .log-level {
      color: #94a3b8;
    }

    .log-success .log-level {
      color: #10b981;
    }

    .log-warning .log-level {
      color: #f59e0b;
    }

    .log-error .log-level {
      color: #ef4444;
    }

    .log-technical .log-level {
      color: #38bdf8;
    }

    .log-cursor {
      margin-top: 15px;
      color: #64748b;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .cursor-blink {
      animation: blink 1s infinite;
    }

    @keyframes blink {
      0%, 50% { opacity: 1; }
      51%, 100% { opacity: 0; }
    }

    /* Custom Scrollbar */
    .logs-content::-webkit-scrollbar {
      width: 4px;
    }

    .logs-content::-webkit-scrollbar-track {
      background: #1e293b;
    }

    .logs-content::-webkit-scrollbar-thumb {
      background: #475569;
      border-radius: 2px;
    }
  `]
})
export class SystemLogsComponent implements OnInit, OnDestroy {
  @Input() maxLogs = 50;
  @Input() showCursor = true;
  @Input() autoScroll = true;

  logs: LogEntry[] = [];
  private logInterval?: number;
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    this.initializeLogs();
    if (this.isBrowser) {
      this.startLogSimulation();
    }
  }

  ngOnDestroy() {
    if (this.logInterval && this.isBrowser) {
      clearInterval(this.logInterval);
    }
  }

  private initializeLogs() {
    const initialLogs: LogEntry[] = [
      {
        timestamp: this.getCurrentTime(),
        level: 'INFO',
        message: 'Khởi tạo luồng dữ liệu từ TourismRecords Table.'
      },
      {
        timestamp: this.getCurrentTime(3),
        level: 'SUCCESS',
        message: 'Nạp dữ liệu từ Redis Cache cho \'top_provinces_alltime\'.'
      },
      {
        timestamp: this.getCurrentTime(65),
        level: 'TECHNICAL',
        message: 'Chạy mô hình LinearRegression tính toán hệ số tăng trưởng.'
      }
    ];

    this.logs = initialLogs;
  }

  private startLogSimulation() {
    const messages = [
      { level: 'INFO' as const, message: 'Đồng bộ dữ liệu từ API Gateway.' },
      { level: 'SUCCESS' as const, message: 'Cập nhật cache thành công.' },
      { level: 'TECHNICAL' as const, message: 'Thực thi query optimization.' },
      { level: 'INFO' as const, message: 'Backup dữ liệu tự động.' },
      { level: 'SUCCESS' as const, message: 'Kết nối database ổn định.' }
    ];

    this.logInterval = this.isBrowser ? window.setInterval(() => {
      if (this.logs.length >= this.maxLogs) {
        this.logs.shift(); // Remove oldest log
      }

      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      this.addLog(randomMessage.level, randomMessage.message);
    }, 5000) : undefined;
  }

  addLog(level: LogEntry['level'], message: string) {
    const newLog: LogEntry = {
      timestamp: this.getCurrentTime(),
      level,
      message
    };

    this.logs.push(newLog);

    if (this.autoScroll) {
      setTimeout(() => this.scrollToBottom(), 100);
    }
  }

  clearLogs() {
    this.logs = [];
    this.addLog('INFO', 'Logs cleared by user.');
  }

  toggleAutoScroll() {
    this.autoScroll = !this.autoScroll;
  }

  trackByIndex(index: number): number {
    return index;
  }

  private getCurrentTime(offsetSeconds = 0): string {
    const now = new Date();
    now.setSeconds(now.getSeconds() + offsetSeconds);
    return now.toTimeString().slice(0, 8);
  }

  private scrollToBottom() {
    // This would need ViewChild in a real implementation
    // For now, it's a placeholder
  }
}