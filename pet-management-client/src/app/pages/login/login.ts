import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DangnhapService } from '../../services/dangnhap';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common'; // Thêm CommonModule nếu cần thiết
import { LoginRegisterComponent } from './login_register/login_register.component';
import { RouterModule } from '@angular/router'; // 👉 THÊM DÒNG NÀY
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {

  username = '';
  password = '';
  showPassword = false; // Biến dùng để ẩn/hiện mật khẩu

  constructor(
    private service: DangnhapService,
    private authService: AuthService,
    private router: Router
  ) {}

  // Hàm xử lý nút con mắt
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  goHome() {
    this.router.navigate(['/']);
  }

  // Hàm Đăng nhập giữ nguyên logic cũ
  login() {
    const data = {
      tenDangNhap: this.username,
      matKhau: this.password
    };

    this.service.login(data).subscribe({
      next: (res: any) => {
        this.authService.saveToken(res.token);
        const role = this.authService.getRole();
        console.log('ROLE:', role);

        // 👇 ADMIN
        if (role === 'Q001') {
          this.router.navigate(['/admin']);
        }
        // 👇 EMPLOYEE
        else if (role === 'Q002') {
          this.router.navigate(['/admin']); 
        }
        // 👇 CUSTOMER (KHÁCH HÀNG)
        else if (role === 'Q003') {
          this.router.navigate(['/']); 
        }
        // 👇 UNKNOWN
        else {
          alert('Không xác định được quyền!');
          this.router.navigate(['/login']);
        }
      }
    });
  }
}