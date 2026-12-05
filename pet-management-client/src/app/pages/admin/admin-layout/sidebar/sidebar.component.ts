import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent {

  constructor(private router: Router) {}

  // 🔥 chuyển trang + reload để load lại data
  goNhanVien() {
    this.router.navigateByUrl('/admin/nhan-vien');
  }

  // Chuyển trang khách hàng
  goKhachHang() {
    this.router.navigateByUrl('/admin/khach-hang');
  }

  // Chuyển trang Combo
  goCombo() {
    this.router.navigateByUrl('/admin/combo');
  }

  // (tuỳ chọn) nếu muốn áp dụng cho dashboard luôn
  goDashboard() {
    this.router.navigateByUrl('/admin/dashboard');
  }
}