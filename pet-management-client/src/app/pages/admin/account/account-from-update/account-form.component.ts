import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { FormsModule } from '@angular/forms';

import { CommonModule } from '@angular/common';
import Keyboard from "simple-keyboard";
import "simple-keyboard/build/css/index.css";

import {
  DangnhapService
} from '../../../../services/dangnhap';

import {
  NhanvienService
} from '../../../../services/nhanvien.service';

import {
  CustomerService
} from '../../../../services/customer.service';

@Component({
  selector: 'app-account-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './account-form.html',
  styleUrls: ['./account-form.css']
})

export class AccountFormComponent implements OnChanges {

  @Input()
  data: any = null;

  @Output()
  onClose = new EventEmitter<void>();

  @Output()
  onSuccess = new EventEmitter<string>();

  @Output()
  onError = new EventEmitter<string>();

  accountForm: FormGroup;

  isEdit = false;

  // =========================
  // CREATE ACCOUNT
  // =========================

  accountType = 'customer';

  keyword = '';

  searchResult: any[] = [];

  selectedUser: any = null;

  createMode = 'store';

  username = '';

  password = '';

  confirmPassword = '';

  // =========================
  // Bàn phím ảo
  // =========================

  keyboard!: Keyboard;

 showKeyboard = false;

  activeInput = '';

  constructor(
    private fb: FormBuilder,
    private dangnhapService: DangnhapService,
    private nhanvienService: NhanvienService,
    private customerService: CustomerService
  ) {

    this.accountForm = this.fb.group({

      maTaiKhoan: [''],

      tenDangNhap: [
        '',
        Validators.required
      ],

      maQuyen: [
        '',
        Validators.required
      ],

      tenNhanVien: [''],

      tenKhachHang: [''],

      trangThai: [true],

      ngayTao: ['']
    });
  }

  ngOnChanges(): void {

    if (
      this.data &&
      this.data.maTaiKhoan
    ) {

      this.isEdit = true;

      this.accountForm.patchValue({

        maTaiKhoan: this.data.maTaiKhoan,

        tenDangNhap: this.data.tenDangNhap,

        maQuyen:
          this.data.maQuyen ||
          this.convertRoleToCode(
            this.data.tenQuyen
          ),

        tenNhanVien:
          this.data.tenNhanVien,

        tenKhachHang:
          this.data.tenKhachHang,

        trangThai:
          this.convertStatusToBoolean(
            this.data.trangThai
          ),

        ngayTao:
          this.data.ngayTao
      });

    } else {

      this.isEdit = false;

      this.accountForm.reset({

        maTaiKhoan: '',

        tenDangNhap: '',

        maQuyen: '',

        tenNhanVien: '',

        tenKhachHang: '',

        trangThai: true,

        ngayTao: ''
      });

      this.resetCreateForm();
    }
  }

  // ==================================
  // UPDATE ACCOUNT
  // ==================================

  saveUpdate() {

    if (this.accountForm.invalid) {
      return;
    }

    const form =
      this.accountForm.value;

    const body = {

      maTaiKhoan:
        form.maTaiKhoan,

      tenDangNhap:
        form.tenDangNhap,

      maQuyen:
        form.maQuyen,

      trangThai:
        form.trangThai
    };

    this.dangnhapService
      .update(body)
      .subscribe({

        next: (res: any) => {

          this.onSuccess.emit(

            typeof res === 'string'
              ? res
              : 'Cập nhật thành công'

          );
        },

        error: (err) => {

          this.onError.emit(

            err.error ||
            'Cập nhật thất bại'

          );
        }
      });
  }

  // ==================================
  // SEARCH USER
  // ==================================

  searchUser() {

    this.keyword = this.keyword.trim();
  
    // Nếu ô tìm kiếm rỗng thì xóa danh sách
    if (!this.keyword) {
  
      this.searchResult = [];
  
      return;
  
    }
  
    if (this.accountType === 'employee') {
  
      this.nhanvienService
        .search(this.keyword)
        .subscribe({
  
          next: (res: any[]) => {
  
            this.searchResult = res.map(x => ({
  
              id: x.maNhanVien,
  
              ten: x.tenNhanVien,
  
              soDienThoai: x.soDienThoai,
  
              type: 'employee'
  
            }));
  
          },
  
          error: () => {
  
            // Không hiện popup lỗi khi đang gõ
            this.searchResult = [];
  
          }
  
        });
  
    } else {
  
      this.customerService
        .search(this.keyword)
        .subscribe({
  
          next: (res: any[]) => {
  
            this.searchResult = res.map(x => ({
  
              id: x.maKhachHang,
  
              ten: x.tenKhachHang,
  
              soDienThoai: x.soDienThoai,
  
              type: 'customer'
  
            }));
  
          },
  
          error: () => {
  
            // Không hiện popup lỗi khi đang gõ
            this.searchResult = [];
  
          }
  
        });
  
    }
  
  }

  selectUser(item: any) {

    this.selectedUser =
      item;

    this.username =
      item.soDienThoai;
  }

  // ==================================
  // CREATE ACCOUNT
  // ==================================

  createAccount() {

    if (!this.selectedUser) {

      this.onError.emit(
        'Vui lòng chọn người dùng'
      );

      return;
    }

    if (
      !this.username ||
      !this.username.trim()
    ) {

      this.onError.emit(
        'Tên đăng nhập không được để trống'
      );

      return;
    }

    if (
      this.createMode ===
      'store'
    ) {

      if (
        !this.password
      ) {

        this.onError.emit(
          'Vui lòng nhập mật khẩu'
        );

        return;
      }

      if (
        this.password !==
        this.confirmPassword
      ) {

        this.onError.emit(
          'Mật khẩu xác nhận không khớp'
        );

        return;
      }

      const body = {

        tenDangNhap:
          this.username,

        maQuyen:

          this.accountType ===
          'employee'

            ? 'Q002'

            : 'Q003',

        maNhanVien:

          this.accountType ===
          'employee'

            ? this.selectedUser.id

            : null,

        maKhachHang:

          this.accountType ===
          'customer'

            ? this.selectedUser.id

            : null,

        password:
          this.password
      };

      this.dangnhapService
        .createAtStore(body)
        .subscribe({

          next: (res: any) => {

            this.onSuccess.emit(

              typeof res === 'string'
                ? res
                : 'Tạo tài khoản thành công'

            );
          },

          error: (err) => {

            this.onError.emit(

              err.error ||
              'Tạo tài khoản thất bại'

            );
          }
        });

    } else {

      const body = {

        tenDangNhap:
          this.username,

        maQuyen:

          this.accountType ===
          'employee'

            ? 'Q002'

            : 'Q003',

        maNhanVien:

          this.accountType ===
          'employee'

            ? this.selectedUser.id

            : null,

        maKhachHang:

          this.accountType ===
          'customer'

            ? this.selectedUser.id

            : null
      };

      this.dangnhapService
        .createByEmail(body)
        .subscribe({

          next: (res: any) => {

            this.onSuccess.emit(

              typeof res === 'string'
                ? res
                : 'Đã gửi email kích hoạt'

            );
          },

          error: (err) => {

            this.onError.emit(

              err.error ||
              'Gửi email thất bại'

            );
          }
        });
    }
  }

  // ==================================
  // COMMON
  // ==================================

  close() {

    this.onClose.emit();
  }

  private resetCreateForm() {

    this.accountType =
      'customer';

    this.keyword = '';

    this.searchResult = [];

    this.selectedUser = null;

    this.createMode =
      'store';

    this.username = '';

    this.password = '';

    this.confirmPassword = '';
  }

  private convertRoleToCode(
    role: string
  ): string {

    switch (
      role?.trim()
        .toLowerCase()
    ) {

      case 'admin':
        return 'Q001';

      case 'nhân viên':
      case 'nhanvien':
        return 'Q002';

      case 'khách hàng':
      case 'khachhang':
        return 'Q003';

      default:
        return '';
    }
  }

  private convertStatusToBoolean(
    status: any
  ): boolean {

    if (
      typeof status ===
      'boolean'
    ) {
      return status;
    }

    const value =
      String(status)
        .trim()
        .toLowerCase();

    return (

      value === 'hoạt động'

      ||

      value === 'active'

      ||

      value === 'true'

    );
  }
  closePopup() {
    this.selectedUser = null;
  
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
    this.createMode = 'store';
  }

  private createKeyboard() {

    if (this.keyboard) {
      this.keyboard.destroy();
    }
  
    setTimeout(() => {
  
      this.keyboard = new Keyboard(".simple-keyboard", {
  
        theme: "hg-theme-default hg-layout-default",
  
        onChange: (input) => {
  
          if (this.activeInput === "password") {
  
            this.password = input;
  
          } else {
  
            this.confirmPassword = input;
  
          }
  
        }
  
      });
  
    });
  
  }
  openPasswordKeyboard() {

    this.activeInput = "password";
  
    // Nếu đã mở thì chỉ đổi ô nhập
    if (this.showKeyboard) {
      this.keyboard.setInput(this.password);
      return;
    }
  
    this.showKeyboard = true;
  
    this.createKeyboard();
  
  }
  openConfirmKeyboard() {

    this.activeInput = "confirm";
  
    if (this.showKeyboard) {
      this.keyboard.setInput(this.confirmPassword);
      return;
    }
  
    this.showKeyboard = true;
  
    this.createKeyboard();
  
  }
  closeKeyboard() {

    this.showKeyboard = false;
  
    if (this.keyboard) {  
      this.keyboard.destroy();
      this.keyboard = undefined as any;
    }
  
  }
}