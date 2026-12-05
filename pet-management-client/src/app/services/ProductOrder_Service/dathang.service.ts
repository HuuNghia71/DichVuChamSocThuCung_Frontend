import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/* ============================
   1. DÙNG CHO TRANG CHỦ RESTOCK
============================ */
export interface ReadAllDatHangDTO {
  maPhieuDatHang: number;
  tenNhaCungCap?: string;
  ngayDat?: string | Date;
  trangThai: number; 
  ghiChu?: string;
  tongTien?: number;
}

/* ============================
   2. DÙNG CHO POPUP CHỌN HÀNG
============================ */
export interface ReadHangHoa_DatHangDTO {
  maHangHoa: string;
  maNhaCungCap: string;
  giaNhap: number;
  tenHang?: string;
  loaiHang?: string;
  tenNhaCungCap?: string;
  hinhAnh?: string;
  trangThai?: boolean;
  soLuongNguyenTon?: number;
  khoiLuongTinhTon?: number;
  donVi?: string;
  khoiLuongTinh?: number;
  donViKhoiLuongTinh?: string;
  soLuongDat?: number; 
}

/* ============================
   3. DÙNG KHI XÁC NHẬN ĐẶT HÀNG
============================ */
export interface CartItemRequest {
  maNhaCungCap: string;
  maHangHoa: string;
  soLuongDat: number;
  donGiaDat: number;
  ghiChu?: string;
}

export interface BulkOrderRequest {
  ghiChu?: string;
  cartItems: CartItemRequest[];
}

/* ============================
   4. DÙNG CHO NÚT XEM CHI TIẾT (🧾)
   Đã cập nhật SoLuongDaNhap và TrangThai để khớp Backend
============================ */
export interface ReadDetailDatHangDTO {
  maHangHoa: string;
  hinhAnh?: string;
  tenHang?: string;
  donVi?: string;
  soLuongDat: number;
  soLuongDaNhap: number; // Đã thêm để hiển thị lũy kế
  donGiaDat: number;
  trangThai?: number;    // 0: Chưa nhập, 1: Đủ, 2: Lệch
}

@Injectable({
  providedIn: 'root'
})
export class DathangService {
  private api = '/api-ProductOrder/DatHang';

  constructor(private http: HttpClient) { }

  getAll(): Observable<ReadAllDatHangDTO[]> {
    return this.http.get<ReadAllDatHangDTO[]>(this.api);
  }

  getHangHoaForOrder(): Observable<ReadHangHoa_DatHangDTO[]> {
    return this.http.get<ReadHangHoa_DatHangDTO[]>(`${this.api}/hang-hoa-for-order`);
  }

  getDetail(maPhieu: number): Observable<ReadDetailDatHangDTO[]> {
    return this.http.get<ReadDetailDatHangDTO[]>(`${this.api}/${maPhieu}/detail`);
  }

  createBulkOrder(request: BulkOrderRequest): Observable<any> {
    return this.http.post<any>(`${this.api}/bulk-create`, request);
  }
  
  deleteOrder(maPhieu: number): Observable<any> {
    return this.http.delete<any>(`${this.api}/${maPhieu}`);
  }

  locPhieuDatHang(tuNgay?: string, denNgay?: string, maNhaCungCap?: string, trangThai?: number): Observable<ReadAllDatHangDTO[]> {
    let params = new HttpParams();
    
    if (tuNgay) params = params.set('tuNgay', tuNgay);
    if (denNgay) params = params.set('denNgay', denNgay);
    if (maNhaCungCap) params = params.set('maNhaCungCap', maNhaCungCap);
    // Bỏ qua giá trị -1 vì -1 nghĩa là "Tất cả"
    if (trangThai !== undefined && trangThai !== null && trangThai !== -1) {
        params = params.set('trangThai', trangThai.toString());
    }

    return this.http.get<ReadAllDatHangDTO[]>(`${this.api}/loc-phieu-dat`, { params });
  }
}