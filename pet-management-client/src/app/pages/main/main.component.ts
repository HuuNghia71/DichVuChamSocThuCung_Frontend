import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, Observable } from 'rxjs'; 
import { AuthService } from '../../services/auth.service';
import { CustomerService, KhachHangFullDetailDTO } from '../../services/customer.service';
import { GiohangService, CreateDetailGioHangDTO, GioHangResponseDTO } from '../../services/ProductOrder_Service/giohang.service';
import { HanghoaService, ReadHangHoaBanDTO } from '../../services/ProductOrder_Service/hanghoa.service'; 
import { DatlichService, CreateDatLichDTO, ReadDatLichDTO } from '../../services/datlich.service';
import { PetService, PetDTO } from '../../services/pet.service';
import { PhieuguiService, PhieuGuiDTO } from '../../services/phieugui.service';
import { PhieukhamService, ReadPhieuKhamDTO } from '../../services/phieukham.service';
import { DonhangService, CreateDonHangDTO, ReadDonHangForKhachHangDTO } from '../../services/ProductOrder_Service/donhang.service';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './main.html',
  styleUrls: ['./main.css']
})
export class MainComponent implements OnInit {
  
  isLoggedIn = false;
  username: string | null = '';
  showProfileModal = false;
  myProfile: KhachHangFullDetailDTO | null = null;

  // ==== BIẾN GIỎ HÀNG ====
  showCart = false; 
  cartData: GioHangResponseDTO | null = null;
  isEditingCart = false;
  selectedForDelete: string[] = []; 
  editQuantities: { [maHangHoa: string]: number } = {}; 
  cartSearchKeyword: string = '';

  searchKeyword: string = ''; // 👉 THÊM: Từ khóa tìm kiếm
  rawProducts: ReadHangHoaBanDTO[] = [];

  // ==== 👉 THÊM: BIẾN THANH TOÁN ====
  showCheckout = false;
  checkoutItems: any[] = []; // Bộ nhớ tạm chứa danh sách hàng hóa lúc thanh toán
  checkoutForm = {
    tenNguoiNhan: '',
    soDienThoaiNguoiNhan: '',
    diaChiGiao: '',
    ngayGiaoDuKien: '',
    ghiChu: '',
    maThanhToanId: '0', // 0: Nhận hàng trả tiền (COD), 1: Online
    loaiThucHien: true  // true: Online (Mặc định)
  };

  // ==== 👉 THÊM: BIẾN CHO PHẦN ĐẶT LỊCH ====
  bookingForm = {
    tenThuCungCuCong: '', // Dùng nếu nhập tay (nếu chưa chọn pet)
    maThuCung: '',
    loaiDichVu: 1, // 1 = Gửi nội trú, 2 = Khám sức khỏe
    ngayHen: '',
    ghiChu: ''
  };
  myPets: PetDTO[] = [];

  // 👉 Biến quản lý modal lịch hẹn
  showAppointmentModal = false;
  myAppointments: ReadDatLichDTO[] = [];

  get filteredCartItems() {
    if (!this.cartData || !this.cartData.danhSach) return [];
    if (!this.cartSearchKeyword) return this.cartData.danhSach;
    
    const keyword = this.cartSearchKeyword.toLowerCase().trim();
    return this.cartData.danhSach.filter(item => 
      item.tenHang?.toLowerCase().includes(keyword)
    );
  }

  // Shop state
  selectedLoai: string = '';
  selectedSort: string = 'newest';
  allProducts: ReadHangHoaBanDTO[] = []; 
  displayedProducts: ReadHangHoaBanDTO[] = [];
  quantities: { [key: string]: number } = {};

  currentPage = 1;
  pageSize = 6;
  totalPages = 1;

  showOrderHistoryModal = false;
  myOrders: ReadDonHangForKhachHangDTO[] = [];

  constructor(
    private router: Router, 
    private authService: AuthService,
    private customerService: CustomerService,
    private hanghoaService: HanghoaService, 
    private giohangService: GiohangService,
    private donhangService: DonhangService, 
    private datlichService: DatlichService, 
    private petService: PetService,
    private phieuguiService: PhieuguiService,
    private phieukhamService: PhieukhamService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.checkLoginStatus();
    this.loadRealProducts();
    // Load profile ngầm để lúc thanh toán có sẵn thông tin auto-fill
    this.loadProfileSilent(); 
    this.loadMyPets();
  }

  loadMyPets() {
    const maKh = this.authService.getMaKhachHang();
    if (maKh) {
      this.customerService.getDetail(maKh).subscribe({
        next: (res) => {
          // Lấy danh sách thú cưng từ thông tin chi tiết khách hàng
          this.myPets = res.thuCungs || [];
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Không thể tải danh sách thú cưng:', err)
      });
    }
  }

  // 👉 HÀM GỬI YÊU CẦU ĐẶT LỊCH
  submitBooking() {
    if (!this.isLoggedIn) {
      alert('Vui lòng đăng nhập để thực hiện đặt lịch!');
      this.goToLogin();
      return;
    }

    if (!this.bookingForm.ngayHen) {
      alert('Vui lòng chọn ngày hẹn!');
      return;
    }

    const maKh = this.authService.getMaKhachHang();
    if (!maKh) {
      alert('Không xác định được thông tin khách hàng từ tài khoản.');
      return;
    }

    const request: CreateDatLichDTO = {
      maKhachHang: maKh,
      maThuCung: this.bookingForm.maThuCung ? this.bookingForm.maThuCung : undefined,
      loaiDichVu: Number(this.bookingForm.loaiDichVu),
      ngayHen: new Date(this.bookingForm.ngayHen).toISOString(),
      ghiChu: this.bookingForm.ghiChu || `Đặt lịch dịch vụ ${this.bookingForm.loaiDichVu == 1 ? 'Gửi nội trú' : 'Khám sức khỏe'} cho thú cưng`
    };

    this.datlichService.taoDatLich(request).subscribe({
      next: (res) => {
        alert('Gửi yêu cầu đặt lịch thành công! Nhân viên sẽ liên hệ xác nhận sớm.');
        // Reset form
        this.bookingForm = {
          tenThuCungCuCong: '',
          maThuCung: '',
          loaiDichVu: 1,
          ngayHen: '',
          ghiChu: ''
        };
        this.cdr.detectChanges();
      },
      error: (err) => {
        const msg = err.error?.message || err.error?.Message || 'Lỗi hệ thống';
        alert('Không thể đặt lịch: ' + msg);
      }
    });
  }

  // ==== 👉 THÊM: BIẾN CHO PHẦN PHIẾU GỬI & PHIẾU KHÁM ====
  showPhieuGuiModal = false;
  myPhieuGuis: PhieuGuiDTO[] = [];

  showPhieuKhamModal = false;
  myPhieuKhams: ReadPhieuKhamDTO[] = [];

  // Mở modal Phiếu Gửi (Lọc các phiếu gửi khớp với SĐT hoặc Tên khách hàng của các Pet)
  openPhieuGuiHistory() {
    const maKh = this.authService.getMaKhachHang();
    if (!maKh) {
      alert('Vui lòng đăng nhập để xem phiếu gửi.');
      this.goToLogin();
      return;
    }

    // Lấy thông tin chi tiết khách hàng bao gồm danh sách SĐT / Pet để đối chiếu
    this.customerService.getDetail(maKh).subscribe({
      next: (customer) => {
        const phone = customer.soDienThoai?.trim();
        const customerName = customer.tenKhachHang?.toLowerCase().trim();

        this.phieuguiService.getAll().subscribe({
          next: (res) => {
            // Lọc các phiếu gửi khớp với số điện thoại hoặc tên khách hàng
            this.myPhieuGuis = res.filter(item => 
              (phone && item.soDienThoai?.trim() === phone) ||
              (customerName && item.tenKhachHang?.toLowerCase().trim() === customerName)
            );
            this.showPhieuGuiModal = true;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Lỗi tải phiếu gửi:', err);
            alert('Không thể tải danh sách phiếu gửi lúc này.');
          }
        });
      },
      error: () => alert('Không thể xác thực thông tin tài khoản.')
    });
  }

  closePhieuGuiHistory() {
    this.showPhieuGuiModal = false;
  }

  // Mở modal Phiếu Khám
  openPhieuKhamHistory() {
    const maKh = this.authService.getMaKhachHang();
    if (!maKh) {
      alert('Vui lòng đăng nhập để xem phiếu khám.');
      this.goToLogin();
      return;
    }

    this.customerService.getDetail(maKh).subscribe({
      next: (customer) => {
        const phone = customer.soDienThoai?.trim();

        this.phieukhamService.getAll().subscribe({
          next: (res) => {
            // Lọc các phiếu khám khớp với mã khách hàng hoặc số điện thoại
            this.myPhieuKhams = res.filter(item => 
              item.maKhachHang === maKh || 
              (phone && item.soDienThoai?.trim() === phone)
            );
            this.showPhieuKhamModal = true;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Lỗi tải phiếu khám:', err);
            alert('Không thể tải danh sách phiếu khám lúc này.');
          }
        });
      },
      error: () => alert('Không thể xác thực thông tin tài khoản.')
    });
  }

  closePhieuKhamHistory() {
    this.showPhieuKhamModal = false;
  }

  openAppointmentHistory() {
    const maKh = this.authService.getMaKhachHang();
    if (!maKh) {
      alert('Vui lòng đăng nhập để xem lịch hẹn.');
      this.goToLogin();
      return;
    }

    // Gọi tất cả lịch hẹn, sau đó lọc theo mã khách hàng
    this.datlichService.getAllDatLich().subscribe({
      next: (res) => {
        // Lọc các lịch hẹn khớp với mã khách hàng hiện tại
        this.myAppointments = res.filter(item => item.maKhachHang === maKh);
        this.showAppointmentModal = true;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi khi tải lịch hẹn:', err);
        alert('Không thể tải danh sách lịch hẹn lúc này.');
      }
    });
  }

  // Hàm Hủy / Xóa Lịch hẹn (có kiểm tra quyền ngầm qua Token ở Backend)
  cancelAppointment(maDatLich: number | undefined) {
    if (maDatLich === undefined || maDatLich === null) {
      alert('Không tìm thấy mã lịch hẹn!');
      return;
    }

    if (confirm(`Bạn có chắc chắn muốn hủy lịch hẹn #${maDatLich} không?`)) {
      this.datlichService.xoaDatLich(maDatLich).subscribe({
        next: (res) => {
          alert('Đã hủy lịch hẹn thành công!');
          this.openAppointmentHistory(); // Tải lại danh sách lịch hẹn
        },
        error: (err) => {
          const errorMessage = err.error?.message || err.error?.Message || 'Lỗi hệ thống hoặc sai quy tắc nghiệp vụ';
          alert('Không thể hủy lịch hẹn: ' + errorMessage);
        }
      });
    }
  }

  // Hàm đóng Modal lịch hẹn
  closeAppointmentHistory() {
    this.showAppointmentModal = false;
  }

  // Hàm chuyển đổi trạng thái đặt lịch thành chữ hiển thị
  getAppointmentStatusText(status: number | undefined): string {
    switch(status) {
      case 0: return 'Chờ xác nhận';
      case 1: return 'Đã xác nhận';
      case 2: return 'Hoàn thành';
      case 3: return 'Đã hủy';
      default: return 'Không xác định';
    }
  }

  // Hàm lấy màu sắc cho trạng thái lịch hẹn
  getAppointmentStatusClass(status: number | undefined): string {
    switch(status) {
      case 0: return 'bg-amber-100 text-amber-700 border-amber-200';
      case 1: return 'bg-blue-100 text-blue-700 border-blue-200';
      case 2: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 3: return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  }

  getPetName(maThuCung?: string): string {
    if (!maThuCung) return 'Không có thú cưng';
    const pet = this.myPets.find(p => p.maThuCung?.trim() === maThuCung.trim());
    return pet ? (pet.tenThuCung || maThuCung) : maThuCung;
  }

  openOrderHistory() {
    const maKh = this.authService.getMaKhachHang();
    if (!maKh) {
      alert('Vui lòng đăng nhập để xem đơn hàng của bạn.');
      this.goToLogin();
      return;
    }

    this.donhangService.getDonHangKhachHang(maKh).subscribe({
      next: (res) => {
        this.myOrders = res;
        this.showOrderHistoryModal = true;
        this.cdr.detectChanges(); // Ép Angular cập nhật UI
      },
      error: (err) => {
        console.error('Lỗi khi tải lịch sử đơn hàng:', err);
        alert('Không thể tải lịch sử đơn hàng lúc này.');
      }
    });
  }

  // 👉 THÊM MỚI: Hàm lọc danh sách sản phẩm theo từ khóa
  applySearch() {
    const keyword = this.searchKeyword.toLowerCase().trim();
    
    // Nếu không nhập gì, lấy lại danh sách gốc. Nếu có nhập, lọc theo tên.
    if (!keyword) {
      this.allProducts = [...this.rawProducts];
    } else {
      this.allProducts = this.rawProducts.filter(p => 
        p.tenHang?.toLowerCase().includes(keyword)
      );
    }
    
    // Tính toán lại số trang và cập nhật giao diện
    this.totalPages = Math.ceil(this.allProducts.length / this.pageSize) || 1;
    this.changePage(1); 
  }

  // Hàm đóng Modal
  closeOrderHistory() {
    this.showOrderHistoryModal = false;
  }

  // Hàm chuyển đổi mã trạng thái thành chữ
  getOrderStatusText(status: number | undefined): string {
    switch(status) {
      case 0: return 'Chờ xác nhận';
      case 1: return 'Đã xác nhận';
      case 2: return 'Đang giao';
      case 3: return 'Đã nhận';
      case 4: return 'Giao thất bại';
      case 5: return 'Xét hủy';
      case 6: return 'Đã hủy';
      case 7: return 'Hoàn trả';
      case 8: return 'Hoàn thành';
      default: return 'Không xác định';
    }
  }

  // Hàm lấy màu sắc (badge) cho từng trạng thái
  getOrderStatusClass(status: number | undefined): string {
    switch(status) {
      case 0: return 'bg-amber-100 text-amber-700 border-amber-200';
      case 1: return 'bg-blue-100 text-blue-700 border-blue-200';
      case 2: return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 3: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 4: 
      case 5: 
      case 6: 
      case 7: return 'bg-red-100 text-red-700 border-red-200';
      case 8: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  }

  // ==========================================
  // 👉 THÊM: LOGIC THANH TOÁN (CHECKOUT)
  // ==========================================
  
  // Mở màn hình thanh toán
  openCheckout() {
    if (!this.cartData || !this.cartData.danhSach || this.cartData.danhSach.length === 0) {
      alert('Giỏ hàng của bạn đang trống!');
      return;
    }

    this.showCart = false; // Đóng sidebar giỏ hàng
    this.showCheckout = true; // Mở modal thanh toán

    // Clone (sao chép) dữ liệu giỏ hàng sang bộ nhớ tạm để người dùng tha hồ sửa/xóa
    this.checkoutItems = JSON.parse(JSON.stringify(this.cartData.danhSach));

    // Auto-fill thông tin từ Profile (nếu có)
    if (this.myProfile) {
      this.checkoutForm.tenNguoiNhan = this.myProfile.tenKhachHang || '';
      this.checkoutForm.soDienThoaiNguoiNhan = this.myProfile.soDienThoai || '';
      this.checkoutForm.diaChiGiao = this.myProfile.diaChi || '';
    }
  }

  closeCheckout() {
    this.showCheckout = false;
  }

  get checkoutTotal(): number {
    return this.checkoutItems.reduce((sum, item) => sum + (item.soLuong * (item.giaBan || 0)), 0);
  }

  removeCheckoutItem(index: number) {
    this.checkoutItems.splice(index, 1);
  }

  // Hàm Hủy / Xóa Đơn Hàng
  cancelOrder(maDonHang: number | undefined) {
    if (maDonHang === undefined || maDonHang === null) {
      alert('Không tìm thấy mã đơn hàng!');
      return;
    }

    if (confirm('Bạn có chắc chắn muốn hủy đơn hàng này không?')) {
      this.donhangService.xoaDonHang(maDonHang).subscribe({
        next: (res) => {
          alert('Đã hủy đơn hàng thành công!');
          this.openOrderHistory(); 
        },
        error: (err) => {
          // THAY ĐỔI DÒNG NÀY: Kiểm tra cả err.error.message (chữ m thường) và err.error.Message (chữ M hoa)
          const errorMessage = err.error?.message || err.error?.Message || 'Lỗi hệ thống hoặc sai quy tắc nghiệp vụ';
          alert('Không thể hủy đơn hàng: ' + errorMessage);
          console.error("Chi tiết lỗi từ Backend:", err);
        }
      });
    }
  }

  placeOrder() {
    if (this.checkoutItems.length === 0) {
      alert('Không có sản phẩm nào để đặt hàng!');
      return;
    }

    // MAP DỮ LIỆU SANG DTO CỦA BACKEND
    const request: CreateDonHangDTO = {
      loaiThucHien: this.checkoutForm.loaiThucHien, // true (Online)
      maKhachHang: this.authService.getMaKhachHang() || undefined, 
      tenNguoiNhan: this.checkoutForm.tenNguoiNhan,
      soDienThoaiNguoiNhan: this.checkoutForm.soDienThoaiNguoiNhan,
      diaChiGiao: this.checkoutForm.diaChiGiao,
      ghiChu: this.checkoutForm.ghiChu,
      
      // 👉 ĐIỀU CHỈNH QUAN TRỌNG: 
      // Đơn hàng online vừa tạo (trạng thái chờ xác nhận) chưa thanh toán tiền, 
      // do đó MaThanhToanId phải là null/undefined để tránh lỗi khóa ngoại.
      // Sau này khi nhân viên duyệt đơn / lập phiếu thu (Giai đoạn 4 trong tài liệu của bạn), 
      // hệ thống mới tạo bản ghi ThanhToan và gán vào đơn hàng sau.
      maThanhToanId: undefined, 
      
      giaGiam: 0,
      trangThai: 0, // 0 = Chờ xác nhận
      
      danhSachChiTiet: this.checkoutItems.map(item => ({
        maHangHoa: item.maHangHoa,
        soLuong: Number(item.soLuong) || 1, 
        donGia: Number(item.giaBan || item.donGia) || 0 
      }))
    }; 

    // Gọi API Đặt hàng
    this.donhangService.taoDonHang(request).subscribe({
      next: (res) => {
        alert('Đặt hàng thành công! Mã đơn của bạn là: ' + res.maDonHang);
        this.showCheckout = false;
        
        // Xóa các sản phẩm đã đặt khỏi giỏ hàng
        const deleteRequests = this.checkoutItems.map(item => this.giohangService.xoaSanPhamKhoiGio(item.maHangHoa));
        if (deleteRequests.length > 0) {
            forkJoin(deleteRequests).subscribe(() => this.loadCartData());
        } else {
            this.loadCartData();
        }
      },
      error: (err) => {
        const errorMessage = err.error?.message || err.error?.Message || err.message;
        alert('Lỗi đặt hàng: ' + errorMessage);
        console.error('Chi tiết lỗi:', err);
      }
    });
  }

  // Lấy dữ liệu profile ngầm để điền sẵn vào form thanh toán
  loadProfileSilent() {
    const maKh = this.authService.getMaKhachHang();
    if (maKh) {
      this.customerService.getDetail(maKh).subscribe({
        next: (res) => { this.myProfile = res; }
      });
    }
  }

  // ==========================================
  // CÁC LOGIC GIỎ HÀNG VÀ HÀNG HÓA GIỮ NGUYÊN BÊN DƯỚI...
  // ==========================================
  get cartTotalPrice(): number {
    if (!this.cartData || !this.cartData.danhSach) return 0;
    return this.cartData.danhSach.reduce((sum, item) => sum + (item.soLuong * (item.giaBan || 0)), 0);
  }

  toggleCart() {
    if (!this.isLoggedIn) {
      alert('Vui lòng đăng nhập để xem giỏ hàng!');
      this.goToLogin();
      return;
    }
    this.showCart = !this.showCart;
    if (this.showCart) {
      this.isEditingCart = false; 
      this.selectedForDelete = [];
      this.cartSearchKeyword = '';
      this.loadCartData(); 
    }
  }

  loadCartData() {
    this.giohangService.xemGioHang().subscribe({
      next: (res: GioHangResponseDTO) => {
        this.cartData = res;
        this.cdr.detectChanges(); 
      },
      error: (err: any) => {
        if (err.status === 401) alert('Phiên đăng nhập hết hạn!');
      }
    });
  }

  addToCart(p: ReadHangHoaBanDTO) {
    if (!this.isLoggedIn) {
        alert('Vui lòng đăng nhập để thêm vào giỏ hàng!');
        this.goToLogin();
        return;
    }
    const quantity = this.quantities[p.maHangHoa] || 1;
    const request: CreateDetailGioHangDTO = { danhSachSanPham: [{ maHangHoa: p.maHangHoa, soLuong: quantity }] };

    this.giohangService.themChiTietVaoGio(request).subscribe({
      next: () => {
        alert('Thành công!');
        this.loadCartData(); 
      },
      error: (err: any) => {
        if (err.status === 401) alert('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
        else alert('Lỗi Server: ' + err.status);
      }
    });
  }

  toggleEditCart() {
    this.isEditingCart = !this.isEditingCart;
    if (this.isEditingCart && this.cartData) {
      this.selectedForDelete = [];
      this.cartData.danhSach.forEach(item => {
        this.editQuantities[item.maHangHoa] = item.soLuong;
      });
    }
  }

  toggleSelection(maHangHoa: string) {
    const index = this.selectedForDelete.indexOf(maHangHoa);
    if (index > -1) this.selectedForDelete.splice(index, 1);
    else this.selectedForDelete.push(maHangHoa);
  }

  saveCartChanges() {
    if (!this.cartData) return;
    const updateRequests: Observable<any>[] = [];

    this.cartData.danhSach.forEach(item => {
      const newQty = this.editQuantities[item.maHangHoa];
      if (newQty !== undefined && newQty !== item.soLuong) {
        updateRequests.push(
          this.giohangService.capNhatSoLuong({ maHangHoa: item.maHangHoa, soLuongMoi: newQty })
        );
      }
    });

    if (updateRequests.length > 0) {
      forkJoin(updateRequests).subscribe({
        next: () => {
          this.isEditingCart = false;
          this.loadCartData();
        },
        error: () => alert('Có lỗi xảy ra khi cập nhật số lượng!')
      });
    } else {
       this.isEditingCart = false;
    }
  }

  deleteSelected() {
    if (this.selectedForDelete.length === 0) return;
    if (!confirm('Bạn có chắc muốn xóa các sản phẩm đã chọn khỏi giỏ hàng?')) return;

    const deleteRequests: Observable<any>[] = [];
    this.selectedForDelete.forEach(maHangHoa => {
      deleteRequests.push(this.giohangService.xoaSanPhamKhoiGio(maHangHoa));
    });

    forkJoin(deleteRequests).subscribe({
      next: () => {
        this.selectedForDelete = [];
        this.isEditingCart = false;
        this.loadCartData();
      },
      error: () => alert('Có lỗi xảy ra khi xóa!')
    });
  }

  loadRealProducts() {
    this.hanghoaService.getDanhSachBan().subscribe({
      next: (res: ReadHangHoaBanDTO[]) => {
        this.allProducts = res;
        this.totalPages = Math.ceil(this.allProducts.length / this.pageSize) || 1;
        this.changePage(1);
        this.rawProducts = res; // Lưu vào biến gốc
        this.applySearch();     // Gọi hàm xử lý tìm kiếm & phân trang
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('Lỗi load sản phẩm:', err)
    });
  }

  onFilterOrSortChange() {
    this.currentPage = 1;
    this.hanghoaService.getDanhSachBanFiltered(this.selectedLoai, this.selectedSort).subscribe({
      next: (res: ReadHangHoaBanDTO[]) => {
        this.allProducts = res;
        this.totalPages = Math.ceil(this.allProducts.length / this.pageSize) || 1;
        this.changePage(1);
        this.rawProducts = res; // Lưu vào biến gốc
        this.applySearch();     // Gọi hàm xử lý tìm kiếm & phân trang
        this.cdr.markForCheck(); 
      },
      error: (err: any) => console.error('Lỗi lọc sản phẩm:', err)
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedProducts = this.allProducts.slice(startIndex, endIndex);
  }

  getPagesArray(): number[] { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }

  getProductImage(path?: string): string {
    if (!path) return 'https://placehold.co/300x300?text=No+Image';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `https://localhost:7224/07_Images/Products/${path}`;
  }

  getPetImage(url: string | undefined | null): string {
    if (!url) return 'https://placehold.co/150x150?text=No+Image';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://localhost:7167/${url.replace('07_Images/', 'Images/')}`;
  }

  checkLoginStatus() {
    const role = this.authService.getRole();
    if (role) {
      this.isLoggedIn = true;
      this.username = this.authService.getUsername(); 
    }
  }

  openProfile() {
    const maKh = this.authService.getMaKhachHang();
    if (maKh) {
      this.customerService.getDetail(maKh).subscribe({
        next: (res) => { 
          this.myProfile = res; 
          this.showProfileModal = true; 
          this.cdr.detectChanges(); 
        },
        error: () => alert('Không thể lấy thông tin tài khoản!')
      });
    } else alert('Không tìm thấy mã khách hàng.');
  }

  closeProfile() { this.showProfileModal = false; }
  
  logout() {
    localStorage.removeItem('token');
    this.isLoggedIn = false;
    this.username = '';
    this.showProfileModal = false;
    this.myProfile = null;
    this.router.navigate(['/']).then(() => window.location.reload());
  }

  goToLogin() { this.router.navigate(['/login']); }
  
  scrollTo(elementId: string): void {
    const element = document.getElementById(elementId);
    if (element) {
        const yOffset = -64;
        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }
  
  getArray(num: number) { return new Array(Math.floor(num)); }

  servicesList = [
        { title: 'Khám Tổng Quát', desc: 'Khám toàn diện từ đầu đến đuôi.', icon: 'health_and_safety', features: ['Kiểm tra cân nặng', 'Đánh giá răng miệng', 'Lên kế hoạch dinh dưỡng'] },
        { title: 'Tiêm Phòng', desc: 'Lịch tiêm chủng thiết yếu được thiết kế riêng.', icon: 'vaccines', features: ['Vaccine cốt lỗ', 'Chứng nhận dại', 'Nhắc lại hàng năm'] },
        { title: 'Chăm Sóc Y Tế', desc: 'Các công cụ chẩn đoán và điều trị tiên tiến.', icon: 'emergency', features: ['Xét nghiệm máu', 'Tiểu phẫu', 'Điều trị vết thương'] }
      ];
    
      packages = [
        { name: 'GÓI CƠ BẢN', price: 450000, features: ['Phòng tiêu chuẩn', 'Đi dạo 2 lần/ngày', 'Thức ăn hạt cao cấp'], missing: ['Báo cáo sức khỏe hàng ngày'], isPopular: false },
        { name: 'TRẢI NGHIỆM V.I.P', price: 850000, features: ['Phòng Suite lớn cao cấp', 'Đi dạo & Chơi 4 lần/ngày', 'Thực đơn Gourmet', 'Video cập nhật hàng ngày'], missing: [], isPopular: true },
        { name: 'GÓI Y TẾ', price: 1100000, features: ['Theo dõi y tế 24/7', 'Cấp phát thuốc', 'Chăm sóc hậu phẫu', 'Bác sĩ thú y túc trực'], missing: [], isPopular: false }
      ];
}


