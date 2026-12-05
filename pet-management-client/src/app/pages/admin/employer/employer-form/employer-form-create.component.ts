import { Component, EventEmitter, Output, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-employer-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './employer-form-create.html',
  styleUrls: ['./employer-form-create.css']
})
export class EmployerFormComponent implements OnChanges {

  @Input() nhanVien: any;
  @Output() onClose = new EventEmitter();
  @Output() onSuccess = new EventEmitter<string>();
  @Output() onError = new EventEmitter<string>();

  customerForm: FormGroup; // Đổi lại thành customerForm để khớp với HTML của bạn
  apiUrl = '/api-authentication/Nhanvien'; // ✅ Đã sửa thành API Nhân viên

  isEdit = false;

  constructor(private http: HttpClient, private fb: FormBuilder) {
    this.customerForm = this.fb.group({
      maNhanVien: [''], // Thêm ID để xử lý cập nhật
      tenNhanVien: ['', Validators.required], // ✅ Đã sửa thành tenNhanVien
      soDienThoai: ['', Validators.required],
      diaChi: [''],
      ngaySinh: [''],
      gioiTinh: ['Nam'],
      email: [''],
      cccd: ['']
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['nhanVien']) {
      this.nhanVien = { ...changes['nhanVien'].currentValue };

      // 👉 FIX DATE HIỂN THỊ
      if (this.nhanVien?.ngaySinh) {
        this.nhanVien.ngaySinh = this.formatDate(this.nhanVien.ngaySinh);
      }

      this.customerForm.patchValue(this.nhanVien);

      this.isEdit = !!this.nhanVien?.maNhanVien; // ✅ Dùng maNhanVien
    }
  }

  // 👉 convert về yyyy-MM-dd cho input date
  formatDate(date: any): string {
    const d = new Date(date);
    return d.toISOString().substring(0, 10);
  }

  close() {
    this.onClose.emit();
  }

  save() {
    if (this.customerForm.invalid) return;

    const data = this.customerForm.value;
  
    if (this.isEdit) {
  
      const updateData = {
        ...data,
        maNhanVien: this.nhanVien.maNhanVien, // ✅ Dùng đúng ID nhân viên
        trangThai: this.nhanVien.trangThai ?? 1
      };
  
      this.http.put(this.apiUrl, updateData)
        .subscribe({
          next: (res: any) => {
            this.onSuccess.emit(res.message);
            this.close();
          },
          error: (err) => {
            console.log(err);
          
            const msg =
              err?.error?.message ||
              'Có lỗi xảy ra ❌';
          
            this.onError.emit(msg);
          }
        });
  
    } else {
  
      this.http.post(this.apiUrl, data)
        .subscribe({
          next: () => {
            this.onSuccess.emit('Thêm nhân viên thành công 🎉');
            this.close();
          },
          error: (err) => {
            console.log('CREATE ERROR:', err);
          
            const msg =
              err?.error?.message ||
              (typeof err?.error === 'string' ? err.error : null) ||
              JSON.stringify(err?.error) ||
              'Thêm thất bại ❌';
          
            this.onError.emit(msg);
          }
        });
    }
  }
}
