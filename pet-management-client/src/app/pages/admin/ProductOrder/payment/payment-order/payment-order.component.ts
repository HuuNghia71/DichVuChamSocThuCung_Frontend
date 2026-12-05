import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Import các Services và DTO
import { DonhangService, ReadDonHangDTO } from '../../../../../services/ProductOrder_Service/donhang.service';
import { CustomerService, KhachHangDetailDTO } from '../../../../../services/customer.service';
import { ThanhToanService, ComboDTO } from '../../../../../services/ProductOrder_Service/thanhtoan.service';

@Component({
  selector: 'app-payment-order',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-order.html',
  styleUrls: ['./payment-order.css']
})
export class PaymentOrderComponent implements OnInit {
  @Output() onClose = new EventEmitter<void>();
  @Output() onSuccess = new EventEmitter<void>();

  // Điều hướng bước
  step: number = 1; // 1: Chọn đơn hàng, 2: Chi tiết & Thanh toán

  // Biến cho Bước 1 (Danh sách đơn hàng)
  orders: ReadDonHangDTO[] = [];
  filteredOrders: ReadDonHangDTO[] = [];
  keywordOrder: string = '';
  isLoadingOrders: boolean = false;

  // Biến cho Bước 2 (Chi tiết đơn & Khách hàng)
  selectedOrder: ReadDonHangDTO | null = null;
  
  // Tìm kiếm khách hàng
  customerKeyword: string = '';
  customerResults: KhachHangDetailDTO[] = [];
  selectedCustomer: KhachHangDetailDTO | null = null;
  isSearchingCustomer: boolean = false;

  // Biến form thanh toán
  combos: ComboDTO[] = [];
  paymentForm = {
    maCombo: -1,
    phuongThucThanhToan: 1 // Mặc định tiền mặt
  };

  constructor(
    private donhangService: DonhangService,
    private customerService: CustomerService,
    private thanhToanService: ThanhToanService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadEligibleOrders();
    this.loadCombos();
  }

  // ==================== BƯỚC 1: TẢI VÀ CHỌN ĐƠN HÀNG ====================
  loadEligibleOrders() {
    this.isLoadingOrders = true;
    this.donhangService.getDonHangChoShop().subscribe({
      next: (res) => {
        // Chỉ lấy các đơn có trạng thái: 0, 1, 2, 3, 4 và chưa thanh toán
        const allowedStatuses = [0, 1, 2, 3, 4];
        this.orders = res.filter(o => allowedStatuses.includes(o.trangThai ?? -1) && !o.maThanhToanId);
        this.filteredOrders = [...this.orders];
        this.isLoadingOrders = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi tải đơn hàng', err);
        this.isLoadingOrders = false;
      }
    });
  }

  searchOrder() {
    if (!this.keywordOrder.trim()) {
      this.filteredOrders = [...this.orders];
      return;
    }
    const key = this.keywordOrder.toLowerCase().trim();
    this.filteredOrders = this.orders.filter(o => 
      o.maDonHang.toString().includes(key) || 
      (o.tenNguoiNhan && o.tenNguoiNhan.toLowerCase().includes(key)) ||
      (o.soDienThoaiNguoiNhan && o.soDienThoaiNguoiNhan.includes(key))
    );
  }

  selectOrder(order: ReadDonHangDTO) {
    this.selectedOrder = order;
    this.step = 2; // Chuyển sang bước 2
    
    // Nếu đơn hàng đã có số điện thoại, tự động điền vào ô tìm kiếm khách hàng
    if (order.soDienThoaiNguoiNhan) {
      this.customerKeyword = order.soDienThoaiNguoiNhan;
      this.searchCustomer();
    }
  }

  backToStep1() {
    this.step = 1;
    this.selectedOrder = null;
    this.selectedCustomer = null;
    this.customerKeyword = '';
    this.customerResults = [];
  }

  // ==================== BƯỚC 2: TÌM KHÁCH HÀNG & THANH TOÁN ====================
  loadCombos() {
    this.thanhToanService.getCombosSelect().subscribe(res => {
      this.combos = res;
    });
  }

  searchCustomer() {
    if (!this.customerKeyword.trim()) {
      this.customerResults = [];
      return;
    }
    this.isSearchingCustomer = true;
    this.customerService.search(this.customerKeyword).subscribe({
      next: (res) => {
        this.customerResults = res;
        this.isSearchingCustomer = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.customerResults = [];
        this.isSearchingCustomer = false;
      }
    });
  }

  selectCustomer(cust: KhachHangDetailDTO) {
    this.selectedCustomer = cust;
    this.customerResults = []; // Ẩn danh sách tìm kiếm

    // Tự động áp dụng mã combo dựa trên hạng thành viên
    const hang = (cust.hangThanhVien || '').toLowerCase().trim();

    // Sử dụng includes để bao quát cả trường hợp có dấu tiếng Việt (ví dụ "Kim Cương" hoặc "KimCuong")
    if (hang.includes('kim cuong') || hang.includes('kim cương') || hang === 'kimcuong') {
      this.paymentForm.maCombo = 4;
    } 
    else if (hang.includes('vang') || hang.includes('vàng')) {
      this.paymentForm.maCombo = 3;
    } 
    else if (hang.includes('bac') || hang.includes('bạc')) {
      this.paymentForm.maCombo = 2;
    } 
    else if (hang.includes('thuong') || hang.includes('thường') || hang === 'thuong') {
      this.paymentForm.maCombo = 1;
    } 
    else {
      this.paymentForm.maCombo = -1; // Mặc định nếu không thuộc các hạng trên
    }
  }

  clearCustomer() {
    this.selectedCustomer = null;
    this.customerKeyword = '';
    
    // Hủy áp dụng combo khi bỏ chọn khách hàng
    this.paymentForm.maCombo = -1; 
  }

  get selectedComboInfo(): ComboDTO | undefined {
    return this.combos.find(c => c.maCombo === this.paymentForm.maCombo);
  }

  // Hàm hỗ trợ lấy tên hiển thị của trạng thái
  getStatusName(status: number | undefined): string {
    switch (status) {
      case 0: return '🟡 Chờ xác nhận';
      case 1: return '🔵 Đã xác nhận';
      case 2: return '🚚 Đang giao';
      case 3: return '🟢 Đã nhận';
      case 4: return '🔴 Giao thất bại';
      default: return 'Khác';
    }
  }

  private getUsernameFromToken(): string {
    try {
      const token = localStorage.getItem('token'); 
      if (!token) return '';
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || '';
    } catch (e) {
      return '';
    }
  }

  submitPayment() {
    if (!this.selectedOrder) return;

    // 1. Tính toán số điểm thưởng cộng thêm từ thành tiền của đơn hàng
    // Công thức: Tổng tiền / 1000 (lấy phần nguyên)
    const tongTienDonHang = this.selectedOrder.tongTien || 0;
    const diemCongThem = Math.floor(tongTienDonHang / 10000);

    // 2. Dữ liệu tạo thanh toán (Loại giao dịch mặc định là 1: Tiền hàng)
    const paymentData = {
      loaiGiaoDich: 1, 
      tongTien: tongTienDonHang,
      maCombo: this.paymentForm.maCombo !== -1 ? this.paymentForm.maCombo : undefined,
      phuongThucThanhToan: this.paymentForm.phuongThucThanhToan,
      tenTaiKhoan: this.getUsernameFromToken()
    };

    // 3. Gọi API tạo thanh toán
    this.thanhToanService.createThanhToan(paymentData).subscribe({
      next: (res) => {
        const maThanhToanMoi = res.data?.maThanhToan || res.maThanhToan;

        // 4. Cập nhật trạng thái đơn hàng thành 8 (Hoàn thành) và gắn mã thanh toán
        const updateOrderReq = {
          trangThai: 8, // 👉 Trạng thái 8: Hoàn thành
          ghiChu: this.selectedOrder!.ghiChu,
          maThanhToanId: maThanhToanMoi 
        };

        this.donhangService.capNhatDonHang(this.selectedOrder!.maDonHang, updateOrderReq).subscribe({
          next: () => {
            
            // 5. Nếu có chọn khách hàng, tiến hành cộng điểm và cập nhật hạng
            if (this.selectedCustomer) {
                // 👉 Sửa cách lấy điểm hiện tại cho an toàn và chính xác
                const custAny = this.selectedCustomer as any;
                const diemHienTai = Number(custAny.diemThanhVien ?? custAny.diemTichLuy ?? 0);
                
                const tongDiemMoi = diemHienTai + diemCongThem;
    
                // Xác định hạng mới dựa trên tổng điểm
                let hangMoi = 'Thuong';
                if (tongDiemMoi >= 300) {
                  hangMoi = 'KimCuong';
                } else if (tongDiemMoi >= 200) {
                  hangMoi = 'Vang';
                } else if (tongDiemMoi >= 100) {
                  hangMoi = 'Bac';
                } else {
                  hangMoi = 'Thuong';
                }
    
                // Gói dữ liệu gửi lên API cập nhật khách hàng (nhớ truyền kèm diemThanhVien mới)
                const updateCustomerReq = {
                  maKhachHang: this.selectedCustomer.maKhachHang,
                  tenKhachHang: this.selectedCustomer.tenKhachHang,
                  soDienThoai: this.selectedCustomer.soDienThoai,
                  gioiTinh: this.selectedCustomer.gioiTinh,
                  ngaySinh: this.selectedCustomer.ngaySinh,
                  diaChi: this.selectedCustomer.diaChi,
                  diemThanhVien: tongDiemMoi, // 👉 Gửi tổng điểm mới lên C#
                  hangThanhVien: hangMoi 
                };
    
                this.customerService.update(updateCustomerReq).subscribe({
                  next: () => {
                    alert(`Thanh toán thành công! Khách cũ có ${diemHienTai} điểm + cộng thêm ${diemCongThem} điểm = Tổng ${tongDiemMoi} điểm (${hangMoi}). 🎉`);
                    this.onSuccess.emit();
                  },
                  error: () => {
                    alert('Thanh toán thành công nhưng cập nhật điểm khách hàng thất bại.');
                    this.onSuccess.emit();
                  }
                });
              }else {
              // Nếu là khách vãng lai không chọn khách hàng
              alert('Tạo phiếu thanh toán và hoàn thành đơn hàng thành công! 🎉');
              this.onSuccess.emit();
            }

          },
          error: () => {
            alert('Thanh toán thành công nhưng lỗi khi cập nhật trạng thái đơn hàng.');
            this.onSuccess.emit();
          }
        });
      },
      error: (err) => {
        alert(err.error?.message || 'Lỗi khi tạo phiếu thanh toán ❌');
      }
    });
  }

  close() {
    this.onClose.emit();
  }
}