import { Component, EventEmitter, OnInit, Output, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationComponent } from '../../../../../../shared/components/notification.component';
import { KhohangService } from '../../../../../../services/ProductOrder_Service/khohang.service';
import { AuthService } from '../../../../../../services/auth.service';

@Component({
  selector: 'app-warehouse-export-form',
  standalone: true,
  imports: [CommonModule, FormsModule, NotificationComponent],
  templateUrl: './warehouse-export-form.html',
  styleUrls: ['./warehouse-export-form.css']
})
export class WarehouseExportFormComponent implements OnInit {
  
  // Phát ra true nếu thành công, false/không có gì nếu chỉ đóng
  @Output() onClose = new EventEmitter<boolean>();
  
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  products: any[] = [];
  keyword: string = '';
  step: number = 1; 
  selectedItems: any[] = []; 
  
  // Mặc định là 4: Xuất bán lẻ
  selectedMaHoatDong: number = 4;

  constructor(
    private khoHangService: KhohangService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.khoHangService.getAll().subscribe({
      next: (res) => {
        this.products = res.map((p: any) => ({ 
          ...p, 
          maHangHoa: p.maHangHoa, 
          soLuongXuat: 0, 
          soLuongLeXuat: 0,
          // Thay p.giaNhap bằng p.giaBan (hoặc tên field giá bán trong DTO của bạn)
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

  nextStep() {
    // Lấy những hàng hóa có Xuất nguyên > 0 HOẶC Xuất lẻ > 0
    this.selectedItems = this.products.filter(p => 
      (p.soLuongXuat && p.soLuongXuat > 0) || 
      (p.soLuongLeXuat && p.soLuongLeXuat > 0)
    );
    
    if (this.selectedItems.length === 0) {
      alert('Vui lòng nhập số lượng (nguyên hoặc lẻ) cho ít nhất 1 mặt hàng!');
      return;
    }

    // Kiểm tra xem số lượng xuất có vượt quá tồn kho không
    for (let item of this.selectedItems) {
      if (item.soLuongXuat > (item.soLuongNguyenTon || 0)) {
        alert(`Sản phẩm ${item.tenHang} vượt quá tồn nguyên trong kho!`);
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

  confirmExport() {
    const tenTaiKhoan = this.authService.getUsername(); 
    
    const dto = {
      tenTaiKhoan: tenTaiKhoan || null, 
      maHoatDong: Number(this.selectedMaHoatDong),
      maPhieuDatHang: null, 
      danhSachChiTiet: this.selectedItems.map((item: any) => ({
        maHangHoa: item.maHangHoa, // Lúc này item đã có maHangHoa từ bước OnInit
        soLuong: Number(item.soLuongXuat) || 0,
        soLuongLe: (Number(item.soLuongLeXuat) > 0) ? Number(item.soLuongLeXuat) : null,
        giaBan: Number(item.giaBanXuat) || 0,
        maCombo: null
      }))
    }; 
    
    this.khoHangService.xuatKho(dto).subscribe({
      next: (res) => {
        this.onClose.emit(true); 
      },
      error: (err) => {
        this.notify?.show(err.error?.message || 'Lỗi xuất kho', 'error');
      }
    });
  }
}