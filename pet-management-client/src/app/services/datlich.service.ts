import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

/* =========================================================
   CÁC INTERFACE DTO ĐẶT LỊCH
========================================================= */
export interface CreateDatLichDTO {
  ngayHen?: string | Date;
  maKhachHang?: string;
  maThuCung?: string;
  loaiDichVu?: number; // 1 = Gửi, 2 = Khám
  ghiChu?: string;
}

export interface UpdateDatLichDTO {
  ngayHen?: string | Date;
  ghiChu?: string;
  trangThai?: number; // 0: Chờ xác nhận, 1: Đã xác nhận, 2: Hoàn thành, 3: Đã hủy
}

export interface ReadDatLichDTO {
  maDatLich: number;
  ngayDat?: string | Date;
  ngayHen?: string | Date;
  maKhachHang?: string;
  maThuCung?: string;
  loaiDichVu?: number;
  ghiChu?: string;
  trangThai?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DatlichService {
  // Điều chỉnh đường dẫn API cho khớp với cấu hình proxy hoặc môi trường của bạn
  private api = '/api-boarding/DatLich'; 

  constructor(private http: HttpClient) { }

  /**
   * Lấy token từ localStorage gắn vào header xác thực
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * LẤY DANH SÁCH TẤT CẢ LỊCH ĐẶT
   */
  getAllDatLich(): Observable<ReadDatLichDTO[]> {
    return this.http.get<ReadDatLichDTO[]>(this.api, { headers: this.getHeaders() });
  }

  /**
   * LẤY CHI TIẾT 1 LỊCH ĐẶT THEO ID
   */
  getDatLichById(id: number): Observable<ReadDatLichDTO> {
    return this.http.get<ReadDatLichDTO>(`${this.api}/${id}`, { headers: this.getHeaders() });
  }

  /**
   * TẠO MỚI LỊCH ĐẶT
   */
  taoDatLich(request: CreateDatLichDTO): Observable<any> {
    return this.http.post<any>(this.api, request, { headers: this.getHeaders() });
  }

  /**
   * CẬP NHẬT LỊCH ĐẶT
   */
  capNhatDatLich(id: number, request: UpdateDatLichDTO): Observable<any> {
    return this.http.put<any>(`${this.api}/${id}`, request, { headers: this.getHeaders() });
  }

  /**
   * XÓA / HỦY LỊCH ĐẶT
   */
  xoaDatLich(id: number): Observable<any> {
    return this.http.delete<any>(`${this.api}/${id}`, { headers: this.getHeaders() });
  }
}