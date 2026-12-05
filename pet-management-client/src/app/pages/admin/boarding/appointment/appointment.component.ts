import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatlichService, ReadDatLichDTO } from '../../../../services/datlich.service';
import { CustomerService } from '../../../../services/customer.service';
import { AppointmentFormComponent } from './appointment-form/appointment-form.component';
import { AppointmentFormListboardingComponent } from './appointment-form-listboarding/appointment-form-listboarding.component';
import { AppointmentFormHealthcareComponent } from './appointment-form-healthcare/appointment-form-healthcare.component';

@Component({
  selector: 'app-appointment',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    AppointmentFormComponent, 
    AppointmentFormListboardingComponent, 
    AppointmentFormHealthcareComponent
  ],
  templateUrl: './appointment.html',
  styleUrls: ['./appointment.css']
})
export class AppointmentComponent implements OnInit {
  
  appointments: ReadDatLichDTO[] = [];
  filteredAppointments: ReadDatLichDTO[] = [];
  
  customerNames: { [maKh: string]: string } = {};
  petNames: { [maPet: string]: string } = {};

  // 👉 BỘ LỌC
  keyword: string = '';
  selectedLoaiDichVu: string = ''; 
  selectedTrangThai: number = -1;  
  
  // 👉 BỘ LỌC NGÀY THÁNG
  filterDateType: string = ''; // 'ngaydat' hoặc 'ngayhen'
  fromDate: string = '';
  toDate: string = '';

  showEditDrawer = false;
  selectedAppointment: ReadDatLichDTO | null = null;
  showBoardingDrawer = false;
  showHealthcareDrawer = false;

  constructor(
    private datlichService: DatlichService,
    private customerService: CustomerService,
    public cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadAppointments();
  }

  showNote(ghiChu?: string) {
    if (ghiChu) {
      alert('📝 Nội dung ghi chú:\n' + ghiChu);
    }
  }

  loadAppointments() {
    this.datlichService.getAllDatLich().subscribe({
      next: (res) => {
        this.appointments = res;
        this.filteredAppointments = [...res];
        this.loadCustomerAndPetInfo();
      },
      error: (err) => console.error('Lỗi khi tải danh sách lịch hẹn:', err)
    });
  }

  loadCustomerAndPetInfo() {
    this.customerService.getAll().subscribe({
      next: (customers) => {
        customers.forEach(kh => {
          if (kh.maKhachHang) {
            this.customerNames[kh.maKhachHang] = kh.tenKhachHang || kh.maKhachHang;
          }
          this.customerService.getDetail(kh.maKhachHang).subscribe({
            next: (detail) => {
              if (detail && detail.thuCungs) {
                detail.thuCungs.forEach(pet => {
                  if (pet.maThuCung) {
                    this.petNames[pet.maThuCung] = pet.tenThuCung || pet.maThuCung;
                  }
                });
              }
              this.applyFilter();
              this.cdr.detectChanges();
            }
          });
        });
      },
      error: (err) => console.error('Lỗi khi tải thông tin khách hàng:', err)
    });
  }

  getCustomerName(maKh?: string): string {
    if (!maKh) return '---';
    return this.customerNames[maKh] || maKh;
  }

  getPetName(maPet?: string): string {
    if (!maPet) return '---';
    return this.petNames[maPet] || maPet;
  }

  // 👉 HÀM ÁP DỤNG TẤT CẢ BỘ LỌC
  applyFilter() {
    let result = [...this.appointments];

    // 1. Lọc theo từ khóa (Mã lịch, Tên KH, Tên Pet, Ghi chú)
    if (this.keyword && this.keyword.trim() !== '') {
      const kw = this.keyword.toLowerCase().trim();
      result = result.filter(item => {
        const maLich = item.maDatLich.toString();
        const tenKh = this.getCustomerName(item.maKhachHang).toLowerCase();
        const tenPet = this.getPetName(item.maThuCung).toLowerCase();
        const ghiChu = (item.ghiChu || '').toLowerCase();

        return maLich.includes(kw) || tenKh.includes(kw) || tenPet.includes(kw) || ghiChu.includes(kw);
      });
    }

    // 2. Lọc theo Loại dịch vụ
    if (this.selectedLoaiDichVu !== '') {
      const loai = Number(this.selectedLoaiDichVu);
      result = result.filter(item => item.loaiDichVu === loai);
    }

    // 3. Lọc theo Trạng thái
    if (this.selectedTrangThai !== -1) {
      result = result.filter(item => item.trangThai === this.selectedTrangThai);
    }

    // 👉 4. Lọc theo Khoảng thời gian (Ngày đặt hoặc Ngày hẹn)
    if (this.filterDateType !== '' && this.fromDate && this.toDate) {
      const start = new Date(this.fromDate);
      start.setHours(0, 0, 0, 0); 
      
      const end = new Date(this.toDate);
      end.setHours(23, 59, 59, 999); 

      result = result.filter(item => {
        const targetDateStr = this.filterDateType === 'ngaydat' ? item.ngayDat : item.ngayHen;
        if (!targetDateStr) return false;
        
        const targetTime = new Date(targetDateStr).getTime();
        return targetTime >= start.getTime() && targetTime <= end.getTime();
      });
    }

    this.filteredAppointments = result;
  }

  // 👉 LÀM MỚI TẤT CẢ BỘ LỌC
  resetFilter() {
    this.keyword = '';
    this.selectedLoaiDichVu = '';
    this.selectedTrangThai = -1;
    this.filterDateType = '';
    this.fromDate = '';
    this.toDate = '';
    this.applyFilter();
  }

  openEditDrawer(item: ReadDatLichDTO) {
    this.selectedAppointment = item;
    this.showEditDrawer = true;
  }

  closeEditDrawer() {
    this.showEditDrawer = false;
    if (!this.showBoardingDrawer && !this.showHealthcareDrawer) {
      this.selectedAppointment = null;
    }
  }

  onSaveSuccess() {
    this.loadAppointments();
    this.showEditDrawer = false;
    this.showBoardingDrawer = false;
    this.showHealthcareDrawer = false;
    this.selectedAppointment = null;
  }

  deleteAppointment(maDatLich: number) {
    if (confirm(`Bạn có chắc chắn muốn xóa lịch hẹn #${maDatLich} này không?`)) {
      this.datlichService.xoaDatLich(maDatLich).subscribe({
        next: () => {
          alert('Xóa lịch hẹn thành công!');
          this.loadAppointments();
        },
        error: (err) => {
          const msg = err.error?.message || err.error?.Message || 'Lỗi hệ thống';
          alert('Không thể xóa lịch hẹn: ' + msg);
        }
      });
    }
  }
}