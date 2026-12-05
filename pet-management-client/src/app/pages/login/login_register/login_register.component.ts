import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

// Service của thư viện Google
import { SocialAuthService, GoogleSigninButtonModule, SocialAuthServiceConfig, GoogleLoginProvider } from '@abacritt/angularx-social-login';

// Service của hệ thống bạn
import { DangnhapService } from '../../../services/dangnhap';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, GoogleSigninButtonModule],
  templateUrl: './login_register.html',
  styleUrls: ['./login_register.css'],

})
export class LoginRegisterComponent implements OnInit {
  step: number = 1; 
  googleEmail: string = '';
  googleName: string = '';

  customerForm!: FormGroup;
  petForm!: FormGroup;
  hasPet: boolean = false; 
  previewImage: any = null;
  selectedFile: File | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private googleAuthService: SocialAuthService,
    private dangnhapService: DangnhapService,
    private myAuthService: AuthService
  ) {}

  ngOnInit(): void {
    this.customerForm = this.fb.group({
      tenKhachHang: ['', Validators.required],
      soDienThoai: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      diaChi: ['', Validators.required],
      gioiTinh: ['Nam'],
      ngaySinh: ['']
    });

    this.petForm = this.fb.group({
      tenThuCung: ['', Validators.required],
      maLoai: ['L001'],
      giong: [''],
      gioiTinh: [''],
      canNang: [],
      ngaySinh: []
    });

    this.googleAuthService.authState.subscribe((user) => {
        if (user) {
          this.googleEmail = user.email || '';
          this.googleName = user.name || '';
  
          this.customerForm.patchValue({ tenKhachHang: this.googleName });
  
          this.step = 2;
          this.cdr.detectChanges(); 
        }
      });
  }

  togglePetForm() {
    this.hasPet = !this.hasPet;
    if (!this.hasPet) {
      this.petForm.reset({ maLoai: 'L001', gioiTinh: '' });
      this.selectedFile = null;
      this.previewImage = null;
    }
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => this.previewImage = reader.result;
      reader.readAsDataURL(file);
    }
  }

  submitRegistration() {
    if (this.customerForm.invalid) {
      alert('Vui lòng điền đầy đủ thông tin Khách hàng (Tên, SĐT, Địa chỉ)!');
      return;
    }
    if (this.hasPet && this.petForm.invalid) {
      alert('Vui lòng điền tên thú cưng!');
      return;
    }

    const formData = new FormData();
    
    formData.append('EmailGoogle', this.googleEmail);
    
    const kh = this.customerForm.value;
    formData.append('TenKhachHang', kh.tenKhachHang);
    formData.append('SoDienThoai', kh.soDienThoai);
    formData.append('DiaChi', kh.diaChi);
    formData.append('GioiTinh', kh.gioiTinh);
    if (kh.ngaySinh) formData.append('NgaySinh', kh.ngaySinh);

    formData.append('HasPet', this.hasPet ? 'true' : 'false');
    if (this.hasPet) {
      const tc = this.petForm.value;
      formData.append('TenThuCung', tc.tenThuCung);
      formData.append('MaLoai', tc.maLoai);
      if (tc.giong) formData.append('Giong', tc.giong);
      if (tc.gioiTinh) formData.append('GioiTinhThuCung', tc.gioiTinh);
      if (tc.canNang) formData.append('CanNang', tc.canNang.toString());
      if (tc.ngaySinh) formData.append('NgaySinhThuCung', tc.ngaySinh);
      
      if (this.selectedFile) {
        formData.append('HinhAnhThuCung', this.selectedFile);
      }
    }

    this.dangnhapService.googleRegister(formData).subscribe({
      next: (res: any) => {
        this.myAuthService.saveToken(res.token);
        
        alert('Tạo tài khoản và Đăng nhập thành công!');
        
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Lỗi từ Server:', err);
        const errorMsg = err.error?.message || err.error || 'Có lỗi xảy ra khi tạo tài khoản!';
        alert('Đăng ký thất bại: ' + errorMsg);
      }
    });
  }

  goBack() {
    this.step = 1;
  }
}