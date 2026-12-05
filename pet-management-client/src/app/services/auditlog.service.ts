import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AuditLog {
  maLog: number;
  maTaiKhoan: string;
  tenDangNhap: string;
  hanhDong: string;
  doiTuong: string;
  noiDungChiTiet: string;
  thoiGian: Date;
  diaChiIp: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuditLogService {

  // đổi thành URL backend của bạn nếu khác
  private api = 'https://localhost:7167/api/AuditLog';

  constructor(private http: HttpClient) { }

  /**
   * Lấy toàn bộ lịch sử hoạt động
   */
  getAll(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.api);
  }

  /**
   * Lọc theo tên đăng nhập và ngày
   */
  filter(
    tenDangNhap?: string,
    fromDate?: string,
    toDate?: string
  ): Observable<AuditLog[]> {

    let params = new HttpParams();

    if (tenDangNhap && tenDangNhap.trim() !== '') {
      params = params.set('tenDangNhap', tenDangNhap.trim());
    }

    if (fromDate) {
      params = params.set('fromDate', fromDate);
    }

    if (toDate) {
      params = params.set('toDate', toDate);
    }

    return this.http.get<AuditLog[]>(
      `${this.api}/filter`,
      { params }
    );
  }

}