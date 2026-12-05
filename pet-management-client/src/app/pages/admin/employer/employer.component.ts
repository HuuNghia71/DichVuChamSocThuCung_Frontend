import { Component, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

import { EmployerFormComponent } from './employer-form/employer-form-create.component';
import { NhanvienService } from '../../../services/nhanvien.service';
import { NotificationComponent } from '../../../shared/components/notification.component';

@Component({
  selector: 'app-employer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    EmployerFormComponent,
    NotificationComponent
  ],
  templateUrl: './employer.html',
  styleUrls: ['./employer.css']
})
export class EmployerComponent implements OnInit, AfterViewInit {

  // ✅ Notification
  @ViewChild(NotificationComponent)
  notify!: NotificationComponent;

  // ===== DATA =====
  nhanViens: any[] = [];
  keyword: string = '';

  // ===== FORM =====
  selectedNhanVien: any = {};
  isOpenModal: boolean = false;

  // ===== DELETE TEMP =====
  deleteId: string | null = null;

  constructor(
    private nhanVienService: NhanvienService,
    private router: Router,
    private cdr: ChangeDetectorRef // 👈 Thêm cái này
  ) {}

  ngOnInit(): void {
    // Tự động load lần đầu
    this.loadNhanVien();

    // Lắng nghe sự kiện chuyển trang để load lại dữ liệu (Fix lỗi qua trang không tự hiện dữ liệu)
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadNhanVien();
      this.cdr.detectChanges(); // Ép cập nhật khi chuyển trang
    });
  }

  ngAfterViewInit(): void {}

  // ===== LOAD =====
  loadNhanVien() {
    this.nhanVienService.getAll()
      .subscribe({
        next: (res: any[]) => {
          this.nhanViens = res;
          console.log('Dữ liệu đã nhận:', res);
          this.cdr.detectChanges(); // Ép giao diện cập nhật ngay lập tức
        },
        error: (err: any) => {
          console.error('Lỗi API:', err);
          this.notify?.show('Lỗi load nhân viên ❌', 'error');
        }
      });
  }

  // ===== SEARCH =====
  search() {
    const key = this.keyword.trim();

    if (!key) {
      this.loadNhanVien();
      return;
    }

    this.nhanVienService.search(key)
      .subscribe({
        next: (res: any[]) => {
          this.nhanViens = res;
          this.notify?.show('Tìm kiếm thành công 🔍', 'success');
          this.cdr.detectChanges(); // Cập nhật bảng sau khi tìm kiếm
        },
        error: (err: any) => this.notify?.show('Lỗi tìm kiếm ❌', 'error')
      });
  }

  // ===== ADD =====
  openAdd() {
    this.selectedNhanVien = {};
    this.isOpenModal = true;
  }

  // ===== EDIT =====
  edit(nv: any) {
    this.selectedNhanVien = { ...nv };
    this.isOpenModal = true;
  }

  // ===== DELETE (CONFIRM) =====
  delete(id: string) {
    this.deleteId = id;
    this.notify.confirm('Bạn có chắc muốn xóa nhân viên này? ⚠️');
  }

  // 👉 xử lý confirm
  handleConfirm(result: boolean) {
    if (!result || !this.deleteId) return;

    this.nhanVienService.delete(this.deleteId)
      .subscribe({
        next: (res: any) => {
          this.notify.show(res.message || 'Xóa thành công', 'delete');
          this.deleteId = null;
          this.loadNhanVien();
        },
        error: (err: any) => {
          this.notify.show(err.error?.message || 'Xóa thất bại ❌', 'error');
        }
      });

  }

  // 👉 từ form
  handleSuccess(message: string) {
    this.notify.show(message, 'success');
    this.loadNhanVien();
  }

  handleError(message: string) {
    this.notify.show(message, 'error');
  }

  // ===== CLOSE =====
  closeModal() {
    this.isOpenModal = false;
  }
}