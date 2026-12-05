import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhieukhamService, ReadPhieuKhamDTO, ReadDetailPhieuKhamDTO } from '../../../../services/phieukham.service';
import { HealthcareFormComponent } from './healthcare-form/healthcare-form.component';

@Component({
  selector: 'app-healthcare',
  standalone: true,
  imports: [CommonModule, FormsModule, HealthcareFormComponent],
  templateUrl: './healthcare.html',
  styleUrls: ['./healthcare.css']
})
export class HealthcareComponent implements OnInit {
  
  phieuKhams: ReadPhieuKhamDTO[] = [];
  filteredPhieuKhams: ReadPhieuKhamDTO[] = [];
  
  keyword: string = '';
  selectedTrangThai: number = -1;  
  
  fromDate: string = '';
  toDate: string = '';

  isOpenModal: boolean = false;
  modalMode: 'ADD' | 'EDIT' = 'ADD'; // Không dùng VIEW ở form nữa
  selectedPhieu: ReadPhieuKhamDTO | null = null;

  // 👉 QUẢN LÝ DÒNG CHI TIẾT MỞ RỘNG TRONG BẢNG
  expandedPhieuId: number | null = null;
  expandedDetail: ReadDetailPhieuKhamDTO | null = null;
  isLoadingDetail: boolean = false;

  constructor(
    private phieuKhamService: PhieukhamService,
    public cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadPhieuKhams();
  }

  loadPhieuKhams() {
    this.phieuKhamService.getAll().subscribe({
      next: (res) => {
        this.phieuKhams = res;
        this.applyFilter();
      },
      error: (err) => console.error('Lỗi khi tải danh sách phiếu khám:', err)
    });
  }

  applyFilter() {
    let result = [...this.phieuKhams];

    if (this.keyword && this.keyword.trim() !== '') {
      const kw = this.keyword.toLowerCase().trim();
      const rawNumberKw = kw.replace(/[^\d]/g, ''); 

      result = result.filter(item => {
        const tenKh = (item.tenKhachHang || '').toLowerCase();
        const tenPet = (item.tenThuCung || '').toLowerCase();
        const soTien = item.tongTien ? item.tongTien.toString() : ''; 
        
        const isMoneyMatch = rawNumberKw.length > 0 && soTien.includes(rawNumberKw);

        return tenKh.includes(kw) || tenPet.includes(kw) || soTien.includes(kw) || isMoneyMatch;
      });
    }

    if (this.selectedTrangThai !== -1) {
      result = result.filter(item => item.trangThai === this.selectedTrangThai);
    }

    if (this.fromDate && this.toDate) {
      const start = new Date(this.fromDate);
      start.setHours(0, 0, 0, 0); 
      
      const end = new Date(this.toDate);
      end.setHours(23, 59, 59, 999); 

      result = result.filter(item => {
        if (!item.ngayKham) return false;
        const targetTime = new Date(item.ngayKham).getTime();
        return targetTime >= start.getTime() && targetTime <= end.getTime();
      });
    }

    this.filteredPhieuKhams = result;
    // Đóng dòng mở rộng nếu lọc lại
    this.expandedPhieuId = null; 
    this.expandedDetail = null;
    this.cdr.detectChanges(); 
  }

  resetFilter() {
    this.keyword = '';
    this.selectedTrangThai = -1;
    this.fromDate = '';
    this.toDate = '';
    this.applyFilter();
  }

  // 👉 HÀM MỞ/ĐÓNG CHI TIẾT NGAY TRONG BẢNG
  toggleDetail(item: ReadPhieuKhamDTO) {
    // Nếu bấm lại chính dòng đang mở -> Đóng nó lại
    if (this.expandedPhieuId === item.maPhieuKham) {
      this.expandedPhieuId = null;
      this.expandedDetail = null;
      return;
    }

    // Mở dòng mới, gọi API lấy full data
    this.isLoadingDetail = true;
    this.expandedPhieuId = item.maPhieuKham;
    this.expandedDetail = null;
    this.cdr.detectChanges();

    this.phieuKhamService.getById(item.maPhieuKham).subscribe({
      next: (res) => {
        this.expandedDetail = res;
        this.isLoadingDetail = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Lỗi lấy chi tiết:", err);
        this.isLoadingDetail = false;
        this.cdr.detectChanges();
      }
    });
  }

  openAddDrawer() {
    this.selectedPhieu = null;
    this.modalMode = 'ADD';
    this.isOpenModal = true;
  }

  openEditDrawer(item: ReadPhieuKhamDTO) {
    this.selectedPhieu = { ...item };
    this.modalMode = 'EDIT';
    this.isOpenModal = true;
  }

  handleSuccess(message: string) {
    alert(message);
    this.isOpenModal = false;
    this.loadPhieuKhams();
  }
  
  handleError(message: string) {
    alert(message);
  }

  closeModal() {
    this.isOpenModal = false;
  }

  deletePhieuKham(maPhieuKham: number) {
    if (confirm(`Bạn có chắc chắn muốn xóa phiếu khám #${maPhieuKham} này không?`)) {
      this.phieuKhamService.delete(maPhieuKham).subscribe({
        next: () => {
          alert('Xóa phiếu khám thành công!');
          this.loadPhieuKhams(); 
        },
        error: (err) => {
          const msg = err.error?.message || err.error?.Message || 'Lỗi hệ thống';
          alert('Không thể xóa phiếu khám: ' + msg);
        }
      });
    }
  }
}