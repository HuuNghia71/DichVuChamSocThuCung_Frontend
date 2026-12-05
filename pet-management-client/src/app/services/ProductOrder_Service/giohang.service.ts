import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

/* ============================
   DTO CHO GIỎ HÀNG (Khớp Backend)
============================ */
export interface ItemDetailDTO {
  maHangHoa: string;
  soLuong: number;
}

export interface CreateDetailGioHangDTO {
  danhSachSanPham: ItemDetailDTO[];
}

export interface ReadDetailGioHangDTO {
  soLuong: number;
  trangThaiGioHang?: number;
  maHangHoa: string;
  tenHang?: string;
  hinhAnh?: string;
  donVi?: string;
  khoiLuongTinh?: number;
  donViKhoiLuongTinh?: string;
  giaBan?: number;
  tenLoai?: string;
  soLuongNguyenTon?: number;
  trangThaiKho?: number;
}

export interface GioHangResponseDTO {
  tongDauSanPham: number;
  danhSach: ReadDetailGioHangDTO[];
}

// Bổ sung DTO cho việc cập nhật số lượng
export interface UpdateSoLuongGioHangDTO {
  maHangHoa: string;
  soLuongMoi: number;
}

@Injectable({
  providedIn: 'root'
})
export class GiohangService {
  // Đường dẫn api phù hợp với cấu hình proxy của dự án
  private api = '/api-ProductOrder/GioHang'; 

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token'); // Lấy token bạn đã lưu khi đăng nhập
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }
 
  /**
   * Thêm hoặc cập nhật danh sách hàng hóa vào giỏ hàng
   */
  themChiTietVaoGio(request: CreateDetailGioHangDTO): Observable<any> {
    return this.http.post<any>(`${this.api}/them-chi-tiet`, request, { headers: this.getHeaders() });
  }

  /**
   * Lấy danh sách sản phẩm trong giỏ hàng theo tài khoản đã đăng nhập
   */
  xemGioHang(): Observable<GioHangResponseDTO> {
    return this.http.get<GioHangResponseDTO>(`${this.api}/xem-gio-hang`, { headers: this.getHeaders() });
  }

  /**
   * Xóa một sản phẩm khỏi giỏ hàng
   */
  xoaSanPhamKhoiGio(maHangHoa: string): Observable<any> {
    return this.http.delete<any>(`${this.api}/xoa-san-pham/${maHangHoa}`, { headers: this.getHeaders() });
  }

  /**
   * Cập nhật số lượng mới cho một sản phẩm trong giỏ hàng
   */
  capNhatSoLuong(request: UpdateSoLuongGioHangDTO): Observable<any> {
    return this.http.put<any>(`${this.api}/cap-nhat-so-luong`, request, { headers: this.getHeaders() });
  }
}