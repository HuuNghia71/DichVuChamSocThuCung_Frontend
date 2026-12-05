import { Component, EventEmitter, OnInit, Output, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DathangService } from '../../../../../../services/ProductOrder_Service/dathang.service';
import { NotificationComponent } from '../../../../../../shared/components/notification.component';
import { KhohangService } from '../../../../../../services/ProductOrder_Service/khohang.service';
import { AuthService } from '../../../../../../services/auth.service';

@Component({
  selector: 'app-warehouse-import-logic',
  standalone: true,
  imports: [CommonModule, FormsModule, NotificationComponent],
  templateUrl: './warehouse-import-logic.html',
  styleUrls: ['./warehouse-import-logic.css']
})
export class WarehouseImportLogicComponent implements OnInit {
  
  // Phát ra true nếu thành công, false/không có gì nếu chỉ đóng
  @Output() onClose = new EventEmitter<boolean>();
  
  // Giữ ViewChild ở đây để hiển thị thông báo LỖI tại form
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  products: any[] = [];
  keyword: string = '';
  step: number = 1; 
  selectedItems: any[] = []; 

  constructor(
    private datHangService: DathangService,
    private khoHangService: KhohangService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.datHangService.getHangHoaForOrder().subscribe({
      next: (res) => {
        this.products = res.map(p => ({ ...p, soLuongNhap: 0 }));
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

  nextStep() {
    this.selectedItems = this.products.filter(p => p.soLuongNhap && p.soLuongNhap > 0);
    if (this.selectedItems.length === 0) {
      alert('Vui lòng nhập số lượng cho ít nhất 1 mặt hàng!');
      return;
    }
    this.step = 2; 
    this.cdr.detectChanges();
  }

  backStep() {
    this.step = 1;
    this.cdr.detectChanges();
  }

  confirmImport() {
    const tenTaiKhoan = this.authService.getUsername() || undefined; 
    
    const dto = {
      maPhieuDatHang: 0,
      tenTaiKhoan: tenTaiKhoan, 
      maHoatDong: 2,
      danhSachChiTiet: this.selectedItems.map((item: any) => ({
        maHangHoa: item.maHangHoa, 
        soLuong: item.soLuongNhap,
        giaNhap: item.giaNhap 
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
}