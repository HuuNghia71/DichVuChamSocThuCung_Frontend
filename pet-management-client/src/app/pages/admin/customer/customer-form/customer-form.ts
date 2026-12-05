import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CustomerService } from '../../../../services/customer.service';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './customer-form.html',
  styleUrls: ['./customer-form.css']
})
export class CustomerFormComponent implements OnChanges {

  @Input() data: any = null;

  @Output() onSuccess = new EventEmitter<string>();
  @Output() onError = new EventEmitter<string>();
  @Output() onClose = new EventEmitter<void>();

  customerForm: FormGroup;
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService
  ) {
    this.customerForm = this.fb.group({
      maKhachHang: [''],
      tenKhachHang: ['', Validators.required],
      soDienThoai: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      diaChi: ['', Validators.required],
      gioiTinh: ['Nam'],
      ngaySinh: [''],
      diemThanhVien: [0]
    });
  }

  formatDate(date: any): string {
    const d = new Date(date);
    return d.toISOString().substring(0, 10);
  }

  ngOnChanges(): void {
    if (this.data && (this.data.maKhachHang || this.data.tenKhachHang)) {
      this.isEdit = true;
  
      // ✅ Tạo bản sao để không làm thay đổi dữ liệu gốc ở danh sách
      const editData = { ...this.data };
      if (editData.ngaySinh) {
        editData.ngaySinh = this.formatDate(editData.ngaySinh);
      }
  
      this.customerForm.patchValue(editData);
    } else {
      this.isEdit = false;
      this.customerForm.reset({ gioiTinh: 'Nam', diemThanhVien: 0 });
    }
  }

  save() {
    if (this.customerForm.invalid) return;

    const body = this.customerForm.value;

    const request = this.isEdit 
      ? this.customerService.update(body)
      : this.customerService.create(body);

    request.subscribe({
      next: (res) => this.onSuccess.emit(res),
      error: (err) => this.onError.emit(err.error || 'Có lỗi xảy ra')
    });
  }

  close() {
    this.onClose.emit();
  }
}