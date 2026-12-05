import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PhieuguiService } from '../../../../../services/phieugui.service';
import { ListboardingCustomerFormComponent } from '../listboarding-customer-form/listboarding-customer-form.component';

@Component({
  selector: 'app-listboarding-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ListboardingCustomerFormComponent],
  templateUrl: './listboarding-form.html',
  styleUrls: ['./listboarding-form.css']
})
export class ListboardingFormComponent implements OnInit {

  @Input() data: any = null;
  @Input() isOpenModal: boolean = false;

  @Output() onClose = new EventEmitter<void>();
  @Output() onSuccess = new EventEmitter<string>();
  @Output() onError = new EventEmitter<string>();

  isSaving: boolean = false;

  // ✅ DEFAULT FORM
  form: any = {
    maPhieuGui: 0,
    maKhachHang: null,
    maThuCung: null,
    tenKhachHang: '',
    soDienThoai: '',
    tenThuCung: '',
    maChuong: null, // ❗ sửa từ 1 -> null
    maCombo: null,
    ngayGui: '',
    ngayNhan: '',
    soslotsudung: 1,
    maTrangThai: 11,
    ghiChu: ''
  };

  selectedCustomer: any = null;
  pets: any[] = [];
  cages: any[] = [];
  combos: any[] = [];

  constructor(
    private service: PhieuguiService,
    private cdr: ChangeDetectorRef
  ) {}

  // ================= INIT =================
  ngOnInit(): void {
    this.loadDropdownData();

    // ✅ FIX LOGIC CREATE / EDIT
    if (this.data?.maPhieuGui) {
      // 👉 SỬA
      this.form = {
        ...this.form,
        ...this.data
      };
    } 
    else if (this.data?.maChuong) {
      // 👉 TẠO TỪ CHUỒNG
      this.form.maChuong = this.data.maChuong;
    }
  }

  // ================= LOAD =================
  loadDropdownData() {
    this.service.getCages().subscribe(res => {
      this.cages = res;
      this.cdr.detectChanges();
    });

    this.service.getCombos().subscribe(res => {
      this.combos = res;
      this.cdr.detectChanges();
    });
  }

  // ================= CUSTOMER =================
  handleSelectCustomer(c: any) {
    this.selectedCustomer = c;

    this.form.tenKhachHang = c.tenKhachHang;
    this.form.soDienThoai = c.soDienThoai;
    this.form.maKhachHang = c.maKhachHang;

    this.pets = c.danhSachThuCung || [];
    this.cdr.detectChanges();
  }

  selectPet(p: any) {
    this.form.tenThuCung = p.tenThuCung;
    this.form.maThuCung = p.maThuCung;
    this.cdr.detectChanges();
  }

  // ================= SAVE =================
  save() {

    // ✅ VALIDATE
    if (!this.form.tenKhachHang || !this.form.soDienThoai) {
      this.onError.emit("Vui lòng nhập đủ thông tin khách hàng ❌");
      return;
    }

    if (!this.form.maChuong) {
      this.onError.emit("Vui lòng chọn chuồng ❌");
      return;
    }

    if (!this.form.ngayGui || !this.form.ngayNhan) {
      this.onError.emit("Vui lòng chọn ngày gửi & nhận ❌");
      return;
    }

    this.isSaving = true;

    // 👉 DEBUG (nên giữ)
    console.log("DATA SEND:", this.form);

    // ✅ FIX CREATE / EDIT
    if (this.data?.maPhieuGui) {
      // 👉 SỬA
      this.service.suaPhieu(this.form).subscribe({
        next: (res: any) => {
          const msg = typeof res === 'string' ? res : (res.message || 'Cập nhật thành công 🎉');
          this.onSuccess.emit(msg);
        },
        error: (err) => this.onError.emit(err.error?.message || "Lỗi cập nhật ❌"),
        complete: () => this.isSaving = false
      });
    } else {
      // 👉 TẠO
      this.service.taoPhieu(this.form).subscribe({
        next: (res: any) => {
          const msg = typeof res === 'string' ? res : 'Tạo phiếu thành công 🎉';
          this.onSuccess.emit(msg);
        },
        error: (err) => this.onError.emit(err.error?.message || "Lỗi tạo phiếu ❌"),
        complete: () => this.isSaving = false
      });
    }
  }

  // ================= CLOSE =================
  close() {
    this.form = {
      maPhieuGui: 0,
      maKhachHang: null,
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

    this.selectedCustomer = null;
    this.pets = [];

    this.onClose.emit();   
  }
}