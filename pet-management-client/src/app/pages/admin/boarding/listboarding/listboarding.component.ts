import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { PhieuguiService, PhieuGuiDTO } from '../../../../services/phieugui.service'; 
import { ListboardingFormComponent } from './listboarding-form/listboarding-form.component';
import { NotificationComponent } from '../../../../shared/components/notification.component';

@Component({
  selector: 'app-listboarding',
  standalone: true,
  imports: [CommonModule, FormsModule, ListboardingFormComponent, NotificationComponent],
  templateUrl: './listboarding.html',
  styleUrls: ['./listboarding.css']
})
export class ListboardingComponent implements OnInit {
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  listPhieu: PhieuGuiDTO[] = [];
  originalList: PhieuGuiDTO[] = []; // 👉 Backup danh sách gốc để Frontend tự tìm kiếm

  keyword: string = '';
  isOpenModal: boolean = false;

  filterType: string = 'all'; 
  fromDate: string = '';
  toDate: string = '';

  selectedPhieu: any = null;
  deleteId: number | null = null;
  private routerSub!: Subscription;

  constructor(
    private phieuGuiService: PhieuguiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();

    this.routerSub = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy(): void {
    if (this.routerSub) {
      this.routerSub.unsubscribe();
    }
  }

  loadData() {
    this.phieuGuiService.getAll().subscribe({
      next: (res: PhieuGuiDTO[]) => {
        this.listPhieu = res;
        this.originalList = [...res]; // 👉 Lưu lại bản sao
        this.cdr.detectChanges(); 
      },
      error: (err: any) => {
        console.error('Lỗi khi tải dữ liệu:', err);
        this.notify?.show(err.error?.message || 'Không thể tải danh sách phiếu gửi', 'error');
      }
    });
  }

  // 👉 SỬA LẠI HÀM SEARCH ĐỂ TỰ LỌC FRONTEND (Hỗ trợ tìm luôn Mã đặt lịch)
  onSearch() {
    if (this.keyword.trim()) {
      const kw = this.keyword.toLowerCase().trim();
      
      this.listPhieu = this.originalList.filter(item => 
        item.maPhieuGui?.toString().includes(kw) ||
        item.maDatLich?.toString().includes(kw) || // TÌM MÃ ĐẶT LỊCH TẠI ĐÂY
        item.tenKhachHang?.toLowerCase().includes(kw) ||
        item.soDienThoai?.includes(kw) ||
        item.tenThuCung?.toLowerCase().includes(kw)
      );
    } else {
      // Nếu xóa rỗng ô tìm kiếm thì trả lại list ban đầu
      this.listPhieu = [...this.originalList];
    }
    this.cdr.detectChanges();
  }

  onFilter() {
    if (this.filterType === 'all') {
      this.loadData();
      return;
    }

    const statusValue = Number(this.filterType);
    if (!isNaN(statusValue) && statusValue > 0) {
      this.phieuGuiService.filterByStatus(statusValue).subscribe({
        next: res => {
          this.listPhieu = res;
          this.cdr.detectChanges();
        },
        error: () => this.notify?.show('Lỗi lọc trạng thái', 'error')
      });
      return;
    }

    if (!this.fromDate || !this.toDate) {
      this.notify?.show('Vui lòng chọn đầy đủ Từ ngày và Đến ngày 📅', 'error');
      return;
    }
  
    const request =
      this.filterType === 'ngaygui'
        ? this.phieuGuiService.filterByNgayGui(this.fromDate, this.toDate)
        : this.phieuGuiService.filterByNgayNhan(this.fromDate, this.toDate);
  
    request.subscribe({
      next: res => {
        this.listPhieu = res;
        this.cdr.detectChanges();
      },
      error: () => this.notify?.show('Lỗi lọc ngày', 'error')
    });
  }

  openAdd() {
    this.selectedPhieu = null;
    this.isOpenModal = true;
  }

  openEdit(item: PhieuGuiDTO) {
    this.selectedPhieu = { ...item };
    this.isOpenModal = true;
  }

  handleSuccess(msg: any) {
    const message = typeof msg === 'string' ? msg : 'Thao tác thành công 🎉';
    this.notify.show(message, 'success');
    this.isOpenModal = false;
    this.loadData();
  }

  handleError(msg: string) {
    this.notify.show(msg, 'error');
  }

  deletePhieu(id: number) {
    this.deleteId = id;
    this.notify.confirm('Bạn có chắc muốn xóa phiếu gửi này? ⚠️');
  }

  handleConfirm(result: boolean) {
    if (!result || !this.deleteId) return;
    this.phieuGuiService.xoaPhieu(this.deleteId).subscribe({
      next: () => {
        this.notify.show('Xóa phiếu gửi thành công', 'delete');
        this.deleteId = null;
        this.loadData();
      },
      error: (err: any) => {
        this.notify.show(err.error?.message || 'Lỗi khi xóa phiếu gửi', 'error');
        this.deleteId = null;
      }
    });
  }

  closeModal() { 
    this.isOpenModal = false; 
  }

  hoanThanhPhieu(item: any) {
    if (confirm(`Bạn có chắc muốn hoàn thành phiếu gửi #${item.maPhieuGui} không?`)) {
      this.phieuGuiService.hoanThanhPhieu(item.maPhieuGui).subscribe({
        next: (res) => {
          alert('Hoàn thành phiếu gửi thành công!');
          this.loadData(); // Hàm tải lại danh sách phiếu của bạn
        },
        error: (err) => {
          alert(err.error || 'Có lỗi xảy ra khi hoàn thành phiếu!');
        }
      });
    }
  }
}