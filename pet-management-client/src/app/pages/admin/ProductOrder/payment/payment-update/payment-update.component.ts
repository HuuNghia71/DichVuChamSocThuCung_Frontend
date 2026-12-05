import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThanhToanService, ReadThanhToanDTO, ComboDTO, UpdateThanhToanDTO } from '../../../../../services/ProductOrder_Service/thanhtoan.service';

@Component({
  selector: 'app-payment-update',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-update.html',
  styleUrls: ['./payment-update.css']
})
export class PaymentUpdateComponent implements OnInit {
  @Input() thanhToanId!: number; // Nhận mã thanh toán cần sửa từ component cha
  @Output() onClose = new EventEmitter<void>();
  @Output() onSuccess = new EventEmitter<void>();

  combos: ComboDTO[] = [];
  isLoading: boolean = false;

  // Form model khớp với UpdateThanhToanDTO
  updateForm: UpdateThanhToanDTO = {
    loaiGiaoDich: 1,
    tongTien: 0,
    maCombo: -1,
    phuongThucThanhToan: 1,
    maPhieuTdk: undefined
  };

  constructor(
    private thanhToanService: ThanhToanService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCombos();
    if (this.thanhToanId) {
      this.loadThanhToanDetail();
    }
  }

  loadCombos() {
    this.thanhToanService.getCombosSelect().subscribe({
      next: (res) => {
        this.combos = res;
      },
      error: (err) => {
        console.error('Lỗi tải danh sách combo', err);
      }
    });
  }

  loadThanhToanDetail() {
    this.isLoading = true;
    this.thanhToanService.getThanhToanById(this.thanhToanId).subscribe({
      next: (res: ReadThanhToanDTO) => {
        this.updateForm = {
          loaiGiaoDich: res.loaiGiaoDich ?? 1,
          tongTien: res.tongTien ?? 0,
          maCombo: res.maCombo ?? -1,
          phuongThucThanhToan: res.phuongThucThanhToan ?? 1,
          maPhieuTdk: res.maPhieuTdk ?? undefined
        };
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi tải chi tiết thanh toán', err);
        this.isLoading = false;
        alert('Không thể tải thông tin phiếu thanh toán.');
      }
    });
  }

  onSubmit() {
    // Chuẩn hóa dữ liệu gửi đi (nếu maCombo = -1 thì chuyển thành undefined hoặc null tuỳ DTO)
    const payload: UpdateThanhToanDTO = {
      loaiGiaoDich: Number(this.updateForm.loaiGiaoDich),
      tongTien: Number(this.updateForm.tongTien),
      maCombo: this.updateForm.maCombo && this.updateForm.maCombo !== -1 ? Number(this.updateForm.maCombo) : undefined,
      phuongThucThanhToan: Number(this.updateForm.phuongThucThanhToan),
      maPhieuTdk: this.updateForm.maPhieuTdk ? Number(this.updateForm.maPhieuTdk) : undefined
    };

    this.thanhToanService.updateThanhToan(this.thanhToanId, payload).subscribe({
      next: () => {
        alert('Cập nhật phiếu thanh toán thành công! 🎉');
        this.onSuccess.emit();
      },
      error: (err) => {
        alert(err.error?.message || 'Cập nhật thất bại ❌');
      }
    });
  }

  close() {
    this.onClose.emit();
  }
}