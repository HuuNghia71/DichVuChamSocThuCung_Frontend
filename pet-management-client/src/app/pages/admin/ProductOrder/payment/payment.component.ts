import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NotificationComponent } from '../../../../shared/components/notification.component';
import { PaymentOrderComponent } from './payment-order/payment-order.component';
// Import ThanhToan Service (đảm bảo đường dẫn import chính xác với project của bạn)
import { ThanhToanService, ReadThanhToanDTO } from '../../../../services/ProductOrder_Service/thanhtoan.service';
import { PaymentUpdateComponent } from './payment-update/payment-update.component';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule, NotificationComponent, PaymentOrderComponent, PaymentUpdateComponent],
  templateUrl: './payment.html',
  styleUrls: ['./payment.css']
})
export class PaymentComponent implements OnInit {

  @ViewChild(NotificationComponent)
  notify!: NotificationComponent;

  payments: ReadThanhToanDTO[] = [];
  keyword: string = '';

  // Biến phục vụ Filter API
  tuNgay: string = '';
  denNgay: string = '';
  loaiGiaoDich: number = -1;
  phuongThuc: number = -1;
  laXuatLe: boolean | null = null; // null là tất cả

  showPaymentOrder: boolean = false;

  selectedPaymentIdForEdit: number | null = null;

  constructor(
    private service: ThanhToanService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();

    // Reload tự động khi quay lại trang
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.load();
      });
  }

  

  handlePaymentSuccess() {
    this.showPaymentOrder = false;
    this.notify.show('Tạo phiếu thanh toán thành công!', 'success');
    this.load(); // Load lại danh sách thanh toán mới nhất
  }

  /* ==========================================
      GỌI API LỌC & LẤY DANH SÁCH (BACKEND)
  ========================================== */
  load() {
    this.service.filterThanhToan(
      this.loaiGiaoDich !== -1 ? this.loaiGiaoDich : undefined,
      undefined, // Lọc mã combo thì không dùng ở ngoài grid tổng này, để undefined
      this.phuongThuc !== -1 ? this.phuongThuc : undefined,
      this.tuNgay || undefined,
      this.denNgay || undefined,
      this.laXuatLe !== null ? this.laXuatLe : undefined
    ).subscribe({
      next: (res) => {
        this.payments = [...res];
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.notify?.show(err.error?.message || 'Lỗi tải danh sách thanh toán ❌', 'error');
      }
    });
  }

  /* ==========================================
      TÌM KIẾM NHANH TẠI TRÌNH DUYỆT (FRONTEND)
  ========================================== */
  get filteredPayments(): ReadThanhToanDTO[] {
    if (!this.keyword.trim()) {
      return this.payments;
    }

    const key = this.keyword.toLowerCase().trim();
    // Loại bỏ dấu phẩy, dấu chấm, khoảng trắng để tìm theo số tiền thuần túy
    const numberKey = key.replace(/[,.đ\s]/g, '');

    return this.payments.filter(x =>
      // 1. Tìm theo Mã Thanh Toán
      x.maThanhToan.toString().includes(key) ||
      // 2. Tìm theo Tên tài khoản thực hiện
      (x.tenTaiKhoan && x.tenTaiKhoan.toLowerCase().includes(key)) ||
      // 3. Tìm theo Số tiền thực tế thanh toán
      (x.thanhTien != null && numberKey !== '' && x.thanhTien.toString().includes(numberKey))
    );
  }

  /* ==========================================
      RESET TOÀN BỘ BỘ LỌC
  ========================================== */
  resetFilter() {
    this.tuNgay = '';
    this.denNgay = '';
    this.loaiGiaoDich = -1;
    this.phuongThuc = -1;
    this.laXuatLe = null;
    this.keyword = '';
    this.load();
  }

  /* ==========================================
      XỬ LÝ NÚT BẤM (GỌI ĐẾN FORM/POPUP)
  ========================================== */

  // 👉 4. SỬA HÀM NÀY ĐỂ BẬT POPUP
  openAddPayment() {
    this.showPaymentOrder = true;
  }

  // 👉 5. THÊM 2 HÀM NÀY ĐỂ BẮT SỰ KIỆN TỪ POPUP ĐÓNG LẠI
  closePaymentOrder() {
    this.showPaymentOrder = false;
  }

  editPayment(id: number) {
    this.selectedPaymentIdForEdit = id; // Bật popup và truyền ID vào
  }

  handleUpdateSuccess() {
    this.selectedPaymentIdForEdit = null;
    this.notify.show('Cập nhật phiếu thanh toán thành công!', 'success');
    this.load(); // Tải lại bảng
  }

  printReceipt(payment: ReadThanhToanDTO) {
    // Logic in PDF
    this.notify.show(`Đang in biên lai #${payment.maThanhToan}...`, 'success');
  }

  deletePayment(id: number) {
    if (confirm(`Bạn có chắc chắn muốn xóa giao dịch thanh toán #${id}? Hành động này sẽ làm sai lệch doanh thu!`)) {
      this.service.deleteThanhToan(id).subscribe({
        next: () => {
          this.notify.show('Xóa giao dịch thành công.', 'success');
          this.load();
        },
        error: (err) => {
          this.notify.show(err.error?.message || 'Xóa giao dịch thất bại ❌', 'error');
        }
      });
    }
  }
}