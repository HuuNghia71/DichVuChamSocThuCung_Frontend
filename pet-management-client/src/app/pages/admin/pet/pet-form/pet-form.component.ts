import { Component, EventEmitter, Output, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PetService } from '../../../../services/pet.service';

@Component({
  selector: 'app-pet-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './pet-form.html',
  styleUrls: ['./pet-form.css']
})
export class PetFormComponent implements OnChanges {

  @Input() data: any;
  @Output() onSuccess = new EventEmitter();
  @Output() onClose = new EventEmitter();
  @Output() onError = new EventEmitter<string>();
  @Input() selectedCustomer: any;

  form: FormGroup;
  selectedFile: File | null = null;
  previewImage: any = null;
  isEdit = false;

  constructor(
    private fb: FormBuilder, 
    private petService: PetService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      maThuCung: [''],
      tenThuCung: ['', Validators.required],
      maLoai: [''],
      maKhachHang: [''],
      giong: [''],
      gioiTinh: [''],
      canNang: [],
      ngaySinh: []
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.previewImage = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    // ✅ Gom logic xử lý data lại để tránh reset đè dữ liệu
    if (changes['selectedCustomer']) {
      console.log('Customer change:', this.selectedCustomer);
    }
    if (changes['data']) {
      if (this.data && (this.data.maThuCung || this.data.MaThuCung || Object.keys(this.data).length > 0)) {
        
        const formattedData = { ...this.data };

        // Đồng bộ triệt để các key quan trọng cho Form Control
        formattedData.maLoai = (this.data.maLoai || this.data.MaLoai || this.data.loai || this.data.Loai || '').toString().trim();
        formattedData.maKhachHang = this.data.maKhachHang || this.data.MaKhachHang;
        formattedData.tenThuCung = this.data.tenThuCung || this.data.TenThuCung;
        formattedData.gioiTinh = this.data.gioiTinh || this.data.GioiTinh;

        if (formattedData.ngaySinh) {
          // DateOnly từ .NET thường là YYYY-MM-DD, nếu có T thì split
          formattedData.ngaySinh = formattedData.ngaySinh.toString().split('T')[0];
        }

        // Hiển thị lại ảnh cũ khi nhấn Sửa
        if (this.data.hinhAnh) {
          this.previewImage = `https://localhost:7167/${this.data.hinhAnh.replace('07_Images/', 'Images/')}`;
        } else {
          this.previewImage = null;
        }

        this.form.patchValue(formattedData);
        this.cdr.detectChanges(); // Ép cập nhật giao diện để Select hiển thị đúng giá trị
        this.isEdit = !!this.data.maThuCung;
      } else {
        this.form.reset({ gioiTinh: '', maLoai: '' });
        this.previewImage = null;
        this.isEdit = false;
      }
    }

    if (changes['selectedCustomer'] && this.selectedCustomer) {
      this.form.patchValue({
        maKhachHang: this.selectedCustomer.maKhachHang
      });
      this.cdr.detectChanges();
    }
  }

  save() {
    if (this.form.invalid) return;
    if (!this.form.value.maKhachHang) {
      this.onError.emit('Vui lòng chọn khách hàng ❌');
      return;
    }
    const formData = new FormData();
    const value = this.form.value;
    

    Object.keys(value).forEach(key => {
      if (value[key] !== null && value[key] !== undefined) {
        formData.append(key, value[key]);
      }
    });

    if (this.selectedFile) {
      formData.append('hinhAnh', this.selectedFile);
    }

    const request = this.isEdit
      ? this.petService.update(formData)
      : this.petService.create(formData);

    request.subscribe({
      next: (res: any) => this.onSuccess.emit(typeof res === 'string' ? res : (res.message || 'Lưu thành công 🎉')),
      error: (err: any) => this.onError.emit(err.error?.message || (typeof err.error === 'string' ? err.error : 'Có lỗi xảy ra ❌'))
    });
  }
}