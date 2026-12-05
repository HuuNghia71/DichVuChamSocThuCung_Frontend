import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ComboDTO {
  maCombo: number;
  tenCombo?: string;
  loaiCombo?: number; // 1 = % , 2 = tiền mặt
  triGia?: number;
}

export interface ReadThanhToanDTO {
  maThanhToan: number;
  loaiGiaoDich?: number; // 1 = Tiền hàng, 2 = Trả công nợ
  tongTien?: number;
  maCombo?: number;
  tenCombo?: string;
  thanhTien?: number;
  phuongThucThanhToan?: number; // 1 = Tiền mặt, 2 = Chuyển khoản
  ngayThanhToan?: string | Date;
  tenTaiKhoan?: string;
  maPhieuTdk?: number;
}

export interface CreateThanhToanDTO {
  loaiGiaoDich?: number;
  tongTien?: number;
  maCombo?: number;
  phuongThucThanhToan?: number;
  tenTaiKhoan?: string;
  maPhieuTdk?: number;
}

export interface UpdateThanhToanDTO {
  loaiGiaoDich?: number;
  tongTien?: number;
  maCombo?: number;
  phuongThucThanhToan?: number;
  maPhieuTdk?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ThanhToanService {
  // Điều chỉnh đường dẫn API cho khớp với hệ thống của bạn (ví dụ thông qua proxy)
  private api = '/api-ProductOrder/ThanhToan';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // 1. Lấy danh sách toàn bộ thanh toán
  getAllThanhToan(): Observable<ReadThanhToanDTO[]> {
    return this.http.get<ReadThanhToanDTO[]>(this.api, { headers: this.getHeaders() });
  }

  // 2. Lấy chi tiết thanh toán theo ID
  getThanhToanById(id: number): Observable<ReadThanhToanDTO> {
    return this.http.get<ReadThanhToanDTO>(`${this.api}/${id}`, { headers: this.getHeaders() });
  }

  // 3. Lấy danh sách Combo đưa vào thẻ <select>
  getCombosSelect(): Observable<ComboDTO[]> {
    return this.http.get<ComboDTO[]>(`${this.api}/combos-select`, { headers: this.getHeaders() });
  }

  // 4. Thêm thanh toán mới
  createThanhToan(dto: CreateThanhToanDTO): Observable<any> {
    return this.http.post<any>(this.api, dto, { headers: this.getHeaders() });
  }

  // 5. Cập nhật thanh toán
  updateThanhToan(id: number, dto: UpdateThanhToanDTO): Observable<any> {
    return this.http.put<any>(`${this.api}/${id}`, dto, { headers: this.getHeaders() });
  }

  // 6. Xóa thanh toán
  deleteThanhToan(id: number): Observable<any> {
    return this.http.delete<any>(`${this.api}/${id}`, { headers: this.getHeaders() });
  }

  // 7. Lọc nâng cao (Loại giao dịch, Combo, Phương thức, Ngày, Lẻ/Hóa đơn)
  // laXuatLe: true (có MaPhieuTdk - xuất lẻ), false (không có - theo hóa đơn)
  filterThanhToan(
    loaiGiaoDich?: number, 
    maCombo?: number, 
    phuongThucThanhToan?: number, 
    tuNgay?: string, 
    denNgay?: string, 
    laXuatLe?: boolean
  ): Observable<ReadThanhToanDTO[]> {
    let params = new HttpParams();

    if (loaiGiaoDich !== undefined && loaiGiaoDich !== null && loaiGiaoDich !== -1) {
      params = params.set('loaiGiaoDich', loaiGiaoDich.toString());
    }
    if (maCombo !== undefined && maCombo !== null && maCombo !== -1) {
      params = params.set('maCombo', maCombo.toString());
    }
    if (phuongThucThanhToan !== undefined && phuongThucThanhToan !== null && phuongThucThanhToan !== -1) {
      params = params.set('phuongThucThanhToan', phuongThucThanhToan.toString());
    }
    if (tuNgay) {
      params = params.set('tuNgay', tuNgay);
    }
    if (denNgay) {
      params = params.set('denNgay', denNgay);
    }
    if (laXuatLe !== undefined && laXuatLe !== null) {
      params = params.set('laXuatLe', laXuatLe.toString());
    }

    return this.http.get<ReadThanhToanDTO[]>(`${this.api}/filter`, { headers: this.getHeaders(), params });
  }
}