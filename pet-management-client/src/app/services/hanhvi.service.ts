import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ThemHanhViDTO {
  tenChuong: string;
  maPhieuGui: number;
  tenHanhVi: string;
  loai?: string;
  thoiGianBatDau: Date;
  thoiLuong?: number;
  doTinCay?: number;
  mucDo?: string;
  duLieuRaw?: string;
}

export interface HanhViThuCungDTO {
  maPhieuGui: number;
  tenHanhVi: string;
  loai?: string;
  thoiGianBatDau: string;
  thoiLuong?: number;
  doTinCay?: number;
  mucDo?: string;
  duLieuRaw?: string;
  tenChuong?: string;
}

@Injectable({
  providedIn: 'root'
})
export class HanhviService {

  
  private api = '/api-boarding/Hanhvi'; 

  constructor(private http: HttpClient) {}

  getPhieuGui() {
    return this.http.get<any[]>('/api-boarding/Phieugui');
  }


  add(dto: ThemHanhViDTO): Observable<any> {
    return this.http.post(`${this.api}`, dto);
  }


  getAll(): Observable<HanhViThuCungDTO[]> {
    return this.http.get<HanhViThuCungDTO[]>(`${this.api}`);
  }


  getByPhieuGui(maPhieuGui: number): Observable<HanhViThuCungDTO[]> {
    return this.http.get<HanhViThuCungDTO[]>(
      `${this.api}/phieugui/${maPhieuGui}`
    );
  }

  getByDate(from: string, to: string): Observable<HanhViThuCungDTO[]> {
    return this.http.get<HanhViThuCungDTO[]>(
      `${this.api}/by-date`, { params: { from, to } }
    );
  }
}