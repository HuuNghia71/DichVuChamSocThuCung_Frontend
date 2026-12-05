import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';

export interface TaiKhoanDTO {
  maTaiKhoan: string;
  tenDangNhap: string;
  tenQuyen: string;
  tenNhanVien: string;
  tenKhachHang: string;
  trangThai: string;
  maQuyen: string;
  ngayTao: Date;
}
export interface CapNhatTaiKhoanDTO {
  maTaiKhoan: string;
  tenDangNhap?: string;
  maQuyen: string;
  trangThai?: boolean;
}

export interface TaoTaiKhoanTaiQuanDTO {
  tenDangNhap: string;
  maQuyen: string;
  maNhanVien?: string;
  maKhachHang?: string;
  password: string;
}
@Injectable({
  providedIn: 'root'
})
export class DangnhapService {

  private apiUrl = '/api-authentication/DangNhap';

  constructor(private http: HttpClient) {}

  login(data: any) {
    return this.http.post(`${this.apiUrl}/login`, data);
  }

  getAll() {
    return this.http.get<TaiKhoanDTO[]>(this.apiUrl);
  }

  search(keyword: string) {
    return this.http.get<TaiKhoanDTO[]>(
      `${this.apiUrl}/search?keyword=${keyword}`
    );
  }

  getRoleFromToken(token: string): string {

    const decoded: any = jwtDecode(token);

    return decoded[
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
    ];
  }
  update(data: CapNhatTaiKhoanDTO) {
    return this.http.put(
      this.apiUrl,
      data,
      { responseType: 'text' }
    );
  }

  toggleStatus(id: string) {
    return this.http.put(
      `${this.apiUrl}/toggle-status/${id}`,
      {},
      { responseType: 'text' }
    );
  }

  createAtStore(data: TaoTaiKhoanTaiQuanDTO) {
    return this.http.post(
      `${this.apiUrl}/create-at-store`,
      data,
      { responseType: 'text' }
    );
  }
  
  createByEmail(data: any) {
    return this.http.post(
      this.apiUrl,
      data,
      { responseType: 'text' }
    );
  }

  googleRegister(formData: FormData) {
    return this.http.post(
      `${this.apiUrl}/google-register`,
      formData
    );
  }
}