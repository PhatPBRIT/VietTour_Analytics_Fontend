import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-message',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="error-container" [ngClass]="type">
      <div class="error-icon">
        <i class="fas fa-exclamation-triangle" *ngIf="type === 'warning'"></i>
        <i class="fas fa-times-circle" *ngIf="type === 'error'"></i>
        <i class="fas fa-info-circle" *ngIf="type === 'info'"></i>
      </div>
      <div class="error-content">
        <h4 *ngIf="title" class="error-title">{{ title }}</h4>
        <p class="error-message">{{ message }}</p>
        <div class="error-actions" *ngIf="showRetry || showClose">
          <button 
            *ngIf="showRetry" 
            class="btn btn-primary btn-sm"
            (click)="onRetry()">
            Thử lại
          </button>
          <button 
            *ngIf="showClose" 
            class="btn btn-secondary btn-sm"
            (click)="onClose()">
            Đóng
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .error-container {
      display: flex;
      align-items: flex-start;
      padding: 15px;
      border-radius: 8px;
      margin: 10px 0;
      border-left: 4px solid;
    }

    .error-container.error {
      background-color: #f8d7da;
      border-left-color: #dc3545;
      color: #721c24;
    }

    .error-container.warning {
      background-color: #fff3cd;
      border-left-color: #ffc107;
      color: #856404;
    }

    .error-container.info {
      background-color: #d1ecf1;
      border-left-color: #17a2b8;
      color: #0c5460;
    }

    .error-icon {
      margin-right: 12px;
      font-size: 20px;
      margin-top: 2px;
    }

    .error-content {
      flex: 1;
    }

    .error-title {
      margin: 0 0 8px 0;
      font-size: 16px;
      font-weight: 600;
    }

    .error-message {
      margin: 0 0 12px 0;
      font-size: 14px;
      line-height: 1.4;
    }

    .error-actions {
      display: flex;
      gap: 8px;
    }

    .btn {
      padding: 6px 12px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
      transition: all 0.2s;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-primary:hover {
      background-color: #0056b3;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background-color: #545b62;
    }
  `]
})
export class ErrorMessageComponent {
  @Input() message: string = '';
  @Input() title: string = '';
  @Input() type: 'error' | 'warning' | 'info' = 'error';
  @Input() showRetry: boolean = false;
  @Input() showClose: boolean = false;

  @Output() retry = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  onRetry(): void {
    this.retry.emit();
  }

  onClose(): void {
    this.close.emit();
  }
}