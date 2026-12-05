import { Component, EventEmitter, Output, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhieukhamService } from '../../../../../services/phieukham.service';
import { DatlichService, ReadDatLichDTO } from '../../../../../services/datlich.service'; // 👉 Import thêm DatlichService
import { CustomerService } from '../../../../../services/customer.service';

@Component({
  selector: 'app-appointment-form-healthcare',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './appointment-form-healthcare.html',
  styleUrls: ['./appointment-form-healthcare.css']
})
export class AppointmentFormHealthcareComponent implements OnInit {
  @Input() appointmentData: ReadDatLichDTO | null = null;
  @Input() isOpenModal: boolean = false;
  
  @Output() onClose = new EventEmitter();
  @Output() onSuccess = new EventEmitter<string>();
  @Output() onError = new EventEmitter<string>();

  formData: any = {};
  isSaving = false;

  constructor(
    private service: PhieukhamService,
    private datlichService: DatlichService, // 👉 Inject DatlichService
    private customerService: CustomerService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.resetForm();

    if (this.appointmentData) {
      this.formData.maDatLich = this.appointmentData.maDatLich;
      this.formData.maKhachHang = this.appointmentData.maKhachHang;
      this.formData.maThuCung = this.appointmentData.maThuCung;
      this.formData.trieuChung = this.appointmentData.ghiChu || ''; 

      if (this.appointmentData.maKhachHang) {
        this.customerService.getDetail(this.appointmentData.maKhachHang).subscribe({
          next: (kh: any) => {
            if (kh) {
              this.formData.tenKhachHang = kh.tenKhachHang;
              this.formData.soDienThoai = kh.soDienThoai;

              if (this.formData.maThuCung && kh.thuCungs) {
                const matchedPet = kh.thuCungs.find((p: any) => p.maThuCung === this.formData.maThuCung);
                if (matchedPet) {
                  this.formData.tenThuCung = matchedPet.tenThuCung;
                }
              }
              this.cdr.detectChanges();
            }
          },
          error: (err) => console.error('Lỗi khi tải thông tin khách hàng từ lịch hẹn khám:', err)
        });
      }
    }
  }

  resetForm() {
    this.formData = {
      maDatLich: null,
      maKhachHang: null,
      maThuCung: null,
      tenKhachHang: '',
      soDienThoai: '',
      tenThuCung: '',
      nhietDo: null,
      trieuChung: '',
      ketLuanDoan: '',
      tongTien: 0,
      trangThai: 0
    };
  }

  checkTrangThai() {
    const hasNhietDo = this.formData.nhietDo !== null && this.formData.nhietDo !== undefined && this.formData.nhietDo.toString().trim() !== '';
    const hasTrieuChung = this.formData.trieuChung && this.formData.trieuChung.trim() !== '';
    const hasKetLuan = this.formData.ketLuanDoan && this.formData.ketLuanDoan.trim() !== '';

    if (hasNhietDo || hasTrieuChung || hasKetLuan) {
      this.formData.trangThai = 1;
    } else {
      this.formData.trangThai = 0;
    }
  }

  close() {
    this.onClose.emit();
  }

  private getUsernameFromToken(): string {
    try {
      const token = localStorage.getItem('token'); 
      if (!token) return '';
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      
      return decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] 
          || decoded.unique_name 
          || decoded.name 
          || decoded.username 
          || '';
    } catch (e) {
      console.error('Không thể giải mã token', e);
      return '';
    }
  }

  save() {
    if (this.isSaving) return;
      
    if (!this.formData.tenKhachHang || !this.formData.tenThuCung) {
      this.onError.emit('Vui lòng nhập đầy đủ tên Khách hàng và Thú cưng ❌');
      return;
    }

    this.isSaving = true;

    const dto: any = { 
      maDatLich: this.formData.maDatLich,
      maKhachHang: this.formData.maKhachHang, 
      maThuCung: this.formData.maThuCung,     
      tenKhachHang: this.formData.tenKhachHang,
      soDienThoai: this.formData.soDienThoai,
      tenThuCung: this.formData.tenThuCung,
      nhietDo: this.formData.nhietDo,
      trieuChung: this.formData.trieuChung,
      ketLuanDoan: this.formData.ketLuanDoan,
      tongTien: this.formData.tongTien,
      trangThai: this.formData.trangThai,
      tenTaiKhoan: this.getUsernameFromToken() 
    };

    // 1. Tạo phiếu khám
    this.service.create(dto).subscribe({
      next: () => {
        // 2. 👉 NẾU CÓ MÃ ĐẶT LỊCH THÌ TỰ ĐỘNG CẬP NHẬT TRẠNG THÁI LỊCH HẸN THÀNH 1 (ĐÃ XÁC NHẬN)
        if (this.formData.maDatLich && this.appointmentData) {
          const updateDatLichReq = {
            ngayHen: this.appointmentData.ngayHen,
            ghiChu: this.appointmentData.ghiChu,
            trangThai: 1 // Đã xác nhận
          };
          this.datlichService.capNhatDatLich(this.formData.maDatLich, updateDatLichReq).subscribe();
        }

        this.onSuccess.emit('Tạo phiếu khám và xác nhận lịch hẹn thành công 🎉');
        this.close();
      },
      error: (err) => {
        this.isSaving = false;
        this.onError.emit(err.error?.message || 'Thao tác thất bại ❌');
        this.cdr.detectChanges();
      }
    });
  }
}