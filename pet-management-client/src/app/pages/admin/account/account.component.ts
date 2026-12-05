import {
  Component,
  OnInit,
  ViewChild,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AccountFormComponent } from './account-from-update/account-form.component';

import {
  DangnhapService,
  TaiKhoanDTO
} from '../../../services/dangnhap';

import { NotificationComponent }
from '../../../shared/components/notification.component';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AccountFormComponent,
    NotificationComponent
  ],
  templateUrl: './account.html',
  styleUrls: ['./account.css']
})
export class AccountComponent implements OnInit {

  @ViewChild(NotificationComponent)
  notify!: NotificationComponent;

  accounts: TaiKhoanDTO[] = [];

  keyword = '';

  loading = false;

  isOpenModal = false;

  selectedAccount: any = null;

  constructor(
    private dangnhapService: DangnhapService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    setTimeout(() => {
      this.loadAccounts();
    });
  }

  loadAccounts() {

    this.loading = true;

    this.dangnhapService.getAll().subscribe({

      next: (res) => {

        console.log('API:', res);

        this.accounts = [...res];

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error(err);

        this.loading = false;
      }
    });
  }

  search() {

    const key = this.keyword.trim();

    if (!key) {
      this.loadAccounts();
      return;
    }

    this.dangnhapService.search(key).subscribe({

      next: (res) => {

        this.accounts = [...res];

        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error(err);

        this.notify?.show(
          'Lỗi tìm kiếm tài khoản',
          'error'
        );
      }
    });
  }

  openAdd() {

    this.selectedAccount = {};

    this.isOpenModal = true;
  }

  edit(item: TaiKhoanDTO) {

    this.selectedAccount = { ...item };

    this.isOpenModal = true;
  }

  toggleStatus(item: TaiKhoanDTO) {

    const action =
      item.trangThai === 'Hoạt động'
        ? 'khóa'
        : 'mở khóa';

    this.dangnhapService
      .toggleStatus(item.maTaiKhoan)
      .subscribe({

        next: () => {

          this.notify?.show(
            `Đã ${action} tài khoản thành công`,
            'success'
          );

          this.loadAccounts();
        },

        error: (err) => {

          console.error(err);

          this.notify?.show(
            'Lỗi cập nhật trạng thái',
            'error'
          );
        }
      });
  }

  closeModal() {

    this.isOpenModal = false;

    this.selectedAccount = null;
  }

  handleSuccess(msg: string) {

    this.notify?.show(msg, 'success');

    this.closeModal();

    this.loadAccounts();
  }

  handleError(msg: string) {

    this.notify?.show(msg, 'error');
  }
}