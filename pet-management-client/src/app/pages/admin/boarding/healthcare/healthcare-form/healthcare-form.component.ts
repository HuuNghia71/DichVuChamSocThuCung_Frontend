import { Component, EventEmitter, Output, Input, OnChanges, SimpleChanges, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhieukhamService, CreatePhieuKhamDTO, UpdatePhieuKhamDTO } from '../../../../../services/phieukham.service';
import { ListboardingCustomerFormComponent } from '../../listboarding/listboarding-customer-form/listboarding-customer-form.component';

@Component({
  selector: 'app-healthcare-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ListboardingCustomerFormComponent],
  templateUrl: './healthcare-form.html',
  styleUrls: ['./healthcare-form.css']
})
export class HealthcareFormComponent implements OnChanges, OnInit {
  @Input() data: any; 
  @Input() isOpenModal: boolean = false;
  @Input() mode: 'ADD' | 'EDIT' | 'VIEW' = 'ADD';

  @Output() onClose = new EventEmitter();
  @Output() onSuccess = new EventEmitter<string>();
  @Output() onError = new EventEmitter<string>();

  formData: any = {};
  isSaving = false;

  get isView() { return this.mode === 'VIEW'; }
  get isEdit() { return this.mode === 'EDIT'; }
  get isAdd() { return this.mode === 'ADD'; }

  constructor(
    private service: PhieukhamService,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit() {
    if (this.isAdd) {
      this.resetForm();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data'] && this.isOpenModal) {
      if (this.data && this.data.maPhieuKham && (this.isEdit || this.isView)) {
        this.service.getById(this.data.maPhieuKham).subscribe({
          next: (detail) => {
            this.formData = { ...detail };
            this.cdr.detectChanges(); 
          },
          error: (err) => console.error("Lỗi tải chi tiết:", err)
        });
      } else {
        this.resetForm();
        this.cdr.detectChanges();
      }
    }
  }

  resetForm() {
    this.formData = {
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
    if (this.isView) return; 

    const hasNhietDo = this.formData.nhietDo !== null && this.formData.nhietDo !== undefined && this.formData.nhietDo.toString().trim() !== '';
    const hasTrieuChung = this.formData.trieuChung && this.formData.trieuChung.trim() !== '';
    const hasKetLuan = this.formData.ketLuanDoan && this.formData.ketLuanDoan.trim() !== '';

    if (hasNhietDo || hasTrieuChung || hasKetLuan) {
      this.formData.trangThai = 1;
    } else {
      this.formData.trangThai = 0;
    }
  }

  handleSelectCustomer(c: any) {
    this.formData.tenKhachHang = c.tenKhachHang;
    this.formData.soDienThoai = c.soDienThoai;
    this.formData.maKhachHang = c.maKhachHang;
    this.cdr.detectChanges();
  }

  selectPet(p: any) {
    this.formData.tenThuCung = p.tenThuCung;
    this.formData.maThuCung = p.maThuCung;
    this.cdr.detectChanges();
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
    if (this.isSaving || this.isView) return;
      
    // Đã gỡ bỏ điều kiện bắt buộc lấy Mã hệ thống, chỉ cần có nhập Tên là được
    if (!this.formData.tenKhachHang || !this.formData.tenThuCung) {
      this.onError.emit('Vui lòng nhập đầy đủ tên Khách hàng và Thú cưng ❌');
      return;
    }

    this.isSaving = true;

    if (this.isEdit) {
      // ================= CẬP NHẬT PHIẾU KHÁM =================
      const dto: UpdatePhieuKhamDTO = {
        nhietDo: this.formData.nhietDo,
        trieuChung: this.formData.trieuChung,
        ketLuanDoan: this.formData.ketLuanDoan,
        tongTien: this.formData.tongTien,
        trangThai: Number(this.formData.trangThai),
        maThanhToan: this.formData.maThanhToan
      };
      
      this.service.update(this.formData.maPhieuKham, dto).subscribe({
        next: () => {
          this.onSuccess.emit('Cập nhật phiếu khám thành công 🎉');
          this.finish();
        },
        error: (err) => this.handleError(err)
      });

    } else if (this.isAdd) {
        // ================= TẠO MỚI PHIẾU KHÁM =================
        const dto: any = { 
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
  
        this.service.create(dto).subscribe({
          next: () => {
            this.onSuccess.emit('Thêm phiếu khám mới thành công 🎉');
            this.finish();
          },
          error: (err) => this.handleError(err)
        });
    }
  }

  private finish() {
    this.isSaving = false;
    this.close();
  }

  private handleError(err: any) {
    this.isSaving = false;
    this.onError.emit(err.error?.message || 'Thao tác thất bại ❌');
  }
}