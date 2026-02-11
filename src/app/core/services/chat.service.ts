import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class ChatService extends ApiService {
  // Quản lý trạng thái tin nhắn
  private messagesSubject = new BehaviorSubject<any[]>([]);
  public messages$ = this.messagesSubject.asObservable();

  // Quản lý trạng thái loading
  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();

  private currentSessionId = 0;

  constructor(http: HttpClient, storage: StorageService) {
    super(http, storage);
  }

  // Gửi tin nhắn mới
  sendMessage(message: string, userId: number = 1): void {
    // 1. Hiển thị ngay tin nhắn của User lên màn hình
    this.addMessageToState({ 
      role: 'User', 
      content: message, 
      createdAt: new Date() 
    });
    
    this.isLoadingSubject.next(true);

    const payload = {
      userId,
      message,
      sessionId: this.currentSessionId
    };

    // 2. Gọi API
    this.post<any>('/chat/send', payload)
      .pipe(finalize(() => this.isLoadingSubject.next(false)))
      .subscribe({
        next: (res) => {
          const rawData = this.extractData(res);
          const data = rawData || res; 

          if (data) {
            // Cập nhật SessionId nếu là phiên mới
            this.currentSessionId = data.sessionId || this.currentSessionId;
            
            // Lấy câu trả lời từ AI
            const reply = data.botAnswer || data.BotAnswer || data.content;
            
            if (reply) {
              // Thêm tin nhắn AI vào trạng thái (Nó chứa HTML từ Backend)
              this.addMessageToState({ 
                role: 'AI', 
                content: reply, 
                createdAt: new Date() 
              });
            }
          }
        },
        error: () => {
          this.addMessageToState({ 
            role: 'System', 
            content: '<b>Lỗi:</b> Không thể kết nối đến máy chủ.', 
            isError: true 
          });
        }
      });
  }

  // Tải lịch sử chat
  loadHistory(sessionId: number): void {
    this.currentSessionId = sessionId;
    this.isLoadingSubject.next(true);
    this.messagesSubject.next([]); // Xóa màn hình cũ trước khi load

    this.get<any[]>(`/chat/history/${sessionId}`)
      .pipe(finalize(() => this.isLoadingSubject.next(false)))
      .subscribe({
        next: (res) => {
          const rawHistory = this.extractData(res);
          
          if (Array.isArray(rawHistory)) {
            // [QUAN TRỌNG] Map lại dữ liệu để chuẩn hóa tên biến (Role -> role)
            const mappedHistory = rawHistory.map(msg => ({
              ...msg,
              role: msg.Role || msg.role, // Ưu tiên lấy Role từ Backend mapping sang role thường
              content: msg.Content || msg.content
            }));
            
            this.messagesSubject.next(mappedHistory);
          }
        },
        error: () => this.messagesSubject.next([])
      });
  }

  // Lấy danh sách các phiên chat cũ
  getUserSessions(userId: number): Observable<any[]> {
    return this.get<any[]>(`/chat/sessions/${userId}`).pipe(
      map(res => {
        const data = this.extractData(res);
        return Array.isArray(data) ? data : [];
      })
    );
  }

  // Xóa trạng thái khi logout hoặc chuyển trang
  clearState() {
    this.messagesSubject.next([]);
    this.currentSessionId = 0;
  }

  // Hàm phụ trợ: Thêm tin nhắn vào dòng chảy dữ liệu
  private addMessageToState(msg: any) {
    const current = this.messagesSubject.value;
    this.messagesSubject.next([...current, msg]);
  }
}