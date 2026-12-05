import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KhohangService, ReadPhieuThayDoiKhoDTO } from '../../../../../services/ProductOrder_Service/khohang.service';
import { WarehouseImportRestockComponent } from './warehouse-import-restock/warehouse-import-restock.component';
import { NotificationComponent } from '../../../../../shared/components/notification.component';
import { WarehouseImportLogicComponent } from './warehouse-import-logic/warehouse-import-logic.component'; 

@Component({
  selector: 'app-warehouse-import',
  standalone: true,
  imports: [CommonModule, FormsModule, WarehouseImportRestockComponent, WarehouseImportLogicComponent, NotificationComponent],
  templateUrl: './warehouse-import.html',
  styleUrls: ['./warehouse-import.css']
})
export class WarehouseImportComponent implements OnInit {

  @Output() onClose = new EventEmitter<void>();
  
  // Điều khiển Notification của cấp cha
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  phieuNhaps: ReadPhieuThayDoiKhoDTO[] = [];
  keyword: string = '';
  
  showRestockForm = false; 
  showImportLogicForm = false; 

  // 👉 CÁC BIẾN BỘ LỌC MỚI
  tuNgay: string = '';
  denNgay: string = '';
  maHoatDong: number = -1; // -1: Tất cả, 1: Nhập theo đơn, 2: Nhập lẻ
  trangThai: number = -1;  // -1: Tất cả, 0: Đủ/Hoàn tất, 1: Lệch

  constructor(
    private service: KhohangService,
    public cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  // 👉 ĐÃ TÍCH HỢP HÀM LỌC CHUẨN (Dùng đúng hàm locPhieuNhapKho đã tạo ở service)
  load(): void {
    this.service.locPhieuNhapKho(
      this.maHoatDong,
      this.tuNgay || undefined,
      this.denNgay || undefined,
      this.trangThai
    ).subscribe({
      next: (res) => {
        this.phieuNhaps = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        // Fallback an toàn: Nếu API lọc lỗi thì tự động gọi lại getAll cũ để không bị chết trang
        this.service.getDanhSachNhapKho().subscribe(fallback => {
          this.phieuNhaps = fallback;
          this.cdr.detectChanges();
        });
      }
    });
  }

  // 👉 HÀM LÀM MỚI BỘ LỌC
  resetFilter() {
    this.tuNgay = '';
    this.denNgay = '';
    this.maHoatDong = -1;
    this.trangThai = -1;
    this.keyword = '';
    this.load();
  }

  openRestockForm() {
    this.showRestockForm = true;
    this.showImportLogicForm = false;
  }

  // Nhận tín hiệu true/false từ component con ($event)
  closeRestockForm(isSuccess: any = false) {
    this.showRestockForm = false;
    this.load();
    
    // Nếu thành công thì hiện thông báo
    if (isSuccess === true) {
      setTimeout(() => {
        this.notify?.show('Nhập kho theo đơn thành công 🎉', 'success');
        this.cdr.detectChanges(); 
      }, 300);
    }
  }

  openImportLogicForm() {
    this.showImportLogicForm = true;
    this.showRestockForm = false; 
  }

  // Nhận tín hiệu true/false từ component con ($event)
  closeImportLogicForm(isSuccess: any = false) {
    this.showImportLogicForm = false;
    this.load();
    
    // Nếu thành công thì hiện thông báo
    if (isSuccess === true) {
      setTimeout(() => {
        this.notify?.show('Nhập kho lẻ thành công 🎉', 'success');
        this.cdr.detectChanges(); 
      }, 300);
    }
  }

  closeForm() {
    this.onClose.emit();
  }

  get filteredPhieuNhaps(): ReadPhieuThayDoiKhoDTO[] {
    if (!this.keyword.trim()) return this.phieuNhaps;
    
    const key = this.keyword.toLowerCase().trim();
    // Loại bỏ dấu phẩy, dấu chấm, khoảng trắng và chữ 'đ' để tìm đúng số tiền thuần túy
    const numberKey = key.replace(/[,.đ\s]/g, '');

    return this.phieuNhaps.filter(p => 
      // 1. Tìm theo Mã phiếu
      p.maPhieuTdk.toString().includes(key) ||
      // 2. Tìm theo Tên hoạt động
      (p.tenHoatDong?.toLowerCase() || '').includes(key) ||
      // 👉 3. Tìm theo Tài khoản nhập
      (p.tenTaiKhoan?.toLowerCase() || '').includes(key) ||
      // 👉 4. Tìm theo Số tiền vốn
      (p.tongTien != null && numberKey !== '' && p.tongTien.toString().includes(numberKey))
    );
  }

  expandedPhieuId: number | null = null;
  chiTietThayDoi: any[] = []; 
  isLoadingDetail: boolean = false;

  toggleDetail(phieu: ReadPhieuThayDoiKhoDTO) {
    if (this.expandedPhieuId === phieu.maPhieuTdk) {
      this.expandedPhieuId = null;
      this.chiTietThayDoi = [];
      return;
    }

    this.expandedPhieuId = phieu.maPhieuTdk;
    this.isLoadingDetail = true;

    this.service.getChiTietThayDoi(phieu.maPhieuTdk).subscribe({
      next: (res) => {
        this.chiTietThayDoi = res;
        this.isLoadingDetail = false;
        this.cdr.detectChanges();
      },
      error: () => {
        alert('Không thể tải chi tiết phiếu!');
        this.isLoadingDetail = false;
      }
    });
  }

  getImage(path?: string): string {
    return path ? `https://localhost:7224/07_Images/Products/${path}` : 'assets/no-image.png';
  }
}