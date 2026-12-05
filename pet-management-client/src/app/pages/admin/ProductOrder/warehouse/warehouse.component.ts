import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KhohangService, ReadHangHoaKhoDTO } from '../../../../services/ProductOrder_Service/khohang.service';
import { NhacungcapService, NhaCungCap } from '../../../../services/ProductOrder_Service/nhacungcap.service'; 
import { HanghoaService, LoaiHangHoa } from '../../../../services/ProductOrder_Service/hanghoa.service'; 
import { HttpParams } from '@angular/common/http';
import { WarehouseImportComponent } from './warehouse-import/warehouse-import.component';
import { WarehouseExportComponent } from './warehouse-export/warehouse-export.component';

@Component({
  selector: 'app-warehouse',
  standalone: true,
  imports: [CommonModule, FormsModule, WarehouseImportComponent, WarehouseExportComponent],
  templateUrl: './warehouse.html',
  styleUrls: ['./warehouse.css']
})
export class WarehouseComponent implements OnInit {
  
  khoHangs: ReadHangHoaKhoDTO[] = [];
  keyword: string = '';
  
  showImport = false;
  showExport = false; 

  // 👉 THÊM BIẾN LỌC
  maNhaCungCap: string = '';
  maLoaiHang: string = ''; 
  trangThai: number = -1;

  // 👉 DỮ LIỆU ĐỂ BIND LÊN SELECT
  nhaCungCaps: NhaCungCap[] = [];
  loaiHangs: LoaiHangHoa[] = []; // Chứa tên các loại hàng

  constructor(
    private service: KhohangService,
    private nccService: NhacungcapService, 
    private hanghoaService: HanghoaService,
    public cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.loadNhaCungCaps();
    this.loadLoaiHangs(); // Gọi hàm này
    this.loadData();
  }

  // 👉 1. HÀM BỊ THIẾU: Load Dropdown Loại Hàng
  loadLoaiHangs() {
    this.hanghoaService.getAllLoaiHang().subscribe({
      next: (res) => this.loaiHangs = res,
      error: (err) => console.error('Lỗi tải danh sách Loại Hàng', err)
    });
  }

  // 👉 2. Load Dropdown NCC
  loadNhaCungCaps() {
    this.nccService.getAll().subscribe({
      next: (res) => this.nhaCungCaps = res,
      error: (err) => console.error('Lỗi tải danh sách NCC', err)
    });
  }

  // Load kho hàng kết hợp API Lọc
  loadData() {
    this.service.locKhoHang(
      this.maNhaCungCap || undefined, 
      this.maLoaiHang || undefined, // Truyền mã loại hàng xuống API
      this.trangThai
    ).subscribe({
      next: (res) => {
        this.khoHangs = res;
        this.cdr.detectChanges(); 
      },
      error: (err) => alert('Lỗi tải danh sách kho hàng')
    });
  }

  // Hàm Reset bộ lọc
  resetFilter() {
    this.maNhaCungCap = '';
    this.maLoaiHang = '';
    this.trangThai = -1;
    this.keyword = '';
    this.loadData();
  }

  // 👉 3. ĐÃ SỬA LẠI: Chỉ còn lọc bằng từ khóa trên Frontend
  get filteredKhoHangs() {
    let result = this.khoHangs;

    // Lọc theo Từ khóa
    if (this.keyword.trim()) {
      const key = this.keyword.toLowerCase();
      result = result.filter(p => 
        (p.tenHang?.toLowerCase() || '').includes(key) ||
        (p.tenNhaCungCap?.toLowerCase() || '').includes(key)
      );
    }

    return result;
  }

  getImage(path?: string): string {
    if (!path) return 'assets/no-image.png'; 
    return `https://localhost:7224/07_Images/Products/${path}`; 
  }

  // ==========================================
  // XỬ LÝ SỰ KIỆN ĐIỀU HƯỚNG NHẬP / XUẤT KHO
  // ==========================================
  onImport(): void {
    this.showImport = true;
    this.showExport = false;
    this.cdr.detectChanges(); 
  }

  closeImport(): void {
    this.showImport = false;
    this.loadData();
  }

  onExport(): void {
    this.showExport = true;
    this.showImport = false;
    this.cdr.detectChanges(); 
  }

  closeExport(): void {
    this.showExport = false;
    this.loadData();
  }
}