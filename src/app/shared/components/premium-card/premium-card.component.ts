import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-premium-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="premium-card" [class]="additionalClasses">
      <div class="card-header" *ngIf="title || subtitle">
        <div class="card-title-section">
          <h3 *ngIf="title" class="card-title">{{ title }}</h3>
          <p *ngIf="subtitle" class="card-subtitle">{{ subtitle }}</p>
        </div>
        <div class="card-actions" *ngIf="showActions">
          <ng-content select="[slot=actions]"></ng-content>
        </div>
      </div>
      
      <div class="card-content">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .premium-card {
      background: var(--white);
      padding: 25px;
      border-radius: 20px;
      box-shadow: var(--shadow);
      margin-bottom: 25px;
      border: 1px solid var(--border);
      transition: var(--transition);
    }

    .premium-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
      padding-bottom: 15px;
      border-bottom: 1px solid var(--border);
    }

    .card-title {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: var(--text);
    }

    .card-subtitle {
      margin: 5px 0 0 0;
      font-size: 13px;
      color: var(--muted);
    }

    .card-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .card-content {
      line-height: 1.6;
    }

    /* Variants */
    .premium-card.compact {
      padding: 20px;
      margin-bottom: 20px;
    }

    .premium-card.large {
      padding: 35px;
    }

    .premium-card.borderless {
      border: none;
      box-shadow: none;
      background: transparent;
    }
  `]
})
export class PremiumCardComponent {
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() showActions = false;
  @Input() additionalClasses = '';
}