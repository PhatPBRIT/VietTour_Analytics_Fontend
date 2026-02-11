import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loading-container" [class]="containerClass">
      <div class="spinner" [class]="spinnerSize">
        <div class="spinner-ring"></div>
        <div class="spinner-ring"></div>
        <div class="spinner-ring"></div>
        <div class="spinner-ring"></div>
      </div>
      <p class="loading-text" *ngIf="text">{{ text }}</p>
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-8);
    }

    .loading-container.overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(4px);
      z-index: 10;
    }

    .spinner {
      position: relative;
      width: 40px;
      height: 40px;
    }

    .spinner.small {
      width: 24px;
      height: 24px;
    }

    .spinner.large {
      width: 60px;
      height: 60px;
    }

    .spinner-ring {
      position: absolute;
      width: 100%;
      height: 100%;
      border: 3px solid transparent;
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
    }

    .spinner-ring:nth-child(1) {
      animation-delay: -0.45s;
    }

    .spinner-ring:nth-child(2) {
      animation-delay: -0.3s;
    }

    .spinner-ring:nth-child(3) {
      animation-delay: -0.15s;
    }

    .loading-text {
      margin-top: var(--space-4);
      color: var(--text-muted);
      font-size: var(--text-sm);
      font-weight: 500;
    }

    @keyframes spin {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }

    /* Skeleton Loading Variant */
    .skeleton {
      background: linear-gradient(
        90deg,
        var(--gray-200) 25%,
        var(--gray-100) 50%,
        var(--gray-200) 75%
      );
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
    }

    @keyframes skeleton-loading {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() text?: string;
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() overlay = false;

  get containerClass(): string {
    return this.overlay ? 'overlay' : '';
  }

  get spinnerSize(): string {
    return this.size === 'small' ? 'small' : this.size === 'large' ? 'large' : '';
  }
}