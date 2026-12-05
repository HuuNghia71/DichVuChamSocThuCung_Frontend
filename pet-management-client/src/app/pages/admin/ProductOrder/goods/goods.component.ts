import { Component, OnInit, HostListener, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { GoodsFormComponent } from './goods-form/goods-form.component';
import { NotificationComponent } from '../../../../shared/components/notification.component';
import {
  HanghoaService,
  HangHoa,
  HangHoaDetail,
  LoaiHangHoa,
  DetailLoaiHangHoa
} from '../../../../services/ProductOrder_Service/hanghoa.service';

import {
  NhacungcapService,
  NhaCungCap
} from '../../../../services/ProductOrder_Service/nhacungcap.service';

@Component({
  selector: 'app-goods',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    GoodsFormComponent,
    NotificationComponent
  ],
  templateUrl: './goods.html',
  styleUrls: ['./goods.css']
})
export class GoodsComponent implements OnInit {

  // KHAI BÁO BIẾN ĐỂ GỌI COMPONENT THÔNG BÁO
  @ViewChild(NotificationComponent) notify!: NotificationComponent;

  //====================================
  // Xử lý sự kiện từ Notification
  //====================================
  handleConfirm(isConfirmed: boolean): void {
    if (isConfirmed) {
      // Nếu sau này bạn làm chức năng Xóa hàng hóa, bạn sẽ viết code gọi API xóa ở đây
      console.log('Người dùng đã bấm Đồng ý / OK');
    } else {
      console.log('Người dùng đã bấm Hủy');
    }
  }
  //====================================
  // Số lượng nhãn mã vạch muốn in (mặc định là 1)
  //====================================
  printQuantity = 1;

  //====================================
  // Danh sách hàng hóa
  //====================================

  goods: HangHoa[] = [];

  //====================================
  // Chi tiết hàng hóa
  //====================================

  detail?: HangHoaDetail;

  expandedId: string | null = null;

  //====================================
  // Danh sách loại hàng
  //====================================

  loaiHangList: LoaiHangHoa[] = [];

  // Mô tả loại hàng
  detailLoai?: DetailLoaiHangHoa;

  //====================================
  // Danh sách nhà cung cấp
  //====================================

  nhaCungCaps: NhaCungCap[] = [];

  //====================================
  // Bộ lọc
  //====================================
// Trạng thái menu Loại hàng
isLoaiDropdownOpen = false;
isNCCDropdownOpen = false;


// Trạng thái & Tọa độ Tooltip
  showTooltip = false;
  tooltipX = 0;
  tooltipY = 0;
  hoverTimer: any; // Bộ đếm thời gian chống giật API
  keyword = '';

  selectedLoai = '';

  selectedNCC = '';



  //====================================
  // Form
  //====================================

  isOpenModal = false;

  selectedGoods: HangHoa | null = null;

  constructor(
    private hangHoaService: HanghoaService,
    private nhaCungCapService: NhacungcapService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {

    setTimeout(() => {
      this.loadGoods();
      this.loadLoaiHang();
      this.loadNhaCungCap();
    });
  
  }

  //====================================
  // Load danh sách hàng hóa
  //====================================

  loadGoods(): void {
  
    this.hangHoaService.getAll().subscribe({
  
      next: (res) => {
  
        this.goods = [...res];
  
        this.cdr.detectChanges();
  
      },
  
      error: err => console.log(err)
  
    });
  
  }

  //====================================
  // Load loại hàng
  //====================================

  loadLoaiHang(): void {

    this.hangHoaService.getAllLoaiHang().subscribe({

      next: (res) => {

        this.loaiHangList = res;

      },

      error: (err) => console.error(err)

    });

  }

  //====================================
  // Load nhà cung cấp
  //====================================

  loadNhaCungCap(): void {

    this.nhaCungCapService.getAll().subscribe({
  
      next: (res) => {
  
        this.nhaCungCaps = res;
  
      },
  
      error: (err) => console.error(err)
  
    });
  
  }

  //====================================
  // Xem chi tiết hàng hóa
  //====================================

  viewDetail(id: string): void {
    // Nếu đang mở thì đóng lại
    if (this.expandedId === id) {
      this.expandedId = null;
      this.detail = undefined;
      return;
    }

    // Gọi API lấy chi tiết
    this.hangHoaService.getById(id).subscribe({
      next: (res) => {
        this.detail = res;
        this.expandedId = id;
        
        // Dòng phép thuật ép Angular cập nhật giao diện hiển thị ngay lập tức
        this.cdr.detectChanges(); 
      },
      error: (err) => console.error(err)
    });
  }

  //====================================
  // Tìm kiếm
  //====================================
  search(): void {
    if (!this.keyword.trim()) {
      this.loadGoods();
      return;
    }
    this.hangHoaService.search(this.keyword).subscribe({
      next: (res) => {
        this.goods = [...res]; // Ép tạo mảng mới
        this.cdr.detectChanges(); // Ép cập nhật View
      },
      error: (err) => console.error(err)
    });
  }

  //====================================
  // Menu Loại hàng (Custom Dropdown)
  //====================================

  // Đóng menu khi click ra ngoài vùng menu
  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.custom-dropdown')) {
      this.isLoaiDropdownOpen = false;
      this.isNCCDropdownOpen = false; // Thêm dòng này
      this.showTooltip = false;
    }
  }

  toggleLoaiDropdown() {
    this.isLoaiDropdownOpen = !this.isLoaiDropdownOpen;
    this.isNCCDropdownOpen = false; // Mở loại hàng thì tự đóng NCC
    this.showTooltip = false;
  }

  getSelectedLoaiName(): string {
    if (!this.selectedLoai) return 'Tất cả loại hàng';
    const loai = this.loaiHangList.find(x => x.maLoai === this.selectedLoai);
    return loai ? loai.tenLoai || 'Tất cả loại hàng' : 'Tất cả loại hàng';
  }

  selectLoai(maLoai: string) {
    this.selectedLoai = maLoai;
    this.isLoaiDropdownOpen = false;
    this.showTooltip = false;
    this.filterLoai();
  }

  filterLoai(): void {
    if (!this.selectedLoai) {
      this.loadGoods();
      return;
    }

    this.hangHoaService.getByLoai(this.selectedLoai).subscribe({
      next: (res) => {
        this.goods = [...res]; 
        this.cdr.detectChanges(); 
      },
      error: (err) => console.error(err)
    });
  }

  //====================================
  // Xử lý Tooltip bay theo chuột
  //====================================
  
  onLoaiHover(maLoai: string, event: MouseEvent) {
    if (this.hoverTimer) clearTimeout(this.hoverTimer);

    // Chờ 300ms (0.3s) khi chuột dừng lại mới gọi API để tránh giật lag
    this.hoverTimer = setTimeout(() => {
      this.hangHoaService.getDetailLoaiHang(maLoai).subscribe(res => {
        this.detailLoai = res;
        this.showTooltip = true;
        this.updateTooltipPosition(event);
        this.cdr.detectChanges();
      });
    }, 300);
  }

  onLoaiMouseMove(event: MouseEvent) {
    if (this.showTooltip) {
      this.updateTooltipPosition(event);
    }
  }

  updateTooltipPosition(event: MouseEvent) {
    // Đặt tooltip nằm dịch sang phải 15px và xuống dưới 15px so với con trỏ chuột
    this.tooltipX = event.clientX + 15;
    this.tooltipY = event.clientY + 15;
  }

  onLoaiLeave() {
    if (this.hoverTimer) clearTimeout(this.hoverTimer);
    this.showTooltip = false;
    this.detailLoai = undefined;
  }

  //====================================
  // Menu Nhà cung cấp (Custom Dropdown)
  //====================================

  toggleNCCDropdown() {
    this.isNCCDropdownOpen = !this.isNCCDropdownOpen;
    this.isLoaiDropdownOpen = false; // Mở NCC thì tự đóng Loại hàng
  }

  getSelectedNCCName(): string {
    if (!this.selectedNCC) return 'Tất cả nhà cung cấp';
    const ncc = this.nhaCungCaps.find(x => x.maNhaCungCap === this.selectedNCC);
    return ncc ? ncc.tenNhaCungCap || 'Tất cả nhà cung cấp' : 'Tất cả nhà cung cấp';
  }

  selectNCC(maNCC: string) {
    this.selectedNCC = maNCC;
    this.isNCCDropdownOpen = false; // Chọn xong thì đóng menu
    this.filterNCC();
  }

  filterNCC(): void {
    if (!this.selectedNCC) {
      this.loadGoods();
      return;
    }

    this.hangHoaService.getByNhaCungCap(this.selectedNCC).subscribe({
      next: (res) => {
        this.goods = [...res]; 
        this.cdr.detectChanges(); 
      },
      error: (err) => console.error(err)
    });
  }

  //====================================
  // Mở form thêm
  //====================================

  openAdd(): void {

    this.selectedGoods = null;

    this.isOpenModal = true;

  }

  //====================================
  // Mở form sửa
  //====================================

  edit(item: HangHoa): void {

    this.selectedGoods = item;

    this.isOpenModal = true;

  }

  //====================================
  // Đóng form
  //====================================

  close(): void {

    this.isOpenModal = false;

    this.selectedGoods = null;

  }

  //====================================
  // Sau khi lưu thành công
  //====================================
  success(message?: string): void {
    this.close();       // Đóng form
    this.loadGoods();   // Load lại bảng dữ liệu

    // Gọi bé Mèo Thả Like ra thông báo!
    if (message && this.notify) {
      this.notify.show(message, 'success');
    }
  }

  //====================================
  // Đường dẫn ảnh
  //====================================

  getImage(path?: string): string {
    if (!path) {
      return 'assets/no-image.png';
    }
    // Gắn thêm đường dẫn thư mục ảo của backend
    return `https://localhost:7224/07_Images/Products/${path}`;
  }

  //====================================
  // Đường dẫn ảnh Mã vạch
  //====================================
  getBarcodeImage(maHangHoa: string): string {
      return `/07_Images/Barcodes/${maHangHoa}_barcode.png`;
  }

  //====================================
  // Xuất file PDF / In mã vạch theo số lượng
  //====================================
  // 1. hàm chuyển ảnh sang Base64
  getBase64ImageFromUrl(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      // 1. Dùng fetch để lấy ảnh về dưới dạng dữ liệu thô (Blob)
      // Dữ liệu Blob không bị chặn bởi Canvas CORS policy
      fetch(url)
        .then(response => {
          if (!response.ok) throw new Error('Không tìm thấy file ảnh');
          return response.blob();
        })
        .then(blob => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        })
        .catch(err => reject(err));
    });
  }

  // 2. Xuất file PDF / In mã vạch theo số lượng
  async printBarcode(item: HangHoa): Promise<void> {
    if (this.printQuantity < 1) this.printQuantity = 1;

    try {
      const barcodeImgUrl = this.getBarcodeImage(item.maHangHoa);
      const barcodeBase64 = await this.getBase64ImageFromUrl(barcodeImgUrl);
      const barcodeText = this.detail?.maVach || item.maHangHoa;

      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert('Vui lòng cho phép Popup!');
        return;
      }

      let barcodeHtmlBlocks = '';
      for (let i = 0; i < this.printQuantity; i++) {
        barcodeHtmlBlocks += `
          <div class="barcode-label">
            <img src="${barcodeBase64}" crossorigin="anonymous" /> 
            <div class="text">${barcodeText}</div>
            <div class="product-name">${item.tenHang}</div>
          </div>
        `;
      }

      printWindow.document.write(`
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; padding: 0; display: flex; flex-wrap: wrap; background: #fff; }
              .barcode-label { width: 150px; padding: 2px; border: 1px solid #000; text-align: center; box-sizing: border-box; margin: 0; line-height: 1; }
              .barcode-label img { width: 100%; height: 35px; object-fit: contain; display: block; margin: 0 auto; }
              .barcode-label .text { font-family: monospace; font-size: 9px; font-weight: bold; margin: 0; padding: 0; }
              .barcode-label .product-name { font-size: 8px; color: #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 0; padding: 0; }
            </style>
          </head>
          <body>
            ${barcodeHtmlBlocks}
            <script>
              window.onload = () => { 
                // Đợi 1 chút để trình duyệt kịp tải ảnh từ server vào trang in
                setTimeout(() => {
                    window.print(); 
                    window.close(); 
                }, 1000); 
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();

    } catch (error) {
      console.error('Lỗi khi in mã vạch:', error);
      alert('Không thể tải hình ảnh mã vạch. Vui lòng kiểm tra lại đường dẫn server.');
    }
  }

}