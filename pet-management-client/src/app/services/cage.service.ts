import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChuongDTO {
  maChuong: number;
  tenChuong: string;
  kichCo: string;
  giaTheoNgay: number;
  soLuongToiDa?: number;
  trangThai: string;
}

export interface ThemChuongDTO {
  tenChuong?: string;
  kichCo?: string;
  soLuongToiDa?: number;
  giaTheoNgay?: number;
}

export interface SuaChuongDTO {
  maChuong: number;
  tenChuong?: string;
  kichCo?: string;
  soLuongToiDa?: number;
  giaTheoNgay?: number;
  maTrangThai?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CageService {

  private api = '/api-boarding/Chuong'; 

  constructor(private http: HttpClient) {}

  getAll(): Observable<ChuongDTO[]> {
    return this.http.get<ChuongDTO[]>(this.api);
  }

  create(dto: ThemChuongDTO): Observable<ChuongDTO> {
    return this.http.post<ChuongDTO>(this.api, dto);
  }

  update(dto: SuaChuongDTO): Observable<ChuongDTO> {
    return this.http.put<ChuongDTO>(this.api, dto);
  }

  delete(maChuong: number): Observable<any> {
    return this.http.delete(`${this.api}/${maChuong}`);
  }

  filterByKichCo(kichCo: string): Observable<ChuongDTO[]> {
    return this.http.get<ChuongDTO[]>(`${this.api}/loctheo-kichco`, { params: { kichCo } });
  }

  filterByTrangThai(n: number): Observable<any> {
    return this.http.get<any>(`${this.api}/loctheo-trangthai`, { params: { n } });
  }
}