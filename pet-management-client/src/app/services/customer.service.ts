import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// Import PetDetailDTO từ pet.service (chứa đầy đủ các trường bạn cần)
import { PetDetailDTO } from './pet.service'; 

export interface TaiKhoanDTO {
  tenDangNhap?: string;
  trangThai?: string;
  ngayTao?: string | Date;
  tenQuyen?: string;
}

export interface KhachHangDTO {
  maKhachHang: string;
  tenKhachHang: string;
  soDienThoai: string;
  gioiTinh?: string;
  ngaySinh?: string | Date;
  diaChi: string;
  hangThanhVien: string;
}

// Chỉnh sửa interface này để dùng PetDetailDTO
export interface KhachHangDetailDTO {
  maKhachHang: string;
  tenKhachHang: string;
  soDienThoai: string;
  gioiTinh: string;
  diaChi: string;
  ngaySinh?: string | Date;
  hangThanhVien: string;
  diemThanhVien?: number;
  danhSachThuCung: PetDetailDTO[]; // Dùng PetDetailDTO
}

// Chỉnh sửa interface này để dùng PetDetailDTO
export interface KhachHangFullDetailDTO {
  maKhachHang: string;
  tenKhachHang?: string;
  soDienThoai?: string;
  diaChi?: string;
  gioiTinh?: string;
  ngaySinh?: string | Date;
  ngayDangKy?: string | Date;
  diemThanhVien?: number;
  hangThanhVien?: string;
  taiKhoans: TaiKhoanDTO[];
  thuCungs: PetDetailDTO[]; // Dùng PetDetailDTO để chứa đầy đủ info tiêm phòng
}

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private apiUrl = '/api-authentication/Khachhang';

  constructor(private http: HttpClient) {}

  getAll(): Observable<KhachHangDTO[]> {
    return this.http.get<KhachHangDTO[]>(this.apiUrl);
  }

  getDetail(id: string): Observable<KhachHangFullDetailDTO> {
    return this.http.get<KhachHangFullDetailDTO>(`${this.apiUrl}/${id}`);
  }

  create(dto: any): Observable<any> {
    return this.http.post(this.apiUrl, dto, { responseType: 'text' });
  }

  update(dto: any): Observable<any> {
    return this.http.put(this.apiUrl, dto, { responseType: 'text' });
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }

  search(keyword: string): Observable<KhachHangDetailDTO[]> {
    return this.http.get<KhachHangDetailDTO[]>(`${this.apiUrl}/search`, { params: { keyword } });
  }

  filterByHang(hang: string): Observable<KhachHangDTO[]> {
    return this.http.get<KhachHangDTO[]>(`${this.apiUrl}/filter-by-hang`, { params: { hang } });
  }
}