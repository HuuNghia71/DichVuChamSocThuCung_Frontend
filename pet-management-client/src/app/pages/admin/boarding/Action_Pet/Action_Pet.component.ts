import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HanhviService, HanhViThuCungDTO } from '../../../../services/hanhvi.service';

@Component({
  selector: 'app-action-pet',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './Action_Pet.html',
  styleUrls: ['./Action_Pet.css']
})
export class ActionPetComponent implements OnInit, OnDestroy {

  // =====================
  // DATA
  // =====================
  listHanhVi: HanhViThuCungDTO[] = [];
  listHanhViGoc: HanhViThuCungDTO[] = [];
  listPhieu: any[] = [];   // ✅ FIX THIẾU BIẾN

  // =====================
  // FILTER
  // =====================
  filterMaPhieu: number | null = null;
  fromDate: string = '';
  toDate: string = '';

  // =====================
  // AUTO REFRESH
  // =====================
  private intervalId: any;

  constructor(
    private hanhviService: HanhviService,
    private cdr: ChangeDetectorRef
  ) {}

  // =====================
  // INIT
  // =====================
  ngOnInit(): void {
    this.loadData();
    this.loadPhieu(); // ✅ FIX

    this.intervalId = setInterval(() => {
      this.loadData();
    }, 10000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  // =====================
  // LOAD PHIẾU GỬI
  // =====================
  loadPhieu() {
    this.hanhviService.getPhieuGui().subscribe({
      next: (res) => {
        this.listPhieu = res;
        this.cdr.detectChanges();
      },
      error: (err) =>
        console.error('Lỗi load phiếu gửi:', err)
    });
  }

  // =====================
  // LOAD DATA
  // =====================
  loadData() {
    // ❌ Nếu đang filter thì KHÔNG auto load nữa
    if (this.filterMaPhieu !== null || (this.fromDate && this.toDate)) {
      return;
    }
  
    this.hanhviService.getAll().subscribe({
      next: (res) => {
        const sorted = this.mapAndSort(res);
        this.listHanhVi = sorted;
        this.listHanhViGoc = sorted;
        this.cdr.detectChanges();
      }
    });
  }

  // =====================
  // HELPER: MAP & SORT
  // =====================
  private mapAndSort(res: any[]): HanhViThuCungDTO[] {
    const mapped = res.map((h: any) => ({
      maPhieuGui: h.maPhieuGui ?? h.MaPhieuGui,
      tenHanhVi: h.tenHanhVi ?? h.TenHanhVi,
      loai: h.loai ?? h.Loai,
      thoiGianBatDau: h.thoiGianBatDau ?? h.ThoiGianBatDau,
      thoiLuong: h.thoiLuong ?? h.ThoiLuong,
      doTinCay: h.doTinCay ?? h.DoTinCay,
      mucDo: h.mucDo ?? h.MucDo,
      duLieuRaw: h.duLieuRaw ?? h.DuLieuRaw,
      tenChuong: h.tenChuong ?? h.TenChuong
    }));

    return mapped.sort((a, b) =>
      new Date(b.thoiGianBatDau).getTime() - new Date(a.thoiGianBatDau).getTime()
    );
  }

  // =====================
  // FILTER BY PHIẾU
  // =====================
  filterByPhieu() {
    if (this.filterMaPhieu === null) {
      this.listHanhVi = this.listHanhViGoc;
      return;
    }

    // Khi lọc theo phiếu, hãy xóa trắng lọc ngày để tránh xung đột logic
    this.fromDate = '';
    this.toDate = '';

    this.hanhviService.getByPhieuGui(this.filterMaPhieu)
      .subscribe({
        next: (res) => {
          this.listHanhVi = this.mapAndSort(res);
          this.cdr.detectChanges();
        },
        error: (err) =>
          console.error('Lỗi filter phiếu gửi:', err)
      });
  }

  // =====================
  // FILTER BY DATE
  // =====================
  filterByDate() {
    if (!this.fromDate || !this.toDate) return;
  
    this.filterMaPhieu = null;
  
    const from = this.fromDate + 'T00:00:00';
    const to = this.toDate + 'T23:59:59';
  
    this.hanhviService.getByDate(from, to)
      .subscribe({
        next: (res) => {
          this.listHanhVi = this.mapAndSort(res);
          this.cdr.detectChanges();
        }
      });
  }

  // =====================
  // RESET
  // =====================
  resetFilter() {
    this.filterMaPhieu = null;
    this.fromDate = '';
    this.toDate = '';
    // Gọi loadData để lấy lại toàn bộ danh sách mới nhất từ server
    this.loadData();
  }
}