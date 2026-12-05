import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/* ============================
   DTOs CỦA KHO HÀNG
============================ */

export interface ReadHangHoaKhoDTO {
  maNhaCungCap: string;
  maHangHoa: string;
  tenHang?: string;
  loaiHang?: string;
  tenNhaCungCap?: string;
  hinhAnh?: string;
  maVach?: string;
  trangThai?: number; 
  giaNhap?: number;
  giaBan?: number;
  soLuongNguyenTon?: number;
  khoiLuongTinhTon?: number;
  donVi?: string;
  khoiLuongTinh?: number;
  donViKhoiLuongTinh?: string;
}

export interface ReadPhieuThayDoiKhoDTO {
  maPhieuTdk: number;
  tenTaiKhoan?: string;
  maHoatDong?: number;
  tenHoatDong?: string;
  maPhieuDatHang?: number;
  ngayLap?: Date;
  soHangThayDoi?: number;
  tongTien?: number;
  trangThai?: number;
  tenNguoiLap?: string;
}

/* ============================
   DTO CHO NHẬP KHO
============================ */
export interface ChiTietNhapKhoDTO {
  maHangHoa: string;
  soLuong: number;
  giaNhap: number;
  tenHang?: string; 
}

export interface CreateNhapKhoFromDatHangDTO {
  maPhieuDatHang: number;
  ghiChu?: string;
  tenTaiKhoan?: string;
  maHoatDong?: number;
  danhSachChiTiet: ChiTietNhapKhoDTO[];
}

/* ============================
   DTO CHO XUẤT KHO (MỚI THÊM)
============================ */
export interface CreateXuatKhoDTO {
  ghiChu?: string | null;
  tenTaiKhoan?: string | null; 
  maHoatDong: number;
  maPhieuDatHang?: number | null;
  danhSachChiTiet: ChiTietXuatKhoDTO[];
}

export interface ChiTietXuatKhoDTO {
  maHangHoa: string;
  soLuong: number;
  soLuongLe?: number | null; 
  giaBan: number;
  maCombo?: number | null; 
}

/* ============================
   DTO CHO CHI TIẾT THAY ĐỔI KHO
============================ */
export interface ReadDetailThayDoiKhoDTO {
  maHangHoa: string;
  tenHang?: string;
  hinhAnh?: string;
  donVi?: string;
  soLuong: number;
  giaNhap: number;
  soLuongLe?: number;
  donViLe?: string;
  thanhTien: number; 
}


@Injectable({
  providedIn: 'root'
})
export class KhohangService {
  private api = '/api-ProductOrder/KhoHang';

  constructor(private http: HttpClient) { }

  // 1. Lấy danh sách hàng hóa và tồn kho
  getAll(): Observable<ReadHangHoaKhoDTO[]> {
    return this.http.get<ReadHangHoaKhoDTO[]>(this.api);
  }

  // 2. Lấy danh sách phiếu Nhập kho
  getDanhSachNhapKho(): Observable<ReadPhieuThayDoiKhoDTO[]> {
    return this.http.get<ReadPhieuThayDoiKhoDTO[]>(`${this.api}/danh-sach-nhap`);
  }

  // 3. Lấy danh sách phiếu Xuất kho
  getDanhSachXuatKho(): Observable<ReadPhieuThayDoiKhoDTO[]> {
    return this.http.get<ReadPhieuThayDoiKhoDTO[]>(`${this.api}/danh-sach-xuat`);
  }

  // 4. API Nhập kho từ đơn đặt hàng
  nhapKhoTuDatHang(dto: CreateNhapKhoFromDatHangDTO): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/nhap-kho-dat-hang`, dto);
  }

  // 5. API Lấy chi tiết phiếu (Dùng chung cho cả Nhập và Xuất)
  getChiTietThayDoi(maPhieuTdk: number): Observable<ReadDetailThayDoiKhoDTO[]> {
    return this.http.get<ReadDetailThayDoiKhoDTO[]>(`${this.api}/chi-tiet-thay-doi/${maPhieuTdk}`);
  }

  // 6. API Xuất kho (MỚI THÊM)
  xuatKho(dto: CreateXuatKhoDTO): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/xuat-kho`, dto);
  }

  // 7. Lọc tồn kho
  locKhoHang(maNhaCungCap?: string, maLoaiHang?: string, trangThai?: number): Observable<ReadHangHoaKhoDTO[]> {
    let params = new HttpParams();
    
    if (maNhaCungCap) params = params.set('maNhaCungCap', maNhaCungCap);
    if (maLoaiHang) params = params.set('maLoaiHang', maLoaiHang);
    // Bỏ qua giá trị -1 vì -1 nghĩa là "Tất cả"
    if (trangThai !== undefined && trangThai !== null && trangThai !== -1) {
        params = params.set('trangThai', trangThai.toString());
    }

    return this.http.get<ReadHangHoaKhoDTO[]>(`${this.api}/loc-kho-hang`, { params });
  }

  // 8. Lọc phiếu nhập kho
  locPhieuNhapKho(maHoatDong?: number, tuNgay?: string, denNgay?: string, trangThai?: number): Observable<ReadPhieuThayDoiKhoDTO[]> {
    let params = new HttpParams();
    
    if (maHoatDong !== undefined && maHoatDong !== null && maHoatDong !== -1) {
        params = params.set('maHoatDong', maHoatDong.toString());
    }
    if (tuNgay) params = params.set('tuNgay', tuNgay);
    if (denNgay) params = params.set('denNgay', denNgay);
    if (trangThai !== undefined && trangThai !== null && trangThai !== -1) {
        params = params.set('trangThai', trangThai.toString());
    }

    return this.http.get<ReadPhieuThayDoiKhoDTO[]>(`${this.api}/loc-phieu-nhap`, { params });
  }

  // 9 Lọc phiếu xuất kho
  locPhieuXuatKho(maHoatDong?: number, tuNgay?: string, denNgay?: string, trangThai?: number): Observable<ReadPhieuThayDoiKhoDTO[]> {
    let params = new HttpParams();
    
    if (maHoatDong !== undefined && maHoatDong !== null && maHoatDong !== -1) {
        params = params.set('maHoatDong', maHoatDong.toString());
    }
    if (tuNgay) params = params.set('tuNgay', tuNgay);
    if (denNgay) params = params.set('denNgay', denNgay);
    if (trangThai !== undefined && trangThai !== null && trangThai !== -1) {
        params = params.set('trangThai', trangThai.toString());
    }

    return this.http.get<ReadPhieuThayDoiKhoDTO[]>(`${this.api}/loc-phieu-xuat`, { params });
  }
}
