import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  AuditLog,
  AuditLogService
} from '../../../../services/auditlog.service';

@Component({
  selector: 'app-auditlog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './auditlog.html',
  styleUrls: ['./auditlog.css']
})
export class AuditlogComponent implements OnInit {

  logs: AuditLog[] = [];

  tenDangNhap = '';

  fromDate = '';

  toDate = '';

  loading = false;

  constructor(
    private auditService: AuditLogService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  // ==========================
  // Lấy toàn bộ
  // ==========================

  loadData(): void {

    this.loading = true;

    this.auditService.getAll().subscribe({

      next: (res) => {  

        this.logs = res;

        this.loading = false;

        this.cdr.detectChanges();

      },

      error: (err) => {

        console.error(err);

        this.loading = false;

        alert('Không tải được dữ liệu.');

      }

    });

  }

  // ==========================
  // Lọc
  // ==========================

  filter(): void {

    this.loading = true;

    this.auditService.filter(
      this.tenDangNhap,
      this.fromDate,
      this.toDate
    ).subscribe({

      next: (res) => {

        this.logs = res;

        this.loading = false;

        this.cdr.detectChanges();

      },

      error: (err) => {

        console.error(err);

        this.loading = false;

        alert('Lọc dữ liệu thất bại.');

      }

    });

  }

  // ==========================
  // Làm mới
  // ==========================

  refresh(): void {

    this.tenDangNhap = '';

    this.fromDate = '';

    this.toDate = '';

    this.loadData();

  }

  // ==========================
  // Badge màu
  // ==========================

  getActionClass(action: string): string {

    switch (action?.toLowerCase()) {

      case 'đăng nhập':
        return 'login';

      case 'đăng xuất':
        return 'logout';

      case 'thêm':
      case 'tạo':
      case 'tạo tài khoản':
      case 'thêm khách hàng mới':
      case 'thêm nhân viên mới':
        return 'create';

      case 'cập nhật':
      case 'sửa':
        return 'update';

      case 'xóa':
      case 'xóa khách hàng':
      case 'xóa nhân viên':
        return 'delete';

      default:
        return 'default';

    }

  }

}