import { Component, EventEmitter, Output, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComboService, ThemComboDTO, SuaComboDto } from '../../../../../services/combo.service';

@Component({
  selector: 'app-combo-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './combo-form.html',
  styleUrls: ['./combo-form.css'] // Bạn có thể dùng chung CSS của modal
})
export class ComboFormComponent implements OnChanges {
  @Input() combo: any;
  @Input() isOpenModal: boolean = false;
  @Output() onClose = new EventEmitter();
  @Output() onSuccess = new EventEmitter<string>();
  @Output() onError = new EventEmitter<string>();

  formData: any = {};
  isEdit = false;
  isSaving = false;

  constructor(private service: ComboService) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['combo'] && this.isOpenModal) {
      this.formData = { ...this.combo };
      this.isEdit = !!this.formData?.maCombo;
    }
  }

  close() {
    this.onClose.emit();
  }

  save() {
    if (this.isSaving || !this.formData.tenCombo) return;
    this.isSaving = true;

    if (this.isEdit) {
      const dto: SuaComboDto = {
        maCombo: this.formData.maCombo,
        tenCombo: this.formData.tenCombo,
        gia: this.formData.gia,
        moTa: this.formData.moTa
      };
      this.service.update(dto).subscribe({
        next: () => {
          this.onSuccess.emit('Cập nhật combo thành công 🎉');
          this.finish();
        },
        error: (err) => this.handleError(err)
      });
    } else {
      const dto: ThemComboDTO = {
        tenCombo: this.formData.tenCombo,
        gia: this.formData.gia,
        moTa: this.formData.moTa
      };
      this.service.create(dto).subscribe({
        next: () => {
          this.onSuccess.emit('Thêm combo mới thành công 🎉');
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