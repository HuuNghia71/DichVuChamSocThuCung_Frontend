import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PhieuGuiDTO {
  maPhieuGui: number;
  tenKhachHang: string;
  soDienThoai: string;
  tenThuCung: string;
  ngayGui: string;
  ngayNhan: string;
  tongTien: number;
  trangThai: string;
  laHoiVien: boolean;
  loaiKhach: string;
  maDatLich: number;
  maChuong?: number;
  maCombo?: number;
  soslotsudung?: number;
  ghiChu?: string;
  maTrangThai: number;
} 

@Injectable({
  providedIn: 'root'
})
export class PhieuguiService {
  private api = '/api-boarding/Phieugui'; 

  constructor(private http: HttpClient) {}

  getAll(): Observable<PhieuGuiDTO[]> {
    return this.http.get<PhieuGuiDTO[]>(this.api);
  }

  taoPhieu(dto: any): Observable<number> {
    return this.http.post<number>(`${this.api}/taophieu`, dto);
  }

  suaPhieu(dto: any): Observable<any> {
    return this.http.put(this.api, dto, { responseType: 'text' });
  }

  xoaPhieu(id: number): Observable<any> {
    return this.http.delete(`${this.api}/${id}`, { responseType: 'text' });
  }

  search(keyword: string): Observable<PhieuGuiDTO[]> {
    return this.http.get<PhieuGuiDTO[]>(`${this.api}/search`, { params: { keyword } });
  }

  filterByStatus(maTrangThai: number): Observable<PhieuGuiDTO[]> {
    return this.http.get<PhieuGuiDTO[]>(`${this.api}/filter-by-trangthai`, { params: { maTrangThai } });
  }

  getCages(): Observable<any[]> {
    return this.http.get<any[]>('/api-boarding/Chuong'); 
  }

  getCombos(): Observable<any[]> {
    return this.http.get<any[]>('/api-boarding/Combo');
  }

  filterByNgayGui(from: string, to: string): Observable<PhieuGuiDTO[]> {
    return this.http.get<PhieuGuiDTO[]>(
      `${this.api}/filter-by-ngay-gui`,
      { params: { from, to } }
    );
  }
  
  filterByNgayNhan(from: string, to: string): Observable<PhieuGuiDTO[]> {
    return this.http.get<PhieuGuiDTO[]>(
      `${this.api}/filter-by-ngay-nhan`,
      { params: { from, to } }
    );
  }

  getByChuong(maChuong: number): Observable<PhieuGuiDTO[]> {
    return this.http.get<PhieuGuiDTO[]>(
      `${this.api}/chuong/${maChuong}/trangthai`
    );
  }

  filterDatLichByDate(from: string, to: string, type: 'ngayhen' | 'ngaydat' = 'ngayhen'): Observable<any[]> {
    return this.http.get<any[]>(`/api-boarding/DatLich/filter-by-date`, {
      params: { from, to, type }
    });
  }

  hoanThanhPhieu(maPhieuGui: number): Observable<any> {
    return this.http.put(`${this.api}/hoanthanh/${maPhieuGui}`, {}, { responseType: 'text' });
  }
}