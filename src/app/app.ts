import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule, CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('viettour-analytics');

  isChatOpen = false;
  chatInput = '';
  
  messages = [
    { 
      text: 'Xin chào! Tôi là trợ lý AI của VietTour Analytics. Tôi có thể giúp gì cho bạn?', 
      sender: 'ai' 
    }
  ];

  toggleChat() {
    this.isChatOpen = !this.isChatOpen;
  }

  sendMessage() {
    if (!this.chatInput.trim()) return;

    this.messages.push({ text: this.chatInput, sender: 'user' });
    const userMessage = this.chatInput.toLowerCase();
    this.chatInput = '';

    setTimeout(() => {
      let reply = 'Tôi chưa hiểu rõ câu hỏi. Bạn có thể hỏi về "số liệu", "dự báo" hoặc "xu hướng".';

      if (userMessage.includes('khách') || userMessage.includes('số liệu') || userMessage.includes('thống kê')) {
        reply = 'Theo dữ liệu mới nhất, tổng lượng khách đạt 15.2 triệu lượt, tăng trưởng 12% so với cùng kỳ năm trước.';
      } else if (userMessage.includes('dự báo') || userMessage.includes('xu hướng')) {
        reply = 'Mô hình AI dự báo lượng khách sẽ tiếp tục tăng trưởng mạnh vào mùa hè tới, đặc biệt tại các tỉnh ven biển như Đà Nẵng và Nha Trang.';
      } else if (userMessage.includes('chào') || userMessage.includes('hello')) {
        reply = 'Chào bạn! Chúc bạn một ngày làm việc hiệu quả với VietTour Analytics.';
      }

      this.messages.push({ text: reply, sender: 'ai' });
    }, 800);
  }
}