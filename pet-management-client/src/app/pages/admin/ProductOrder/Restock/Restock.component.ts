import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NhacungcapService, NhaCungCap } from '../../../../services/ProductOrder_Service/nhacungcap.service'; 

// 1. THÊM IMPORT INTERFACE Ở ĐÂY
import { 
  DathangService, 
  ReadAllDatHangDTO, 
  ReadHangHoa_DatHangDTO,
  ReadDetailDatHangDTO
} from '../../../../services/ProductOrder_Service/dathang.service';

import { NotificationComponent } from '../../../../shared/components/notification.component';

// THÊM IMPORT 2 COMPONENT CON VÀO ĐÂY
import { RestockFormComponent } from '../Restock/Restock-form/Restock-form.component';
import { RestockDetailComponent } from '../Restock/Restock-detail/Restock-detail.component';

// IMPORT THƯ VIỆN VẼ PDF
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

const pdfMakeX: any = pdfMake;
pdfMakeX.vfs = (pdfFonts as any).pdfMake ? (pdfFonts as any).pdfMake.vfs : (pdfFonts as any).vfs;
@Component({
  selector: 'app-restock',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NotificationComponent,
    // 3. KHAI BÁO 2 COMPONENT VÀO MẢNG IMPORTS NÀY
    RestockFormComponent,
    RestockDetailComponent
  ],
  templateUrl: './Restock.html',
  styleUrls: ['./Restock.css']
})
export class RestockComponent implements OnInit {

  @ViewChild(NotificationComponent)
  notify!: NotificationComponent;

  orders: ReadAllDatHangDTO[] = [];
  keyword: string = '';

  expandedOrderId: number | null = null;
  orderDetails: ReadDetailDatHangDTO[] = [];
  isLoadingDetail: boolean = false;

  tuNgay: string = '';
  denNgay: string = '';
  trangThai: number = -1;

  maNhaCungCap: string = ''; 
  nhaCungCaps: NhaCungCap[] = [];

  constructor(
    private service: DathangService,
    private router: Router,
    private nccService: NhacungcapService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
    this.loadNhaCungCaps();

    // Tự động tải lại dữ liệu khi chuyển menu hướng điều hướng
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.load();
        this.cdr.detectChanges();
      });
  }

  loadNhaCungCaps() {
    this.nccService.getAll().subscribe({
      next: (res) => this.nhaCungCaps = res,
      error: (err) => console.error('Lỗi tải danh sách NCC', err)
    });
  }


  // ==========================================
  // LOGIC XEM GHI CHÚ
  // ==========================================
  selectedNote: string | null = null;

  viewNote(note: string | undefined) {
    if (note) {
      this.selectedNote = note;
    }
  }

  closeNote() {
    this.selectedNote = null;
  }
  // ==========================================
  // LOGIC XEM CHI TIẾT (EXPAND ROW)
  // ==========================================
  

  toggleDetail(maPhieu: number) {
    // Nếu click lại vào chính dòng đang mở -> Đóng nó lại
    if (this.expandedOrderId === maPhieu) {
      this.expandedOrderId = null;
      this.orderDetails = [];
      
      return;
    }

    // Mở dòng mới và gọi API lấy chi tiết
    this.expandedOrderId = maPhieu;
    this.isLoadingDetail = true;

    this.service.getDetail(maPhieu).subscribe({
      next: (res) => {
        this.orderDetails = res;
        this.isLoadingDetail = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoadingDetail = false;
        this.notify.show('Lỗi tải chi tiết phiếu đặt ❌', 'error');
      }
    });
  }

  // Hàm load ảnh cho bảng chi tiết
  getImage(path?: string): string {
    if (!path) return 'assets/no-image.png';
    return `https://localhost:7224/07_Images/Products/${path}`; 
  }

  /*==========================================
      LOAD DANH SÁCH ĐƠN ĐẶT HÀNG
  ==========================================*/
  load() {
    // Gọi API lọc thay vì getAll()
    this.service.locPhieuDatHang(
      this.tuNgay || undefined, 
      this.denNgay || undefined, 
      this.maNhaCungCap || undefined,
      this.trangThai
    ).subscribe({
      next: (res) => {
        this.orders = [...res];
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.notify?.show(err.error?.message || 'Lỗi tải danh sách phiếu đặt hàng ❌', 'error');
      }
    });
  }

  /*==========================================
      BỘ LỌC TÌM KIẾM NHANH (Mã phiếu hoặc Tên NCC)
  ==========================================*/
  get filteredOrders(): ReadAllDatHangDTO[] {
    if (!this.keyword.trim()) {
      return this.orders;
    }

    const key = this.keyword.toLowerCase().trim();
    
    // Loại bỏ dấu phẩy, dấu chấm, khoảng trắng và chữ 'đ' để tìm đúng số tiền thuần túy
    const numberKey = key.replace(/[,.đ\s]/g, '');

    return this.orders.filter(x =>
      x.maPhieuDatHang.toString().includes(key) ||
      (x.ghiChu ?? '').toLowerCase().includes(key) ||
      // Kiểm tra xem chuỗi số tiền có chứa từ khóa số người dùng nhập hay không
      (x.tongTien != null && numberKey !== '' && x.tongTien.toString().includes(numberKey))
    );
  }

  resetFilter() {
    this.tuNgay = '';
    this.denNgay = '';
    this.maNhaCungCap = '';
    this.trangThai = -1;
    this.keyword = '';
    this.load(); // Tải lại toàn bộ
  }

  // ==========================================
  // LOGIC ĐIỀU KHIỂN FORM THÊM MỚI (STEP 1 & 2)
  // ==========================================
  showStep1 = false;
  showStep2 = false;
  cartData: ReadHangHoa_DatHangDTO[] = [];

  openAddOrder() {
    this.showStep1 = true;
    this.showStep2 = false;
  }

  goToStep2(selectedData: ReadHangHoa_DatHangDTO[]) {
    this.cartData = selectedData;
    this.showStep1 = false;
    this.showStep2 = true;
  }

  closeForms() {
    this.showStep1 = false;
    this.showStep2 = false;
  }

  finishOrder() {
    this.closeForms();
    this.load(); // Load lại bảng danh sách
    this.notify.show('Tách và tạo các đơn hàng thành công 🎉', 'success');
  }

  /*==========================================
      HÀM XỬ LÝ XÓA / HỦY PHIẾU ĐẶT HÀNG
  ==========================================*/
  deleteOrder(maPhieu: number) {
    // 1. Hiện popup xác nhận để tránh người dùng bấm nhầm
    if (confirm(`Bạn có chắc chắn muốn hủy và xóa hoàn toàn phiếu đặt hàng #${maPhieu} không?`)) {
      
      // 2. Gọi service gửi yêu cầu DELETE xuống C# Backend
      this.service.deleteOrder(maPhieu).subscribe({
        next: (res) => {
          // Hiện thông báo xanh thành công
          this.notify.show(res.message || 'Xóa phiếu đặt hàng thành công 🎉', 'success');
          
          // Tải lại bảng danh sách để cập nhật dữ liệu mới nhất
          this.load(); 
        },
        error: (err) => {
          // Nếu Backend trả về lỗi (ví dụ đơn đã nhập kho), hiện thông báo đỏ
          this.notify.show(err.error?.message || 'Hủy phiếu đặt thất bại ❌', 'error');
        }
      });
    }
  }

  /*==========================================
      LOGIC IN PHIẾU ĐẶT HÀNG TRỰC TIẾP
  ==========================================*/
  printOrder(order: ReadAllDatHangDTO) {
    // Gọi API lấy chi tiết các món hàng của phiếu này trước khi in
    this.service.getDetail(order.maPhieuDatHang).subscribe({
      next: (details) => {
        this.generateSinglePdf(order, details);
      },
      error: () => {
        this.notify.show('Lỗi tải dữ liệu để in ❌', 'error');
      }
    });
  }

  generateSinglePdf(order: ReadAllDatHangDTO, details: ReadDetailDatHangDTO[]) {
    const docDefinition = this.buildPdfDefinition(order, details);
    
    // Tên file lưu xuống máy
    const fileName = `PhieuDatHang_${order.maPhieuDatHang}_${order.tenNhaCungCap}.pdf`;

    if (pdfMakeX && typeof pdfMakeX.createPdf === 'function') {
      pdfMakeX.createPdf(docDefinition).download(fileName);
    } 
    else if (pdfMakeX.default && typeof pdfMakeX.default.createPdf === 'function') {
      pdfMakeX.default.createPdf(docDefinition).download(fileName);
    } 
    else {
      this.notify.show("Lỗi khởi tạo thư viện in PDF!", "error");
    }
  }

  buildPdfDefinition(order: ReadAllDatHangDTO, details: ReadDetailDatHangDTO[]): any {
    const tableBody: any[][] = [
      [
        { text: 'STT', bold: true, alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'Tên hàng hóa/dịch vụ', bold: true, alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'Đơn vị tính', bold: true, alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'Số lượng', bold: true, alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'Đơn giá\n(VNĐ)', bold: true, alignment: 'center', margin: [0, 5, 0, 5] },
        { text: 'Thành tiền (VNĐ)', bold: true, alignment: 'center', margin: [0, 5, 0, 5] }
      ]
    ];

    details.forEach((item, index) => {
      tableBody.push([
        { text: (index + 1).toString(), alignment: 'center', margin: [0, 5, 0, 5] },
        { text: item.tenHang || 'Chưa rõ tên', margin: [0, 5, 0, 5] },
        { text: item.donVi || '-', alignment: 'center', margin: [0, 5, 0, 5] },
        { text: (item.soLuongDat || 0).toString(), alignment: 'center', margin: [0, 5, 0, 5] },
        { text: (item.donGiaDat || 0).toLocaleString('vi-VN'), alignment: 'right', margin: [0, 5, 0, 5] },
        { text: ((item.soLuongDat || 0) * (item.donGiaDat || 0)).toLocaleString('vi-VN'), alignment: 'right', margin: [0, 5, 0, 5] }
      ]);
    });

    return {
      content: [
        { text: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', alignment: 'center', bold: true, fontSize: 13 },
        { text: 'Độc lập – Tự do – Hạnh phúc', alignment: 'center', bold: true, fontSize: 13, decoration: 'underline', margin: [0, 0, 0, 30] },
        { text: `PHIẾU ĐẶT HÀNG #${order.maPhieuDatHang}`, alignment: 'center', bold: true, fontSize: 20, margin: [0, 0, 0, 25] },
        
        { text: `Kính gửi: Công ty ${order.tenNhaCungCap}`, margin: [0, 0, 0, 10] },
        { text: 'MST: .....................................................................', margin: [0, 0, 0, 20] },
        { text: 'Nội dung đặt hàng như sau:', bold: true, margin: [0, 0, 0, 10] },
        
        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto', 'auto', 'auto'], 
            body: tableBody
          },
          margin: [0, 0, 0, 20]
        },

        { text: `Tổng cộng: ${(order.tongTien || 0).toLocaleString('vi-VN')} VNĐ`, bold: true, margin: [0, 0, 0, 10] },
        { text: '(Bằng chữ): ........................................................................................................................', margin: [0, 0, 0, 10] },
        { text: 'Thời gian giao hàng: .........................................................................................................', margin: [0, 0, 0, 10] },
        { text: 'Địa điểm giao hàng: ..........................................................................................................', margin: [0, 0, 0, 10] },
        { text: 'Hình thức thanh toán: [Chuyển khoản / tiền mặt / công nợ...]', margin: [0, 0, 0, 10], bold: true },
        { text: `Ghi chú thêm: ${order.ghiChu || '.........................................................................................'}`, margin: [0, 0, 0, 30] },

        {
          columns: [
            { text: 'Người lập phiếu\n(Ký, ghi rõ họ tên)', alignment: 'center', italics: true, bold: true },
            { text: 'Trưởng bộ phận\n(Ký duyệt)', alignment: 'center', italics: true, bold: true },
            { text: 'Bên nhận đơn hàng\n(Ký xác nhận)', alignment: 'center', italics: true, bold: true }
          ]
        }
      ],
      defaultStyle: { fontSize: 12, lineHeight: 1.2 }
    };
  }
}