import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComboService, ComboDTO, ThemComboDTO, SuaComboDto } from '../../../../services/combo.service';
import { NotificationComponent } from '../../../../shared/components/notification.component';
import { ComboFormComponent } from './combo-form/combo-form.component';

@Component({
  selector: 'app-combo',
  standalone: true,
  imports: [CommonModule, FormsModule, NotificationComponent, ComboFormComponent],
  templateUrl: './combo.html',
  styleUrl: './combo.css'
})
export class ComboComponent implements OnInit {
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  combos: ComboDTO[] = [];
  isOpenModal = false;
  selectedCombo: any = null;

  constructor(
    private service: ComboService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.getAll().subscribe({
      next: (res) => {
        this.combos = res;
        this.cdr.detectChanges();
      },
      error: (err) => this.notify.show(err.error?.message || 'Lỗi tải danh sách combo', 'error')
    });
  }

  openAdd() {
    this.selectedCombo = { tenCombo: '', gia: 0, moTa: '' };
    this.isOpenModal = true;
  }

  edit(c: ComboDTO) {
    this.selectedCombo = { ...c };
    this.isOpenModal = true;
  }

  toggleStatus(c: ComboDTO) {
    const newStatus = c.trangThai === 'Đang sử dụng' ? 0 : 1;
    const statusText = newStatus === 1 ? 'kích hoạt' : 'ngưng sử dụng';
    
    this.service.updateStatus(c.maCombo, newStatus).subscribe({
      next: () => {
        this.notify.show(`Đã ${statusText} combo thành công`);
        this.load();
      },
      error: (err) => this.notify.show(err.error?.message || 'Lỗi cập nhật trạng thái', 'error')
    });
  }

  handleSuccess(msg: string) {
    this.notify.show(msg, 'success');
    this.load();
    this.isOpenModal = false;
  }

  handleError(msg: string) {
    this.notify.show(msg, 'error');
  }

  close() { this.isOpenModal = false; }
}