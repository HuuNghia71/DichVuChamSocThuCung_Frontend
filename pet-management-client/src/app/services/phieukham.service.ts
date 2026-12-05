import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// ==========================================
// CÁC INTERFACE MAP VỚI DTO TỪ BACKEND
// ==========================================

export interface ReadPhieuKhamDTO {
  maPhieuKham: number;
  maDatLich?: number | null;
  maThuCung?: string | null;
  maKhachHang?: string | null;
  tenThuCung?: string | null;
  tenKhachHang?: string | null;
  soDienThoai?: string | null;
  ngayKham?: string | null;
  tongTien?: number | null;
  trangThai?: number | null; // 0 = Chờ khám, 1 = Đã xong
  nhietDo?: number | null;
  trieuChung?: string | null;
  ketLuanDoan?: string | null;
}

export interface ReadDetailPhieuKhamDTO extends ReadPhieuKhamDTO {
  nhietDo?: number | null;
  trieuChung?: string | null;
  ketLuanDoan?: string | null;
  tenTaiKhoan?: string | null;
  maThanhToan?: string | null;
}

export interface CreatePhieuKhamDTO {
  maDatLich?: number | null;
  maThuCung?: string | null;
  maKhachHang?: string | null;
  tenThuCung?: string | null;
  tenKhachHang?: string | null;
  soDienThoai?: string | null;
  tenTaiKhoan?: string | null;
  nhietDo?: number | null;
  trieuChung?: string | null;
}

export interface UpdatePhieuKhamDTO {
  nhietDo?: number | null;
  trieuChung?: string | null;
  ketLuanDoan?: string | null;
  tongTien?: number | null;
  trangThai?: number | null;
  maThanhToan?: string | null;
}

// ==========================================
// SERVICE GỌI API
// ==========================================

@Injectable({
  providedIn: 'root'
})
export class PhieukhamService {
  
  // 👉 Sửa lại prefix /api-boarding/PhieuKham nếu bạn dùng API Gateway hoặc Proxy
  private api = '/api-boarding/PhieuKham';

  constructor(private http: HttpClient) {}

  // 1. Lấy danh sách phiếu khám
  getAll(): Observable<ReadPhieuKhamDTO[]> {
    return this.http.get<ReadPhieuKhamDTO[]>(this.api);
  }

  // 2. Lấy chi tiết 1 phiếu khám
  getById(id: number): Observable<ReadDetailPhieuKhamDTO> {
    return this.http.get<ReadDetailPhieuKhamDTO>(`${this.api}/${id}`);
  }

  // 3. Tạo phiếu khám mới
  // API BE trả về object: { message: string, id: number }
  create(dto: CreatePhieuKhamDTO): Observable<any> {
    return this.http.post<any>(this.api, dto);
  }

  // 4. Cập nhật phiếu khám
  update(id: number, dto: UpdatePhieuKhamDTO): Observable<any> {
    return this.http.put<any>(`${this.api}/${id}`, dto);
  }

  // 5. Xóa phiếu khám
  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.api}/${id}`);
  }

  // 6. Lọc theo khoảng thời gian khám
  filterByDate(from: string, to: string): Observable<ReadPhieuKhamDTO[]> {
    let params = new HttpParams()
      .set('from', from)
      .set('to', to);
      
    return this.http.get<ReadPhieuKhamDTO[]>(`${this.api}/filter-by-date`, { params });
  }

  // 7. Lọc theo trạng thái
  filterByStatus(trangThai: number): Observable<ReadPhieuKhamDTO[]> {
    let params = new HttpParams().set('trangThai', trangThai.toString());
    return this.http.get<ReadPhieuKhamDTO[]>(`${this.api}/filter-by-status`, { params });
  }
}