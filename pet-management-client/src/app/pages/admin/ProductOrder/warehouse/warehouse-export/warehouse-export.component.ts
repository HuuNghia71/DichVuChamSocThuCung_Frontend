import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KhohangService, ReadPhieuThayDoiKhoDTO } from '../../../../../services/ProductOrder_Service/khohang.service';
import { NotificationComponent } from '../../../../../shared/components/notification.component';
import { WarehouseExportFormComponent } from './warehouse-export-form/warehouse-export-form.component';

@Component({
  selector: 'app-warehouse-export',
  standalone: true,
  imports: [CommonModule, FormsModule, NotificationComponent, WarehouseExportFormComponent],
  templateUrl: './warehouse-export.html',
  styleUrls: ['./warehouse-export.css']
})
export class WarehouseExportComponent implements OnInit {

  @Output() onClose = new EventEmitter<void>();
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  phieuXuats: ReadPhieuThayDoiKhoDTO[] = [];
  keyword: string = '';
  showExportForm = false;

  // 👉 CÁC BIẾN BỘ LỌC
  tuNgay: string = '';
  denNgay: string = '';
  maHoatDong: number = -1; // -1: Tất cả, từ 3 đến 9 là các loại xuất kho
  trangThai: number = -1;  // -1: Tất cả, 0: Hoàn tất/Đủ, 1: Lỗi/Hủy/Lệch

  constructor(
    private service: KhohangService,
    public cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  // 👉 SỬA HÀM LOAD ĐỂ GỌI API LỌC PHIẾU XUẤT KHO
  load(): void {
    this.service.locPhieuXuatKho(
      this.maHoatDong,
      this.tuNgay || undefined,
      this.denNgay || undefined,
      this.trangThai
    ).subscribe({
      next: (res) => {
        this.phieuXuats = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        // Fallback an toàn nếu API lọc lỗi
        this.service.getDanhSachXuatKho().subscribe(fallback => {
          this.phieuXuats = fallback;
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

  closeForm() {
    this.onClose.emit();  
  }

  // 👉 HÀM TÌM KIẾM NHANH (Mã phiếu, Hoạt động, Tài khoản, Số tiền)
  get filteredPhieuXuats(): ReadPhieuThayDoiKhoDTO[] {
    if (!this.keyword.trim()) return this.phieuXuats;
    
    const key = this.keyword.toLowerCase().trim();
    const numberKey = key.replace(/[,.đ\s]/g, '');

    return this.phieuXuats.filter(p => 
      p.maPhieuTdk.toString().includes(key) ||
      (p.tenHoatDong?.toLowerCase() || '').includes(key) ||
      (p.tenTaiKhoan?.toLowerCase() || '').includes(key) ||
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
        this.notify?.show('Không thể tải chi tiết phiếu!', 'error');
        this.isLoadingDetail = false;
        this.cdr.detectChanges();
      }
    });
  }

  getImage(path?: string): string {
    return path ? `https://localhost:7224/07_Images/Products/${path}` : 'assets/no-image.png';
  }

  openExportForm() {
    this.showExportForm = true;
  }

  closeExportForm(isSuccess: any = false) {
    this.showExportForm = false;
    this.load();
    if (isSuccess === true) {
      setTimeout(() => {
        this.notify?.show('Xuất kho thành công 🎉', 'success');
        this.cdr.detectChanges();
      }, 300);
    }
  }
}