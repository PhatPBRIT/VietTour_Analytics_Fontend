import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ChatService } from '../../../core/services/chat.service';

interface ChatMessage {
  role: string;
  content: string;
  createdAt: Date;
  isError?: boolean;
}

@Component({
  selector: 'app-chat-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrls: ['./chat-widget.component.css'],
  template: `
    <div class="chat-widget" [class.expanded]="isExpanded">
      <button 
        class="chat-toggle" 
        (click)="toggleChat()"
        [class.has-unread]="hasUnreadMessages">
        <i class="fas fa-comments"></i>
      </button>

      <div class="chat-window" *ngIf="isExpanded">
        <div class="chat-header">
          <div class="chat-title">
            <i class="fas fa-robot"></i>
            <span>VietTour AI</span>
          </div>
          <div class="chat-actions">
            <button (click)="startNewChat()" title="Chat mới">
              <i class="fas fa-redo"></i>
            </button>
            <button (click)="toggleChat()" title="Thu nhỏ">
              <i class="fas fa-minus"></i>
            </button>
          </div>
        </div>

        <div class="chat-messages" #messagesContainer>
          <div class="welcome-message" *ngIf="messages.length === 0">
            <div class="ai-avatar">
              <i class="fas fa-robot"></i>
            </div>
            <p>Xin chào! Tôi có thể giúp bạn tra cứu dữ liệu du lịch.</p>
            <ul>
               <li>Thống kê doanh thu</li>
               <li>Lượng khách theo năm</li>
               <li>Top điểm đến hot</li>
            </ul>
          </div>

          <div 
            *ngFor="let msg of messages" 
            class="message"
            [class.user-message]="isUser(msg)"
            [class.ai-message]="!isUser(msg)">
            <div class="message-avatar">
              <i [class]="isUser(msg) ? 'fas fa-user' : 'fas fa-robot'"></i>
            </div>
            <div class="message-content">
              <div class="message-text" [class.error-text]="msg.isError">
                {{ msg.content }}
              </div>
              <div class="message-time">{{ formatTime(msg.createdAt) }}</div>
            </div>
          </div>

          <div class="message ai-message" *ngIf="isLoading">
            <div class="message-avatar">
              <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
              <div class="message-text">
                <div class="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="chat-input">
          <div class="input-container">
            <input 
              [(ngModel)]="currentMessage" 
              (keyup.enter)="sendMessage()" 
              placeholder="Nhập câu hỏi..." 
              class="message-input"
              [disabled]="isLoading">
            <button 
              class="send-button" 
              (click)="sendMessage()"
              [disabled]="!currentMessage.trim() || isLoading">
              <i class="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ChatWidgetComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  private readonly destroy$ = new Subject<void>();
  
  isExpanded = false;
  currentMessage = '';
  messages: ChatMessage[] = [];
  isLoading = false;
  hasUnreadMessages = false;

  constructor(private chatService: ChatService) {}

  ngOnInit(): void {
    this.chatService.messages$
      .pipe(takeUntil(this.destroy$))
      .subscribe((msgs: any[]) => {
        this.messages = msgs.map(m => ({
          role: m.role || m.sender || 'AI',
          content: m.content,
          createdAt: new Date(m.createdAt || m.timestamp || new Date()),
          isError: !!m.isError
        }));
        
        if (this.isExpanded) {
          this.scrollToBottom();
        } else if (msgs.length > 0) {
           this.hasUnreadMessages = true;
        }
      });

    this.chatService.isLoading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.isLoading = loading;
        if (loading) this.scrollToBottom();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleChat(): void {
    this.isExpanded = !this.isExpanded;
    if (this.isExpanded) {
      this.hasUnreadMessages = false;
      this.scrollToBottom();
    }
  }

  sendMessage(): void {
    if (!this.currentMessage.trim() || this.isLoading) return;

    this.chatService.sendMessage(this.currentMessage.trim());
    this.currentMessage = '';
    this.scrollToBottom();
  }

  startNewChat(): void {
    this.chatService.clearState();
  }

  isUser(message: ChatMessage): boolean {
    return message.role?.toLowerCase() === 'user';
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private scrollToBottom(): void {
    try {
      setTimeout(() => {
        if (this.messagesContainer) {
          this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
        }
      }, 100);
    } catch (err) { }
  }
}