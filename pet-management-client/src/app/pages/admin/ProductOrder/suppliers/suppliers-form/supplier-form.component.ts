import { Component, EventEmitter, Output, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NhacungcapService } from '../../../../../services/ProductOrder_Service/nhacungcap.service';

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './supplier-form.html',
  styleUrls: ['./supplier-form.css']
})
export class SupplierFormComponent implements OnChanges {

  @Input() data: any; // Dữ liệu khi ấn nút "Sửa" truyền vào
  @Output() onSuccess = new EventEmitter();
  @Output() onClose = new EventEmitter();
  @Output() onError = new EventEmitter<string>();

  form: FormGroup;
  isEdit = false;

  constructor(
    private fb: FormBuilder, 
    private nccService: NhacungcapService,
    private cdr: ChangeDetectorRef
  ) {
    // Chỉ giữ lại các trường người dùng thực sự nhập
    this.form = this.fb.group({
      tenNhaCungCap: ['', Validators.required],
      tenNguoiLienHe: [''],
      diaChi: [''],
      email: ['', [Validators.email]],
      soDienThoai: [''],
      maSoThue: [''],
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data']) {
      // Nếu có data (maNhaCungCap) => Là chế độ SỬA
      if (this.data && this.data.maNhaCungCap) {
        this.isEdit = true;
        
        // Load lại đầy đủ chi tiết của NCC để đổ vào Form
        this.nccService.getDetail(this.data.maNhaCungCap).subscribe({
          next: (detailData) => {
            const combinedData = {
              ...this.data, 
              ...detailData
            };
            this.form.patchValue(combinedData);
            this.cdr.detectChanges();
          },
          error: () => {
            this.onError.emit('Không lấy được thông tin chi tiết nhà cung cấp.');
          }
        });

      } else {
        // Chế độ THÊM MỚI
        this.isEdit = false;
        this.form.reset(); // Làm sạch form
      }
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); 
      this.onError.emit('Vui lòng nhập đầy đủ thông tin bắt buộc ❌');
      return;
    }

    const formValue = this.form.getRawValue(); 

    if (this.isEdit) {
      // Lấy mã nhà cung cấp trực tiếp từ biến this.data truyền vào ban đầu
      this.nccService.update(this.data.maNhaCungCap, formValue).subscribe({
        next: (res: any) => this.onSuccess.emit(typeof res === 'string' ? res : 'Cập nhật thành công 🎉'),
        error: (err: any) => this.onError.emit(err.error?.message || 'Có lỗi xảy ra khi cập nhật ❌')
      });
    } else {
      // Khi thêm mới, Backend C# đã tự sinh mã nên ta chèn thêm maNhaCungCap: '' 
      // để khớp với định dạng DTO trong service Angular
      const payload = { ...formValue, maNhaCungCap: '' };

      this.nccService.create(payload).subscribe({
        next: (res: any) => this.onSuccess.emit(typeof res === 'string' ? res : 'Thêm mới thành công 🎉'),
        error: (err: any) => this.onError.emit(err.error?.message || 'Có lỗi xảy ra khi thêm mới ❌')
      });
    }
  }
}