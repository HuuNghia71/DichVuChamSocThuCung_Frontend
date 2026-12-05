import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PetDTO {
  maThuCung: string;
  tenThuCung?: string;
  maLoai?: string;      // Thêm mã loài
  tenLoai?: string;     
  giong?: string;
  gioiTinh?: string;
  canNang?: number;
  ngaySinh?: string;
  hinhAnh?: string;
  maKhachHang?: string; // Thêm mã khách hàng
  tenKhachHang?: string; // Thêm tên để hiện ở label
  soDienThoai?: string;  // Thêm SĐT để hiện ở label
  ngayTiemGanNhat?: string;
  soMuiDaTiem?: number;
}

export interface PetDetailDTO extends PetDTO {
  tiemPhongMui1?: string;
  tiemPhongMui2?: string;
  tiemPhongMui3?: string;
  thoiGianChuaTiem?: string;
  tienSuBenh?: string;
  tuoi?: string;
  ngaySinh?: string;   // nếu backend có
  gioiTinh?: string;   // nếu backend có
}

@Injectable({
  providedIn: 'root'
})
export class PetService {
  // Nên dùng một biến base URL dùng chung hoặc cấu hình proxy đồng nhất
  private api = '/api-authentication/ThuCung'; 

  constructor(private http: HttpClient) {}

  getAll(): Observable<PetDTO[]> {
    return this.http.get<PetDTO[]>(this.api);
  }

  getDetail(id: string): Observable<PetDetailDTO> {
    return this.http.get<PetDetailDTO>(`${this.api}/${id}`);
  }

  create(formData: FormData) {
    return this.http.post(this.api, formData, { responseType: 'text' });
  }

  update(formData: FormData) {
    return this.http.put(`${this.api}/update`, formData, { responseType: 'text' });
  }

  delete(id: string) {
    return this.http.delete(`${this.api}/${id}`, { responseType: 'text' });
  }

  filterLoai(maLoai: string) {
    return this.http.get<PetDTO[]>(`${this.api}/filter/loai`, { params: { maLoai } });
  }

  filterCanNang(min: number, max: number) {
    return this.http.get<PetDTO[]>(`${this.api}/filter/cannang`, { params: { min, max } });
  }

  filterTuoi(min: number, max: number) {
    return this.http.get<PetDTO[]>(`${this.api}/filter/tuoi`, { params: { tuoiMin: min, tuoiMax: max } });
  }

  filterTiem(min: number, max: number) {
    return this.http.get<PetDTO[]>(`${this.api}/filter/tiemphong`, { params: { min, max } });
  }

  filterTiemDai(canTiem: boolean) {
    return this.http.get<PetDTO[]>(`${this.api}/filter/tiemdai`, { params: { canTiem } });
  }

  updateTiem(id: string, body: any) {
    return this.http.put(`${this.api}/${id}/CapnhatTiemPhong`, body);
  }
  
  searchCustomer(keyword: string) {
    return this.http.get('/api-authentication/Khachhang/search', {
      params: { keyword }
    });
  }
}
