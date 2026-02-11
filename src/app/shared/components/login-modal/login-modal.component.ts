import { Component, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-modal.component.html',
  styleUrls: ['./login-modal.component.css']
})
export class LoginModalComponent {
  @Output() loginSuccess = new EventEmitter<void>();
  @Output() closeLogin = new EventEmitter<void>();

  mode: 'login' | 'register' = 'login';
  isLoading = false;
  showPassword = false;
  errorMessage = '';
  successMessage = '';

  credentials = { username: '', password: '' };
  regCredentials = { fullName: '', email: '', username: '', password: '' };

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  closeModal() { this.closeLogin.emit(); }

  switchMode(m: 'login' | 'register') {
    this.mode = m;
    this.errorMessage = '';
    this.successMessage = '';
  }

  togglePassword() { this.showPassword = !this.showPassword; }

  onSubmit() {
    if (this.isLoading) return;
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials)
      .pipe(finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (success) => {
          if (success) {
            this.loginSuccess.emit();
            this.closeModal();
          } else {
            this.errorMessage = 'Sai tài khoản hoặc mật khẩu!';
          }
        },
        error: () => {
          this.errorMessage = 'Lỗi kết nối Server.';
        }
      });
  }

  onRegister() {
    if (this.isLoading) return;
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.register(this.regCredentials)
      .pipe(finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: () => {
          this.successMessage = 'Đăng ký thành công! Đang chuyển sang đăng nhập...';
          setTimeout(() => {
            this.mode = 'login';
            this.credentials.username = this.regCredentials.username;
            this.credentials.password = '';
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 1500);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Đăng ký thất bại.';
        }
      });
  }
}