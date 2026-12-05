import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { CustomerService, KhachHangDTO, KhachHangFullDetailDTO } from '../../../services/customer.service';
import { CustomerFormComponent } from './customer-form/customer-form';
import { NotificationComponent } from '../../../shared/components/notification.component';

@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomerFormComponent, NotificationComponent],
  templateUrl: './customer.html',
  styleUrls: ['./customer.css']
})
export class CustomerComponent implements OnInit {

  @ViewChild(NotificationComponent)
  notify?: NotificationComponent;

  customers: KhachHangDTO[] = [];
  keyword: string = '';
  selectedHang: string = '';

  isOpenModal = false;
  selectedCustomer: any = null;
  deleteId: string | null = null;

  showDetail = false;
  customerDetail?: KhachHangFullDetailDTO;
  customerDetails: { [key: string]: KhachHangFullDetailDTO } = {};

  expandedRowId: string | null = null;

  constructor(
    private customerService: CustomerService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Load dữ liệu lần đầu
    this.loadCustomers();

    // Tự động load lại dữ liệu khi chuyển trang (Fix lỗi qua trang không tự hiện dữ liệu)
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadCustomers();
      this.cdr.detectChanges(); // Ép cập nhật giao diện ngay lập tức
    });
  }

  // ===== LOAD =====
  loadCustomers() {
    this.customerService.getAll().subscribe({
      next: (res) => {
        this.customers = res;
        this.cdr.detectChanges(); // Ép giao diện cập nhật ngay lập tức
      },
      error: () => this.notify?.show('Lỗi load danh sách ❌', 'error')
    });
  }

  // ===== SEARCH =====
  search() {
    const key = this.keyword.trim();

    if (!key) {
      this.loadCustomers();
      return;
    }

    this.customerService.search(key).subscribe({
      next: (res) => {
        this.customers = res.map(x => ({
          maKhachHang: x.maKhachHang,
          tenKhachHang: x.tenKhachHang,
          soDienThoai: x.soDienThoai,
          gioiTinh: x.gioiTinh,
          ngaySinh: x.ngaySinh,
          diaChi: x.diaChi,
          hangThanhVien: x.hangThanhVien
        }));
        this.cdr.detectChanges();
      }
    });
  }

  // ===== FILTER =====
  onFilter() {
    this.keyword = '';

    if (!this.selectedHang) {
      this.loadCustomers();
      return;
    }

    this.customerService.filterByHang(this.selectedHang).subscribe({
      next: (res) => {
        this.customers = res;
        this.cdr.detectChanges();
      },
      error: () => this.notify?.show('Lỗi lọc dữ liệu ❌', 'error')
    });
  }

  // ===== ADD =====
  openAdd() {
    this.selectedCustomer = {};
    this.isOpenModal = true;
  }

  // ===== EDIT =====
  edit(item: any) {
    this.selectedCustomer = { ...item };
    this.isOpenModal = true;
  }

  // ===== VIEW DETAIL =====
  viewDetail(id: string) {
    if (this.expandedRowId === id) {
      this.expandedRowId = null;
      return;
    }
  
    // nếu đã load rồi thì không gọi API nữa
    if (this.customerDetails[id]) {
      this.expandedRowId = id;
      return;
    }
  
    this.customerService.getDetail(id).subscribe({
      next: (res) => {
        this.customerDetails[id] = res;
        this.expandedRowId = id;
        this.cdr.detectChanges();
      },
      error: () => this.notify?.show('Lỗi lấy chi tiết ❌', 'error')
    });
  }

  // ===== DELETE =====
  delete(id: string) {
    this.deleteId = id;
    this.notify?.confirm('Bạn có chắc muốn xóa khách hàng này? ⚠️');
  }

  handleConfirm(result: boolean) {
    if (!result || !this.deleteId) return;

    this.customerService.delete(this.deleteId).subscribe({
      next: (res) => {
        this.notify?.show(res, 'delete'); // ✅ 'delete' sẽ hiển thị meobuonrungrung.jpg
        this.loadCustomers();
      },
      error: (err) => this.notify?.show(err.error || 'Xóa thất bại ❌', 'error')
    });

    this.deleteId = null;
  }

  // ===== SUCCESS =====
  handleSuccess(msg: string) {
    this.notify?.show(msg, 'success');
    this.closeModal();
    this.loadCustomers();
  }

  handleError(msg: string) {
    this.notify?.show(msg, 'error');
  }

  // ===== CLOSE =====
  closeModal() {
    this.isOpenModal = false;
    this.showDetail = false;
    this.selectedCustomer = null;
  }

  // ===== HELPERS CHO HẠNG THÀNH VIÊN =====

  // Hàm lấy class màu sắc cho Badge
  getBadgeClass(hang: string | undefined): string {
    if (!hang) return '';
    const h = hang.trim().toLowerCase();

    switch (h) {
      case 'thuong': return 'Thuong';
      case 'bac': return 'Bac';
      case 'vang': return 'Vang';
      case 'kimcuong': return 'Kimcuong';
      default: return '';
    }
  }
  // Hàm chuyển đổi mã hạng sang tên tiếng Việt hiển thị
  getHangLabel(hang: string | undefined): string {
    if (!hang) return 'Chưa có';
  
    switch (hang.toLowerCase()) {
      case 'thuong': return 'Thường';
      case 'bac': return 'Bạc';
      case 'vang': return 'Vàng';
      case 'kimcuong': return 'Kim cương';
      default: return hang;
    }
  }
}