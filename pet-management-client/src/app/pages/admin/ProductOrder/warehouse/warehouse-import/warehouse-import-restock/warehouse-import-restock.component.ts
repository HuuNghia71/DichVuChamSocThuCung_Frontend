import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DathangService, ReadAllDatHangDTO, ReadDetailDatHangDTO } from '../../../../../../services/ProductOrder_Service/dathang.service';
import { KhohangService } from '../../../../../../services/ProductOrder_Service/khohang.service';
import { AuthService } from '../../../../../../services/auth.service';
import { NotificationComponent } from '../../../../../../shared/components/notification.component';

@Component({
  selector: 'app-warehouse-import-restock',
  standalone: true,
  imports: [CommonModule, FormsModule, NotificationComponent],
  templateUrl: './warehouse-import-restock.html',
  styleUrls: ['./warehouse-import-restock.css']
})
export class WarehouseImportRestockComponent implements OnInit {
  
  // Phát ra true nếu thành công
  @Output() onClose = new EventEmitter<boolean>();
  
  // Giữ ViewChild ở đây để hiển thị thông báo LỖI tại form
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  orders: ReadAllDatHangDTO[] = [];
  keyword: string = '';
  expandedOrderId: number | null = null;
  orderDetails: ReadDetailDatHangDTO[] = [];
  isLoadingDetail: boolean = false;
  importDetails: any = null; 
  selectedOrder: ReadAllDatHangDTO | null = null;

  constructor(
    private datHangService: DathangService,
    private khoHangService: KhohangService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.datHangService.getAll().subscribe(res => {
      this.orders = res.filter(o => o.trangThai === 0 || o.trangThai === 2);
      this.cdr.detectChanges();
    });
  }

  get filteredOrders(): ReadAllDatHangDTO[] {
    if (!this.keyword.trim()) return this.orders;
    const key = this.keyword.toLowerCase();
    return this.orders.filter(o => 
      o.maPhieuDatHang.toString().includes(key) || 
      (o.tenNhaCungCap?.toLowerCase() || '').includes(key)
    );
  }

  toggleDetail(maPhieu: number) {
    if (this.expandedOrderId === maPhieu) {
      this.expandedOrderId = null;
      this.orderDetails = [];
      return;
    }
    this.expandedOrderId = maPhieu;
    this.isLoadingDetail = true;
    this.datHangService.getDetail(maPhieu).subscribe(res => {
      this.orderDetails = res;
      this.isLoadingDetail = false;
      this.cdr.detectChanges();
    });
  }

  startImport(order: ReadAllDatHangDTO) {
    this.selectedOrder = order;
    
    this.datHangService.getDetail(order.maPhieuDatHang).subscribe({
      next: (res) => {
        this.importDetails = res.map(item => {
          const soLuongConLai = item.soLuongDat - (item.soLuongDaNhap || 0);
          return {
            ...item,
            soLuongNhap: soLuongConLai > 0 ? soLuongConLai : 0 
          };
        });
        
           // THÊM DÒNG NÀY VÀO: Ép Angular cập nhật giao diện ngay lập tức
        this.cdr.detectChanges();
      },
      error: () => {
        this.notify?.show('Không thể lấy chi tiết đơn hàng!', 'error');
      }
    });
  }

  confirmImport() {
    if (!this.importDetails || this.importDetails.length === 0) return;
  
    const tenTaiKhoan = this.authService.getUsername() || undefined; 
  
    const dto = {
      maPhieuDatHang: this.selectedOrder!.maPhieuDatHang,
      tenTaiKhoan: tenTaiKhoan,
      maHoatDong: 1,
      danhSachChiTiet: this.importDetails.map((item: any) => ({
        maHangHoa: item.maHangHoa, 
        soLuong: item.soLuongNhap,
        giaNhap: item.donGiaDat 
      }))
    };
  
    this.khoHangService.nhapKhoTuDatHang(dto).subscribe({
      next: (res) => {
        // THÀNH CÔNG: Gửi tín hiệu true về cha để đóng form và báo thành công
        this.onClose.emit(true);
      },
      error: (err) => {
        // LỖI: Hiện thông báo ngay tại trang con, KHÔNG đóng form
        this.notify?.show(err.error?.message || 'Lỗi nhập kho ❌', 'error');
      }
    });
  }

  getImage(path?: string): string {
    return path ? `https://localhost:7224/07_Images/Products/${path}` : 'assets/no-image.png';
  }
}
