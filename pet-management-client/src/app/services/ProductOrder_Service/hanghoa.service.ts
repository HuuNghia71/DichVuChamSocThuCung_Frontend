import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/* ============================
   DTO đọc danh sách
============================ */
export interface HangHoa {
  maHangHoa: string;
  tenHang?: string;
  loaiHang?: string;
  tenNhaCungCap?: string;
  hinhAnh?: string;
  trangThai?: boolean;
}

/* ============================
   DTO chi tiết
============================ */
export interface HangHoaDetail {
  giaNhap?: number;
  giaBan?: number;
  ngayTao?: Date;
  soLuongNguyenTon?: number;
  donVi?: string;
  khoiLuongTinhTon?: number;
  khoiLuongTinh?: number;
  donViKhoiLuongTinh?: string;
  moTa?: string;
  maVach?: string;
}

/* ============================
   DTO Loại hàng & Mô tả
============================ */
export interface LoaiHangHoa {
  maLoai: string;
  tenLoai?: string;
}

export interface DetailLoaiHangHoa {
  moTa?: string;
}

/* ============================
   DTO tạo mới & cập nhật
============================ */
export interface CreateHangHoa {
  maHangHoa: string;
  tenHang?: string;
  maLoai?: string;
  maNhaCungCap?: string;
  fileHinhAnh?: File;
  donVi?: string;
  khoiLuongTinh?: number;
  donViKhoiLuongTinh?: string;
  giaNhap?: number;
  giaBan?: number;
  moTa?: string;
  maVach?: string;
}

export interface UpdateHangHoa {
  tenHang?: string;
  maLoai?: string;
  maNhaCungCap?: string;
  fileHinhAnh?: File;
  donVi?: string;
  khoiLuongTinh?: number;
  donViKhoiLuongTinh?: string;
  giaNhap?: number;
  giaBan?: number;
  trangThai?: boolean;
  moTa?: string;
  maVach?: string;
}

/* ============================
   DTO dùng cho Bán hàng
============================ */
export interface ReadHangHoaBanDTO {
  maHangHoa: string;
  tenHang?: string;
  hinhAnh?: string;
  donVi?: string;
  khoiLuongTinh?: number;
  donViKhoiLuongTinh?: string;
  giaBan?: number;
  tenLoai?: string;
  soLuongNguyenTon?: number;
  trangThai?: number;
}

@Injectable({
  providedIn: 'root'
})
export class HanghoaService {

  private api = '/api-ProductOrder/HangHoa';

  constructor(private http: HttpClient) { }

  /* ===================================
     CÁC API CŨ
  =================================== */
  getAll(): Observable<HangHoa[]> {
    return this.http.get<HangHoa[]>(this.api);
  }

  getById(id: string): Observable<HangHoaDetail> {
    return this.http.get<HangHoaDetail>(`${this.api}/${id}`);
  }

  create(dto: CreateHangHoa): Observable<any> {
    const formData = new FormData();
    formData.append('MaHangHoa', dto.maHangHoa);
    if (dto.tenHang) formData.append('TenHang', dto.tenHang);
    if (dto.maLoai) formData.append('MaLoai', dto.maLoai);
    if (dto.maNhaCungCap) formData.append('MaNhaCungCap', dto.maNhaCungCap);
    if (dto.fileHinhAnh) formData.append('FileHinhAnh', dto.fileHinhAnh);
    if (dto.donVi) formData.append('DonVi', dto.donVi);
    if (dto.donViKhoiLuongTinh) formData.append('DonViKhoiLuongTinh', dto.donViKhoiLuongTinh);
    if (dto.moTa) formData.append('MoTa', dto.moTa);
    if (dto.maVach) formData.append('MaVach', dto.maVach);

    if (dto.khoiLuongTinh !== null && dto.khoiLuongTinh !== undefined) formData.append('KhoiLuongTinh', dto.khoiLuongTinh.toString());
    if (dto.giaNhap !== null && dto.giaNhap !== undefined) formData.append('GiaNhap', dto.giaNhap.toString());
    if (dto.giaBan !== null && dto.giaBan !== undefined) formData.append('GiaBan', dto.giaBan.toString());

    return this.http.post(this.api, formData);
  }

  update(id: string, dto: UpdateHangHoa): Observable<any> {
    const formData = new FormData();
    if (dto.tenHang) formData.append('TenHang', dto.tenHang);
    if (dto.maLoai) formData.append('MaLoai', dto.maLoai);
    if (dto.maNhaCungCap) formData.append('MaNhaCungCap', dto.maNhaCungCap);
    if (dto.fileHinhAnh) formData.append('FileHinhAnh', dto.fileHinhAnh);
    if (dto.donVi) formData.append('DonVi', dto.donVi);
    if (dto.donViKhoiLuongTinh) formData.append('DonViKhoiLuongTinh', dto.donViKhoiLuongTinh);
    if (dto.moTa) formData.append('MoTa', dto.moTa);
    if (dto.maVach) formData.append('MaVach', dto.maVach);
    if (dto.khoiLuongTinh !== null && dto.khoiLuongTinh !== undefined) formData.append('KhoiLuongTinh', dto.khoiLuongTinh.toString());
    if (dto.giaNhap !== null && dto.giaNhap !== undefined) formData.append('GiaNhap', dto.giaNhap.toString());
    if (dto.giaBan !== null && dto.giaBan !== undefined) formData.append('GiaBan', dto.giaBan.toString());
    if (dto.trangThai !== null && dto.trangThai !== undefined) formData.append('TrangThai', dto.trangThai.toString());

    return this.http.put(`${this.api}/${id}`, formData);
  }

  search(keyword: string): Observable<HangHoa[]> {
    return this.http.get<HangHoa[]>(`${this.api}/search?keyword=${keyword}`);
  }

  getByLoai(maLoai: string): Observable<HangHoa[]> {
    return this.http.get<HangHoa[]>(`${this.api}/loai/${maLoai}`);
  }

  getByNhaCungCap(maNCC: string): Observable<HangHoa[]> {
    return this.http.get<HangHoa[]>(`${this.api}/nhacungcap/${maNCC}`);
  }

  getAllLoaiHang(): Observable<LoaiHangHoa[]> {
    return this.http.get<LoaiHangHoa[]>(`${this.api}/loai-hang`);
  }

  getDetailLoaiHang(id: string): Observable<DetailLoaiHangHoa> {
    return this.http.get<DetailLoaiHangHoa>(`${this.api}/${id}/detail`);
  }

  /* ===================================
     API MỚI: DÀNH CHO TRANG BÁN HÀNG
  =================================== */
  getDanhSachBan(): Observable<ReadHangHoaBanDTO[]> {
    return this.http.get<ReadHangHoaBanDTO[]>(`${this.api}/danh-sach-ban`);
  }

  getDanhSachBanFiltered(maLoai?: string, sapXep?: string): Observable<ReadHangHoaBanDTO[]> {
    let params: any = {};
    if (maLoai) params.maLoai = maLoai;
    if (sapXep) params.sapXep = sapXep;
    return this.http.get<ReadHangHoaBanDTO[]>(`${this.api}/danh-sach-ban-filter`, { params });
  }
}