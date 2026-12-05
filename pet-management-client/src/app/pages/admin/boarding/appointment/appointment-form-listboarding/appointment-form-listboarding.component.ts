import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhieuguiService } from '../../../../../services/phieugui.service';
import { DatlichService, ReadDatLichDTO } from '../../../../../services/datlich.service'; // 👉 Import thêm DatlichService
// 👉 Import thêm CustomerService để lấy tên và SĐT
import { CustomerService } from '../../../../../services/customer.service';
import { ListboardingCustomerFormComponent } from '../../listboarding/listboarding-customer-form/listboarding-customer-form.component';

@Component({
  selector: 'app-appointment-form-listboarding',
  standalone: true,
  imports: [CommonModule, FormsModule, ListboardingCustomerFormComponent],
  templateUrl: './appointment-form-listboarding.html',
  styleUrls: ['./appointment-form-listboarding.css']
})
export class AppointmentFormListboardingComponent implements OnInit {
  
  @Input() appointmentData: ReadDatLichDTO | null = null;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSaveSuccess = new EventEmitter<void>();

  isSaving: boolean = false;

  form: any = {
    maPhieuGui: 0,
    maKhachHang: null,
    maDatLich: null,
    maThuCung: null,
    tenKhachHang: '',
    soDienThoai: '',
    tenThuCung: '',
    maChuong: null,
    maCombo: null,
    ngayGui: '',
    ngayNhan: '',
    soslotsudung: 1,
    maTrangThai: 11,
    ghiChu: ''
  };

  cages: any[] = [];
  combos: any[] = [];

  constructor(
    private service: PhieuguiService,
    private customerService: CustomerService, // 👉 Inject CustomerService
    private cdr: ChangeDetectorRef,
    private datlichService: DatlichService
  ) {}

  ngOnInit(): void {
    // Load chuồng & combo
    this.service.getCages().subscribe(res => {
      this.cages = res;
      this.cdr.detectChanges();
    });

    this.service.getCombos().subscribe(res => {
      this.combos = res;
      this.cdr.detectChanges();
    });

    // 👉 TỰ ĐỘNG ĐIỀN DỮ LIỆU TỪ LỊCH HẸN
    if (this.appointmentData) {
      this.form.maDatLich = this.appointmentData.maDatLich;
      this.form.ghiChu = this.appointmentData.ghiChu || '';
      
      // Chuyển đổi ngày hẹn thành ngày gửi
      if (this.appointmentData.ngayHen) {
        const dateObj = new Date(this.appointmentData.ngayHen);
        this.form.ngayGui = dateObj.toISOString().split('T')[0];
      }

      // Lưu mã KH và mã Thú cưng
      this.form.maKhachHang = this.appointmentData.maKhachHang;
      this.form.maThuCung = this.appointmentData.maThuCung;

      // 👉 GỌI API LẤY CHI TIẾT KHÁCH HÀNG ĐỂ LẤY TÊN VÀ SĐT
      if (this.appointmentData.maKhachHang) {
        this.customerService.getDetail(this.appointmentData.maKhachHang).subscribe({
          next: (kh: any) => {
            if (kh) {
              this.form.tenKhachHang = kh.tenKhachHang;
              this.form.soDienThoai = kh.soDienThoai;

              // Lấy tên thú cưng từ danh sách thú cưng của khách hàng này
              if (this.form.maThuCung && kh.thuCungs) {
                const matchedPet = kh.thuCungs.find((p: any) => p.maThuCung === this.form.maThuCung);
                if (matchedPet) {
                  this.form.tenThuCung = matchedPet.tenThuCung;
                }
              }
              // Cập nhật lại giao diện sau khi điền xong
              this.cdr.detectChanges();
            }
          },
          error: (err) => console.error('Lỗi khi tải thông tin khách hàng từ lịch hẹn:', err)
        });
      }
    }
  }

  // ================= PANEL KHÁCH HÀNG BÊN TRÁI (THỦ CÔNG) =================
  handleSelectCustomer(c: any) {
    this.form.tenKhachHang = c.tenKhachHang;
    this.form.soDienThoai = c.soDienThoai;
    this.form.maKhachHang = c.maKhachHang;
    this.cdr.detectChanges();
  }

  selectPet(p: any) {
    this.form.tenThuCung = p.tenThuCung;
    this.form.maThuCung = p.maThuCung;
    this.cdr.detectChanges();
  }

  save() {
    if (!this.form.tenKhachHang || !this.form.soDienThoai) {
      alert("Vui lòng chọn khách hàng (bên trái) ❌");
      return;
    }
    if (!this.form.maChuong) {
      alert("Vui lòng chọn chuồng ❌");
      return;
    }
    if (!this.form.ngayGui || !this.form.ngayNhan) {
      alert("Vui lòng chọn ngày gửi & nhận ❌");
      return;
    }

    this.isSaving = true;

    // 1. Tạo phiếu gửi
    this.service.taoPhieu(this.form).subscribe({
      next: (res: any) => {
        // 2. 👉 TỰ ĐỘNG CẬP NHẬT TRẠNG THÁI LỊCH HẸN THÀNH 1 (ĐÃ XÁC NHẬN)
        if (this.form.maDatLich && this.appointmentData) {
          const updateDatLichReq = {
            ngayHen: this.appointmentData.ngayHen,
            ghiChu: this.appointmentData.ghiChu,
            trangThai: 1 // Đã xác nhận
          };
          this.datlichService.capNhatDatLich(this.form.maDatLich, updateDatLichReq).subscribe();
        }

        alert('Tạo phiếu gửi và xác nhận lịch hẹn thành công 🎉');
        this.onSaveSuccess.emit();
        this.close();
      },
      error: (err) => {
        alert(err.error?.message || "Lỗi tạo phiếu ❌");
        this.isSaving = false;
        this.cdr.detectChanges();
      }
    });
  }

  close() {
    this.onClose.emit();
  }
}