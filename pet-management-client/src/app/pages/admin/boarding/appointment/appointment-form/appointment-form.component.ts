import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatlichService, ReadDatLichDTO, UpdateDatLichDTO } from '../../../../../services/datlich.service';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './appointment-form.html',
  styleUrls: ['./appointment-form.css']
})
export class AppointmentFormComponent implements OnInit {
  @Input() appointmentData: ReadDatLichDTO | null = null;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSaveSuccess = new EventEmitter<void>();
  
  @Output() onOpenBoarding = new EventEmitter<void>();
  // 👉 Thêm Output báo form cha mở giao diện lập phiếu khám
  @Output() onOpenHealthcare = new EventEmitter<void>();

  appointmentForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private datlichService: DatlichService
  ) {}

  ngOnInit() {
    this.appointmentForm = this.fb.group({
      trangThai: [this.appointmentData?.trangThai ?? 0, Validators.required],
      ghiChu: [this.appointmentData?.ghiChu || '']
    });
  }

  close() {
    this.onClose.emit();
  }

  openBoardingForm() {
    this.onOpenBoarding.emit();
  }

  // 👉 Hàm gọi mở form phiếu khám
  openHealthcareForm() {
    this.onOpenHealthcare.emit();
  }

  save() {
    if (this.appointmentForm.invalid || !this.appointmentData) return;

    const formVal = this.appointmentForm.value;
    const request: UpdateDatLichDTO = {
      ngayHen: this.appointmentData.ngayHen,
      ghiChu: formVal.ghiChu,
      trangThai: Number(formVal.trangThai)
    };

    this.datlichService.capNhatDatLich(this.appointmentData.maDatLich, request).subscribe({
      next: () => {
        alert('Cập nhật lịch hẹn thành công!');
        this.onSaveSuccess.emit();
        this.close();            
      },
      error: (err) => {
        const msg = err.error?.message || err.error?.Message || 'Lỗi hệ thống';
        alert('Không thể cập nhật: ' + msg);
      }
    });
  }
}