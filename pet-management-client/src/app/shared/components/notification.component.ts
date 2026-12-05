import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.css']
})
export class NotificationComponent {

  message: string = '';
  type: 'success' | 'error' | 'confirm' | 'delete' = 'success';
  visible: boolean = false;

  @Output() onConfirm = new EventEmitter<boolean>();

  // 👉 THÊM Ở ĐÂY
  getCatImage(): string {

    if (this.type === 'success') {
      return 'assets/iconmeovuivethalike.jpg'; // Thêm/Sửa thành công (Mèo Thả Like)
    }
  
    if (this.type === 'confirm') {
      return 'assets/iconmeorungrunghyvong.jpg'; // Hỏi xóa (Mèo hy vọng/rung rung)
    }
  
    if (this.type === 'delete') {
      return 'assets/meobuonrungrung.jpg'; // xóa thành công
    }
  
    if (this.type === 'error') {
      return 'assets/iconmeodunghinh_baoloi.jpg'; // lỗi thật sự (có thể đổi ảnh khác nếu muốn)
    }
  
    return '';
  }

  // 👉 thông báo bình thường
  show(msg: string, type: 'success' | 'error' | 'confirm' | 'delete' = 'success') {
    this.message = msg;
    this.type = type;
    this.visible = true;
  }

  // 👉 confirm
  confirm(msg: string) {
    this.message = msg;
    this.type = 'confirm';
    this.visible = true;
  }

  ok() {
    this.visible = false;
    this.onConfirm.emit(true);
  }

  cancel() {
    this.visible = false;
    this.onConfirm.emit(false);
  }
}