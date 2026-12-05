import { Component, EventEmitter, OnInit, Output, ChangeDetectorRef, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationComponent } from '../../../../../shared/components/notification.component';
import { KhohangService } from '../../../../../services/ProductOrder_Service/khohang.service';
import { DonhangService, CreateDonHangDTO } from '../../../../../services/ProductOrder_Service/donhang.service';
import { AuthService } from '../../../../../services/auth.service';
import { CustomerService, KhachHangDetailDTO } from '../../../../../services/customer.service'; // 👉 Import CustomerService
import { catchError, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

import { OrderScanComponent } from '../order-scan/order-scan.component';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule, NotificationComponent, OrderScanComponent],
  templateUrl: './order-form.html',
  styleUrls: ['./order-form.css']
})
export class OrderFormComponent implements OnInit, OnDestroy {
  
  @Output() onClose = new EventEmitter<boolean>();
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  products: any[] = [];
  keyword: string = '';
  step: number = 1; 
  selectedItems: any[] = []; 

  showScanScreen: boolean = false; 
  ipAddress: string = '192.168.1.';
  port: string = '4747';

  // ===================================
  // BIẾN XỬ LÝ TÌM KIẾM KHÁCH HÀNG Ở BƯỚC 2
  // ===================================
  customerKeyword: string = '';
  customerList: KhachHangDetailDTO[] = [];
  selectedCustomer: KhachHangDetailDTO | null = null;
  isSearchingCustomer: boolean = false;

  constructor(
    private khoHangService: KhohangService,
    private donHangService: DonhangService,
    private authService: AuthService,
    private customerService: CustomerService, // 👉 Inject CustomerService
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    const savedIp = localStorage.getItem('last_droidcam_ip');
    if (savedIp) this.ipAddress = savedIp;

    this.khoHangService.getAll().subscribe({
      next: (res) => {
        this.products = res.map((p: any) => ({ 
          ...p, 
          maHangHoa: p.maHangHoa, 
          soLuongXuat: 0, 
          giaBanXuat: p.giaBan || 0 
        }));
        this.cdr.detectChanges(); 
      },
      error: (err) => alert('Lỗi tải danh sách hàng hóa')
    });
  }

  get filteredProducts() {
    if (!this.keyword.trim()) return this.products;
    const key = this.keyword.toLowerCase();
    return this.products.filter(p => 
      (p.tenHang?.toLowerCase() || '').includes(key) ||
      (p.tenNhaCungCap?.toLowerCase() || '').includes(key)
    );
  }

  getImage(path?: string): string {
    if (!path) return 'assets/no-image.png'; 
    return `https://localhost:7224/07_Images/Products/${path}`; 
  }

  openScanScreen() {
    this.showScanScreen = true;
    this.cdr.detectChanges();
  }

  closeScanScreen() {
    this.showScanScreen = false;
    this.cdr.detectChanges();
  }

  handleScannedConfirm(scannedList: any[]) {
    for (let item of scannedList) {
      if (item.soLuongXuat > (item.soLuongNguyenTon || 0)) {
        alert(`Sản phẩm ${item.tenHang} vượt quá tồn kho hiện tại!`);
        return;
      }
    }

    this.selectedItems = [...scannedList];
    this.showScanScreen = false;
    this.step = 2; 
    this.cdr.detectChanges();
  }

  nextStep() {
    this.selectedItems = this.products.filter(p => p.soLuongXuat && p.soLuongXuat > 0);
    
    if (this.selectedItems.length === 0) {
      alert('Vui lòng nhập số lượng bán cho ít nhất 1 mặt hàng!');
      return;
    }

    for (let item of this.selectedItems) {
      if (item.soLuongXuat > (item.soLuongNguyenTon || 0)) {
        alert(`Sản phẩm ${item.tenHang} vượt quá tồn kho hiện tại!`);
        return;
      }
    }

    this.step = 2; 
    this.cdr.detectChanges();
  }

  backStep() {
    this.step = 1;
    this.cdr.detectChanges();
  }

  calculateTotal(): number {
    return this.selectedItems.reduce((acc, item) => acc + (item.soLuongXuat * item.giaBanXuat), 0);
  }

  // ===================================
  // HÀM TÌM KIẾM VÀ CHỌN KHÁCH HÀNG
  // ===================================
  searchCustomer() {
    if (!this.customerKeyword || this.customerKeyword.trim().length < 2) {
      this.customerList = [];
      this.isSearchingCustomer = false;
      return;
    }

    this.isSearchingCustomer = true;
    this.customerService.search(this.customerKeyword.trim()).subscribe({
      next: (res) => {
        this.customerList = res || [];
        this.isSearchingCustomer = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi tìm kiếm khách hàng:', err);
        this.customerList = [];
        this.isSearchingCustomer = false;
        this.cdr.detectChanges();
      }
    });
  }

  selectCustomer(cus: KhachHangDetailDTO) {
    this.selectedCustomer = cus;
    this.customerKeyword = cus.tenKhachHang + ' (' + cus.soDienThoai + ')';
    this.customerList = []; // Ẩn danh sách gợi ý sau khi chọn
    this.cdr.detectChanges();
  }

  clearCustomer() {
    this.selectedCustomer = null;
    this.customerKeyword = '';
    this.customerList = [];
    this.cdr.detectChanges();
  }

  // ===================================
  // HOÀN THÀNH TẠO ĐƠN VÀ XUẤT KHO
  // ===================================
  confirmOrder() {
    const tenTaiKhoan = this.authService.getUsername(); 

    const donHangDto: CreateDonHangDTO = {
      // 👉 Gán mã khách hàng nếu đã chọn, nếu không để vãng lai (undefined)
      maKhachHang: this.selectedCustomer ? this.selectedCustomer.maKhachHang : undefined, 
      loaiThucHien: false, 
      giaGiam: 0,
      maCombo: undefined,
      ghiChu: 'Tạo đơn bán lẻ tại cửa hàng',
      ngayGiaoDuKien: new Date().toISOString(),
      ngayNhan: new Date().toISOString(),
      diaChiGiao: this.selectedCustomer?.diaChi || 'Mua tại cửa hàng',
      tenNguoiNhan: this.selectedCustomer ? this.selectedCustomer.tenKhachHang : 'Khách vãng lai',
      soDienThoaiNguoiNhan: this.selectedCustomer ? this.selectedCustomer.soDienThoai : '',
      maThanhToanId: undefined,
      trangThai: 3, 
      danhSachChiTiet: this.selectedItems.map((item: any) => ({
        maHangHoa: item.maHangHoa,
        soLuong: Number(item.soLuongXuat) || 0,
        donGia: Number(item.giaBanXuat) || 0,
        giaGiam: 0,
        maCombo: undefined
      }))
    };

    this.donHangService.taoDonHang(donHangDto).pipe(
      switchMap((orderIdResponse: any) => {
        let newOrderId = null;
        if (typeof orderIdResponse === 'object' && orderIdResponse !== null) {
          newOrderId = orderIdResponse.maDonHang || orderIdResponse.id || orderIdResponse.data;
        } else {
          newOrderId = orderIdResponse;
        }

        const xuatKhoDto = {
          ghiChu: 'Xuất kho cho Đơn hàng #' + newOrderId,
          tenTaiKhoan: tenTaiKhoan ? tenTaiKhoan : null, 
          maHoatDong: 4, 
          maPhieuDatHang: null, 
          danhSachChiTiet: this.selectedItems.map((item: any) => ({
            maHangHoa: item.maHangHoa,
            soLuong: Number(item.soLuongXuat) || 0,
            soLuongLe: null, 
            giaBan: Number(item.giaBanXuat) || 0,
            maCombo: null    
          }))
        };
        
        return this.khoHangService.xuatKho(xuatKhoDto);
      }),
      catchError(err => {
        console.error('Lỗi khi gọi API:', err);
        const msg = err.error?.message || err.error?.title || 'Lỗi hệ thống khi xử lý!';
        this.notify?.show(msg, 'error');
        return of(null); 
      })
    ).subscribe(result => {
      if (result) {
        this.onClose.emit(true); 
      }
    });
  }

  ngOnDestroy() {}
}