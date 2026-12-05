import { Component, EventEmitter, Output, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CageService, ThemChuongDTO, SuaChuongDTO } from '../../../../../services/cage.service';

@Component({
  selector: 'app-cage-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cage-form.html',
  styleUrls: ['./cage-form.css']
})
export class CageFormComponent implements OnChanges {
  @Input() cage: any;
  @Input() isOpenModal: boolean = false;
  @Output() onClose = new EventEmitter();
  @Output() onSuccess = new EventEmitter<string>();
  @Output() onError = new EventEmitter<string>();

  formData: any = {};
  isEdit = false;
  isSaving = false;

  constructor(private service: CageService) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['cage'] && this.isOpenModal) {
      this.formData = { ...this.cage };
      this.isEdit = !!this.formData?.maChuong;
      
      if (this.isEdit) {
        // Map chuỗi trạng thái từ Backend sang mã số để hiển thị trong select
        const statusMap: any = { 'Đang dùng': 1, 'Bảo trì': 2, 'Hỏng': 3, 'Trống': 4 };
        this.formData.maTrangThai = statusMap[this.cage.trangThai] || 4;
      }
    }
  }

  close() {
    this.onClose.emit();
  }

  save() {
    if (this.isSaving || !this.formData.tenChuong) return;
    this.isSaving = true;

    if (this.isEdit) {
      const dto: SuaChuongDTO = { ...this.formData };
      this.service.update(dto).subscribe({
        next: () => {
          this.onSuccess.emit('Cập nhật chuồng thành công 🎉');
          this.finish();
        },
        error: (err) => this.handleError(err)
      });
    } else {
      const dto: ThemChuongDTO = { ...this.formData };
      this.service.create(dto).subscribe({
        next: () => {
          this.onSuccess.emit('Thêm chuồng mới thành công 🎉');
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
    this.onError.emit(err.error || 'Thao tác thất bại ❌');
  }
}