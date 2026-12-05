import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/* ============================
   DTO Nhà cung cấp
============================ */

// Dùng cho thẻ <select> (chỉ cần mã và tên)
export interface NhaCungCap {
  maNhaCungCap: string;
  tenNhaCungCap?: string;
} 
export interface ReadALlNhaCungCapDTO {
  maNhaCungCap: string;
  tenNhaCungCap?: string;
  soDienThoai?: string;
  congNo?: number;
  trangThai?: boolean;
}

export interface ReadDetailNhaCungCapDTO {
  diaChi?: string;
  email?: string;
  tenNguoiLienHe?: string;
  maSoThue?: string;
}

export interface ReadHangHoa_NhaCungCapDTO {
  maHangHoa: string;
  tenHang?: string;
  giaNhap?: number;
  donVi?: string;
  hinhAnh?: string;
}

export interface ReadDatHang_NhaCungCapDTO {
  maPhieuDatHang: number;
  ngayDat?: Date;
  tongTien?: number;
  trangThai?: number;
  ghiChu?: string;
}

export interface CreateNhaCungCapDTO {
  tenNhaCungCap?: string;
  tenNguoiLienHe?: string;
  diaChi?: string;
  email?: string;
  soDienThoai?: string;
  maSoThue?: string;
}

export interface UpdateNhaCungCapDTO {
  tenNhaCungCap?: string;
  tenNguoiLienHe?: string;
  diaChi?: string;
  email?: string;
  soDienThoai?: string;
  maSoThue?: string;
}

// ... (các Interface DTO khác giữ nguyên như ở trên)

@Injectable({
  providedIn: 'root'
})
export class NhacungcapService {

  private api = '/api-ProductOrder/NhaCungCap';

  constructor(private http: HttpClient) { }

  /* =====================================
      1. Lấy danh sách gọn (Mã + Tên)
      Dùng cho thẻ <select>
  ===================================== */
  getAll(): Observable<NhaCungCap[]> {
    return this.http.get<NhaCungCap[]>(this.api);
  }

  /* =====================================
      2. Lấy danh sách đầy đủ
      Dùng cho trang quản lý Nhà cung cấp
  ===================================== */
  getAllFull(): Observable<ReadALlNhaCungCapDTO[]> {
    // Nếu trùng, bạn có thể thêm query param như: ?type=full
    return this.http.get<ReadALlNhaCungCapDTO[]>(`${this.api}/all`); 
  }

  // 3. Xem chi tiết NCC
  getDetail(maNCC: string): Observable<ReadDetailNhaCungCapDTO> {
    return this.http.get<ReadDetailNhaCungCapDTO>(`${this.api}/${maNCC}/detail`);
  }

  // 4. Xem danh sách sản phẩm của 1 NCC
  getProducts(maNCC: string): Observable<ReadHangHoa_NhaCungCapDTO[]> {
    return this.http.get<ReadHangHoa_NhaCungCapDTO[]>(`${this.api}/${maNCC}/products`);
  }

  // 5. Xem danh sách đặt hàng của NCC
  getOrders(maNCC: string): Observable<ReadDatHang_NhaCungCapDTO[]> {
    return this.http.get<ReadDatHang_NhaCungCapDTO[]>(`${this.api}/${maNCC}/orders`);
  }

  // 6. Thêm mới NCC
  create(dto: CreateNhaCungCapDTO): Observable<string> {
    return this.http.post<string>(this.api, dto);
  }

  // 7. Sửa thông tin NCC
  update(maNCC: string, dto: UpdateNhaCungCapDTO): Observable<string> {
    return this.http.put<string>(`${this.api}/${maNCC}`, dto);
  }

  // 8. Bật/Tắt trạng thái (Xóa mềm)
  toggleStatus(maNCC: string): Observable<string> {
    return this.http.patch<string>(`${this.api}/${maNCC}/status`, {});
  }
}