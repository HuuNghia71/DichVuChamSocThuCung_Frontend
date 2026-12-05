import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; // 👉 THÊM ChangeDetectorRef
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReadDonHangDTO, DonhangService } from '../../../../services/ProductOrder_Service/donhang.service';
import { OrderFormComponent } from './order-form/order-form.component';
import { OrderUpdateComponent } from './order-update/order-update.component';

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [CommonModule, FormsModule, OrderFormComponent, OrderUpdateComponent],
  templateUrl: './order.html',
  styleUrls: ['./order.css']
})
export class OrderComponent implements OnInit {

  orders: ReadDonHangDTO[] = [];
  filteredOrders: ReadDonHangDTO[] = [];
  
  tuNgay: string = '';
  denNgay: string = '';
  loaiThucHien: number = -1; 
  currentFilterStatus: number = -1; 
  keyword: string = ''; 

  showDetailModal = false;
  selectedOrder: ReadDonHangDTO | null = null;

  showUpdateModal: boolean = false;
  orderToUpdate: ReadDonHangDTO | null = null;

  showOrderForm: boolean = false;

  constructor(
    private donhangService: DonhangService,
    public cdr: ChangeDetectorRef // 👉 KHAI BÁO BIẾN NÀY ĐỂ ÉP RENDER
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.donhangService.locDonHangChoShop(
      this.tuNgay || undefined, 
      this.denNgay || undefined, 
      this.loaiThucHien
    ).subscribe({
      next: (res) => {
        this.orders = res;
        this.applyFilterAndSearch();
      },
      error: (err) => {
        console.error('Lỗi khi tải danh sách đơn hàng:', err);
        this.donhangService.getDonHangChoShop().subscribe(fallback => {
          this.orders = fallback;
          this.applyFilterAndSearch();
        });
      }
    });
  }

  openUpdate(order: ReadDonHangDTO) {
    this.orderToUpdate = order;
    this.showUpdateModal = true;
  }
  
  closeUpdate(isSuccess: boolean) {
    this.showUpdateModal = false;
    this.orderToUpdate = null;
    if (isSuccess) {
      this.loadOrders(); // Tải lại danh sách nếu đã cập nhật thành công
    }
  }

  openOrderForm() {
    this.showOrderForm = true;
  }

  closeOrderForm(isSuccess: boolean) {
    this.showOrderForm = false;
    
    // Nếu tạo thành công thì thông báo và tải lại danh sách
    if (isSuccess) {
      alert('Tạo đơn hàng và xuất kho thành công 🎉');
      this.resetFilter(); // Gọi resetFilter hoặc loadOrders để làm mới danh sách
    }
  }

  resetFilter() {
    this.tuNgay = '';
    this.denNgay = '';
    this.loaiThucHien = -1;
    this.currentFilterStatus = -1;
    this.keyword = '';
    this.loadOrders();
  }

  applyFilterAndSearch() {
    let result = [...this.orders];

    if (this.currentFilterStatus !== -1) {
      result = result.filter(o => o.trangThai === this.currentFilterStatus);
    }

    if (this.keyword && this.keyword.trim() !== '') {
      const kw = this.keyword.toLowerCase().trim();
      const numberKey = kw.replace(/[,.đ\s]/g, ''); 

      result = result.filter(o => 
        o.maDonHang.toString().includes(kw) ||
        (o.tenNguoiNhan && o.tenNguoiNhan.toLowerCase().includes(kw)) ||
        (o.soDienThoaiNguoiNhan && o.soDienThoaiNguoiNhan.includes(kw)) ||
        (o.thanhTien != null && numberKey !== '' && o.thanhTien.toString().includes(numberKey))
      );
    }

    this.filteredOrders = result;
    this.cdr.detectChanges(); // 👉 DÒNG QUAN TRỌNG NHẤT ĐỂ SỬA LỖI CHẬM 1 NHỊP VÀ KHÔNG HIỆN DỮ LIỆU
  }

  // Các hàm còn lại giữ nguyên...
  filterOrders(status: number) {
    this.currentFilterStatus = status;
    this.applyFilterAndSearch();
  }

  viewDetails(order: ReadDonHangDTO) {
    this.selectedOrder = order;
    this.showDetailModal = true;
  }

  closeDetails() {
    this.showDetailModal = false;
    this.selectedOrder = null;
  }

  deleteOrder(maDonHang: number) {
    if (confirm(`Bạn có chắc chắn muốn xóa/hủy đơn hàng #${maDonHang} không?`)) {
      this.donhangService.xoaDonHang(maDonHang).subscribe({
        next: () => {
          alert('Xóa đơn hàng thành công!');
          this.loadOrders(); 
          if (this.selectedOrder?.maDonHang === maDonHang) {
            this.closeDetails();
          }
        },
        error: (err) => {
          const msg = err.error?.message || err.error?.Message || 'Lỗi hệ thống';
          alert('Không thể xóa đơn hàng: ' + msg);
        }
      });
    }
  }

  getStatusText(status: number | undefined): string {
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

  getStatusClass(status: number | undefined): string {
    switch(status) {
      case 0: return 'status-pending';   
      case 1: return 'status-confirmed'; 
      case 2: return 'status-shipping';  
      case 3: return 'status-completed'; 
      case 4: 
      case 5: 
      case 6: 
      case 7: return 'status-canceled';  
      case 8: return 'status-completed';
      default: return 'status-default';
    }
  }

  getProductImage(path?: string): string {
    if (!path) return 'https://placehold.co/150x150?text=No+Image';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `https://localhost:7224/07_Images/Products/${path}`;
  }
}