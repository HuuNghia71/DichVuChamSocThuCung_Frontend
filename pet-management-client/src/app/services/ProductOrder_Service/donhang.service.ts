import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/* =========================================================
   1. CÁC INTERFACE DTO DÀNH CHO VIỆC TẠO ĐƠN HÀNG
========================================================= */
export interface CreateChiTietDonHangDTO {
  maHangHoa: string;
  soLuong: number;
  donGia: number;
  giaGiam?: number;
  maCombo?: number;
}

export interface UpdateDonHangDTO {
  trangThai?: number;
  ngayGiaoDuKien?: string | Date;
  ngayNhan?: string | Date;
  ghiChu?: string;
}

export interface CreateDonHangDTO {
  maKhachHang?: string;
  loaiThucHien: boolean; // false: tại quán, true: online
  giaGiam?: number;
  maCombo?: number;
  ghiChu?: string;
  ngayGiaoDuKien?: string | Date;
  ngayNhan?: string | Date;
  diaChiGiao?: string;
  tenNguoiNhan?: string;
  soDienThoaiNguoiNhan?: string;
  maThanhToanId?: number;
  trangThai?: number;
  danhSachChiTiet: CreateChiTietDonHangDTO[];
}

/* =========================================================
   2. CÁC INTERFACE DTO DÀNH CHO VIỆC XEM ĐƠN HÀNG
========================================================= */
export interface ReadChiTietDonHangDTO {
  maHangHoa?: string;
  tenHang?: string;
  hinhAnh?: string;
  soLuong?: number;
  donGia?: number;
  maCombo?: number;
  giaGiam?: number;
  thanhTien?: number;
}

// DTO Dành cho Khách Hàng (Dữ liệu rút gọn)
export interface ReadDonHangForKhachHangDTO {
  maDonHang: number;
  loaiThucHien: boolean;
  ngayLap?: string | Date;
  ghiChu?: string;
  tongTien?: number;
  trangThai?: number; // 0 chờ xác nhận, 1 đã xác nhận, 2 đang giao...
  ngayGiaoDuKien?: string | Date;
  giaGiam?: number;
  maCombo?: number;
  thanhTien?: number;
  chiTiet: ReadChiTietDonHangDTO[];
}

// DTO Dành cho Shop (Dữ liệu đầy đủ)
export interface ReadDonHangDTO {
  maDonHang: number;
  loaiThucHien: boolean;
  ngayLap?: string | Date;
  ghiChu?: string;
  tongTien?: number;
  ngayNhan?: string | Date;
  trangThai?: number;
  
  // Thông tin Khách Hàng & Giao Hàng
  maKhachHang?: string;
  ngayGiaoDuKien?: string | Date;
  diaChiGiao?: string;
  tenNguoiNhan?: string;
  soDienThoaiNguoiNhan?: string;
  
  // Thông tin thanh toán
  giaGiam?: number;
  maCombo?: number;
  thanhTien?: number;
  maThanhToanId?: number;
  
  chiTiet: ReadChiTietDonHangDTO[];
}

/* =========================================================
   3. KHỞI TẠO SERVICE GỌI API
========================================================= */
@Injectable({
  providedIn: 'root'
})
export class DonhangService {
  // Nhớ điều chỉnh URL này cho khớp với cấu hình proxy hoặc môi trường của bạn
  private api = '/api-ProductOrder/DonHang'; 

  constructor(private http: HttpClient) { }

  /**
   * Hàm lấy Token từ localStorage và nhúng vào Header
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * TẠO ĐƠN HÀNG MỚI
   * Cả khách hàng (đặt online) và nhân viên (bán tại quầy) đều dùng chung hàm này.
   */
  taoDonHang(request: CreateDonHangDTO): Observable<any> {
    return this.http.post<any>(`${this.api}/tao-don-hang`, request, { headers: this.getHeaders() });
  }

  /**
   * KHÁCH HÀNG: XEM DANH SÁCH ĐƠN HÀNG CỦA MÌNH
   * Truyền vào mã khách hàng hiện tại đang đăng nhập.
   */
  getDonHangKhachHang(maKhachHang: string): Observable<ReadDonHangForKhachHangDTO[]> {
    return this.http.get<ReadDonHangForKhachHangDTO[]>(`${this.api}/khach-hang/${maKhachHang}`, { headers: this.getHeaders() });
  }

  /**
   * SHOP / ADMIN: XEM TOÀN BỘ ĐƠN HÀNG CỦA CỬA HÀNG
   */
  getDonHangChoShop(): Observable<ReadDonHangDTO[]> {
    return this.http.get<ReadDonHangDTO[]>(`${this.api}/shop`, { headers: this.getHeaders() });
  }

  xoaDonHang(maDonHang: number): Observable<any> {
    return this.http.delete<any>(`${this.api}/xoa-don-hang/${maDonHang}`, { headers: this.getHeaders() });
  }

  /**
   * LỌC ĐƠN HÀNG (Dành cho Shop) 
   * loaiThucHien: -1 (Tất cả), 0 (Online), 1 (Tại quán)
   */
  locDonHangChoShop(tuNgay?: string, denNgay?: string, loaiThucHien?: number): Observable<ReadDonHangDTO[]> {
    let params = new HttpParams();
    
    if (tuNgay) params = params.set('tuNgay', tuNgay);
    if (denNgay) params = params.set('denNgay', denNgay);
    
    // Nếu có truyền loaiThucHien và khác -1 (Tất cả) thì mới gắn params
    if (loaiThucHien !== undefined && loaiThucHien !== null && loaiThucHien !== -1) {
        params = params.set('loaiThucHien', loaiThucHien.toString());
    }

    return this.http.get<ReadDonHangDTO[]>(`${this.api}/loc-don-hang`, { headers: this.getHeaders(), params });
  }

  capNhatDonHang(maDonHang: number, request: UpdateDonHangDTO): Observable<any> {
    return this.http.put<any>(`${this.api}/cap-nhat-don-hang/${maDonHang}`, request, { headers: this.getHeaders() });
  }
}