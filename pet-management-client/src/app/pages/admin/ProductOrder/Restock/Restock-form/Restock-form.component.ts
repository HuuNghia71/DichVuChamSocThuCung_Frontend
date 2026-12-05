// 1. IMPORT THÊM ChangeDetectorRef Ở ĐÂY
import { Component, EventEmitter, OnInit, Output, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DathangService, ReadHangHoa_DatHangDTO } from '../../../../../services/ProductOrder_Service/dathang.service';

@Component({
  selector: 'app-restock-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './Restock-form.html',
  styleUrls: ['./Restock-form.css']
})
export class RestockFormComponent implements OnInit {
  
  @Output() onClose = new EventEmitter<void>();
  @Output() onNext = new EventEmitter<ReadHangHoa_DatHangDTO[]>();

  products: ReadHangHoa_DatHangDTO[] = [];
  keyword: string = '';

  // 2. KHAI BÁO ChangeDetectorRef VÀO CONSTRUCTOR
  constructor(
    private service: DathangService,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.service.getHangHoaForOrder().subscribe({
      next: (res) => {
        // Khởi tạo mặc định số lượng đặt = 0
        this.products = res.map(p => ({ ...p, soLuongDat: 0 }));
        
        // 3. ÉP ANGULAR PHẢI VẼ LẠI GIAO DIỆN NGAY LẬP TỨC THAY VÌ CHỜ ĐỢI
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
    const selectedItems = this.products.filter(p => p.soLuongDat && p.soLuongDat > 0);
    
    if (selectedItems.length === 0) {
      alert('Vui lòng nhập số lượng cho ít nhất 1 mặt hàng!');
      return;
    }
    
    this.onNext.emit(selectedItems); 
  }

}

