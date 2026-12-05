import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// ==========================================
// CÁC INTERFACE MAP VỚI DTO TỪ BACKEND
// ==========================================
export interface BoardingDashboardDTO {
  tongSoPhieuGui: number;
  tongTienPhieuGui: number;
  tongSoPhieuKham: number;
  tongTienPhieuKham: number;
  lichHenChoXacNhan: number;
}

@Injectable({
  providedIn: 'root'
})
export class BoardingDashboardService {
  // Thay đổi URL prefix cho khớp với cấu hình proxy của bạn
  private api = '/api-boarding/Dashboard';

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
  getThongKe(tuNgay: string, denNgay: string): Observable<BoardingDashboardDTO> {
    let params = new HttpParams()
      .set('tuNgay', tuNgay)
      .set('denNgay', denNgay);

    return this.http.get<BoardingDashboardDTO>(`${this.api}/thong-ke`, { 
      headers: this.getHeaders(),
      params: params 
    });
  }
}