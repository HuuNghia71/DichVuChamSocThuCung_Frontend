import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// ==========================================
// CÁC INTERFACE MAP VỚI DTO TỪ BACKEND
// ==========================================
export interface ThongKeXuatHangDTO {
  maHoatDong: number;
  tenHoatDong: string;
  tongTienXuat: number;
}

export interface ProductOrderDashboardDTO {
  tongSoDonHang: number;
  tongTienDonHang: number;
  donHangChoXacNhan: number;
  congNoNhaCungCap: number;
  thongKeXuatHang: ThongKeXuatHangDTO[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductOrderDashboardService {
  // Thay đổi URL prefix cho khớp với cấu hình proxy của bạn
  private api = '/api-ProductOrder/Dashboard'; 

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Gọi API lấy dữ liệu thống kê từ ngày A đến ngày B
   * @param tuNgay Định dạng string (vd: '2026-01-01')
   * @param denNgay Định dạng string (vd: '2026-01-31')
   */
  getThongKe(tuNgay: string, denNgay: string): Observable<ProductOrderDashboardDTO> {
    let params = new HttpParams()
      .set('tuNgay', tuNgay)
      .set('denNgay', denNgay);

    return this.http.get<ProductOrderDashboardDTO>(`${this.api}/thong-ke`, { 
      headers: this.getHeaders(),
      params: params 
    });
  }
}