import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; // 👉 THÊM ChangeDetectorRef
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms';   
import { forkJoin } from 'rxjs';

import { ProductOrderDashboardService, ProductOrderDashboardDTO, ThongKeXuatHangDTO } from '../../../services/ProductOrder_Service/ProductOrderDashboard.service';
import { BoardingDashboardService, BoardingDashboardDTO } from '../../../services/BoardingDashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,                     
  imports: [CommonModule, FormsModule], 
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  tuNgay: string = '';
  denNgay: string = '';
  isLoading: boolean = false;

  // Dữ liệu từ 2 API
  poData: ProductOrderDashboardDTO | null = null;
  boardingData: BoardingDashboardDTO | null = null;

  // Biến phục vụ chức năng Dropdown thống kê xuất kho
  selectedHoatDongXuat: number = -1;
  tongTienXuatHienTai: number = 0;

  constructor(
    private poDashboardService: ProductOrderDashboardService,
    private boardingDashboardService: BoardingDashboardService,
    private cdr: ChangeDetectorRef // 👉 INJECT ChangeDetectorRef VÀO ĐÂY
  ) {}

  ngOnInit() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    
    this.tuNgay = this.formatDate(firstDay);
    this.denNgay = this.formatDate(today);

    this.loadData();
  }

  formatDate(date: Date): string {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  loadData() {
    if (!this.tuNgay || !this.denNgay) {
      alert('Vui lòng chọn đầy đủ ngày bắt đầu và kết thúc!');
      return;
    }

    this.isLoading = true;
    
    forkJoin({
      po: this.poDashboardService.getThongKe(this.tuNgay, this.denNgay),
      boarding: this.boardingDashboardService.getThongKe(this.tuNgay, this.denNgay)
    }).subscribe({
      next: (res) => {
        this.poData = res.po;
        this.boardingData = res.boarding;
        
        this.calculateTongTienXuat(); 
        this.isLoading = false;

        // 👉 ÉP ANGULAR CẬP NHẬT GIAO DIỆN NGAY LẬP TỨC
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error('Lỗi tải dữ liệu dashboard', err);
        alert('Có lỗi xảy ra khi tải dữ liệu thống kê!');
        this.isLoading = false;

        // 👉 Ép cập nhật lại trạng thái loading nếu có lỗi
        this.cdr.detectChanges(); 
      }
    });
  }

  onHoatDongXuatChange() {
    this.calculateTongTienXuat();
  }

  calculateTongTienXuat() {
    if (!this.poData || !this.poData.thongKeXuatHang) {
      this.tongTienXuatHienTai = 0;
      return;
    }

    if (this.selectedHoatDongXuat === -1) {
      this.tongTienXuatHienTai = this.poData.thongKeXuatHang.reduce((sum: number, item: ThongKeXuatHangDTO) => sum + item.tongTienXuat, 0);
    } else {
      const hoatDong = this.poData.thongKeXuatHang.find((x: ThongKeXuatHangDTO) => x.maHoatDong === this.selectedHoatDongXuat);
      this.tongTienXuatHienTai = hoatDong ? hoatDong.tongTienXuat : 0;
    }
  }
} 