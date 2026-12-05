import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DonhangService, ReadDonHangDTO, UpdateDonHangDTO } from '../../../../../services/ProductOrder_Service/donhang.service';

@Component({
  selector: 'app-order-update',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-update.html',
  styleUrls: ['./order-update.css']
})
export class OrderUpdateComponent implements OnInit {
  @Input() order!: ReadDonHangDTO; // Nhận đơn hàng cần sửa từ OrderComponent
  @Output() onClose = new EventEmitter<boolean>(); // Trả về true nếu sửa thành công

  updateData: UpdateDonHangDTO = {};
  
  // Sử dụng biến string cho input type="datetime-local"
  ngayGiaoDuKienStr: string = '';
  ngayNhanStr: string = '';

  constructor(private donhangService: DonhangService) {}

  ngOnInit() {
    // Đổ dữ liệu hiện tại của đơn hàng vào biến model
    this.updateData.trangThai = this.order.trangThai;
    this.updateData.ghiChu = this.order.ghiChu;
    
    if (this.order.ngayGiaoDuKien) {
      this.ngayGiaoDuKienStr = this.formatDateForInput(this.order.ngayGiaoDuKien);
    }
    if (this.order.ngayNhan) {
      this.ngayNhanStr = this.formatDateForInput(this.order.ngayNhan);
    }
  }

  // Hàm hỗ trợ chuyển đổi chuẩn giờ sang định dạng của thẻ input datetime-local
  formatDateForInput(dateInput: any): string {
    if (!dateInput) return '';
    const d = new Date(dateInput);
    // Chuyển về múi giờ local để hiển thị đúng trên máy tính
    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    const localISOTime = (new Date(d.getTime() - tzoffset)).toISOString().slice(0,16);
    return localISOTime;
  }

  save() {
    // Chuyển ngược lại từ string sang định dạng ISO cho Backend
    this.updateData.ngayGiaoDuKien = this.ngayGiaoDuKienStr ? new Date(this.ngayGiaoDuKienStr).toISOString() : undefined;
    this.updateData.ngayNhan = this.ngayNhanStr ? new Date(this.ngayNhanStr).toISOString() : undefined;

    this.donhangService.capNhatDonHang(this.order.maDonHang, this.updateData).subscribe({
      next: () => {
        alert('Cập nhật đơn hàng thành công!');
        this.onClose.emit(true); // Đóng và báo load lại danh sách
      },
      error: (err) => {
        const msg = err.error?.message || err.error?.title || 'Lỗi hệ thống';
        alert('Lỗi cập nhật: ' + msg);
      }
    });
  }

  close() {
    this.onClose.emit(false); // Đóng mà không làm gì
  }
}