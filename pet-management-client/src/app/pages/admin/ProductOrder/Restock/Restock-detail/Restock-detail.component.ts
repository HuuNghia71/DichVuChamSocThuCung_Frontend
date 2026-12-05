import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BulkOrderRequest, DathangService, ReadHangHoa_DatHangDTO } from '../../../../../services/ProductOrder_Service/dathang.service';

// Import thư viện vẽ PDF
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

// Ép kiểu để xử lý lỗi import của Angular
const pdfMakeX: any = pdfMake;
pdfMakeX.vfs = (pdfFonts as any).pdfMake ? (pdfFonts as any).pdfMake.vfs : (pdfFonts as any).vfs;

@Component({
  selector: 'app-restock-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './Restock-detail.html',
  styleUrls: ['../Restock-detail/Restock-detail.css'] 
})
export class RestockDetailComponent implements OnInit {

  @Input() selectedItems: ReadHangHoa_DatHangDTO[] = []; 
  @Output() onBack = new EventEmitter<void>(); 
  @Output() onSuccess = new EventEmitter<void>(); 

  groupedData: any[] = [];
  ghiChuChung: string = '';
  
  printPdf: boolean = true; 

  constructor(private service: DathangService) {}

  ngOnInit(): void {
    this.groupItemsBySupplier();
  }

  groupItemsBySupplier() {
    const groups = this.selectedItems.reduce((acc: any, curr: any) => {
      const maNCC = curr.maNhaCungCap;
      if (!acc[maNCC]) {
        acc[maNCC] = { 
          maNhaCungCap: maNCC, 
          tenNhaCungCap: curr.tenNhaCungCap || 'Khong_Ro', 
          items: [], 
          tongTien: 0,
          ghiChu: '' 
        };
      }
      acc[maNCC].items.push(curr);
      acc[maNCC].tongTien += (curr.soLuongDat * curr.giaNhap);
      return acc;
    }, {});

    this.groupedData = Object.values(groups);
  }

  confirmOrder() {
    const mappedItems: any[] = [];
    
    this.groupedData.forEach(group => {
      group.items.forEach((item: any) => {
        mappedItems.push({
          maNhaCungCap: item.maNhaCungCap,
          maHangHoa: item.maHangHoa,
          soLuongDat: item.soLuongDat,
          donGiaDat: item.giaNhap,
          ghiChu: group.ghiChu 
        });
      });
    });

    const request: BulkOrderRequest = {
      ghiChu: "", 
      cartItems: mappedItems
    };

    this.service.createBulkOrder(request).subscribe({
      next: () => {
        // Dùng try-catch để lỡ PDF có lỗi thì Form vẫn đóng được
        try {
          if (this.printPdf) {
            this.generateAllPdfs();
          }
        } catch (error) {
          console.error("Lỗi khi tạo PDF:", error);
          alert("Lưu đơn thành công nhưng quá trình tải PDF gặp lỗi!");
        } finally {
          this.onSuccess.emit(); // Luôn luôn đóng form khi lưu xong
        }
      },
      error: (err) => alert(err.error?.message || 'Có lỗi xảy ra!')
    });
  }

  generateAllPdfs() {
    this.groupedData.forEach(group => {
      const docDefinition = this.buildPdfDefinition(group);
      
      // 👉 FIX LỖI CONTEXT: Gọi trực tiếp từ object gốc để hàm không bị quên bộ nhớ 'this'
      if (pdfMakeX && typeof pdfMakeX.createPdf === 'function') {
        pdfMakeX.createPdf(docDefinition).download(`PhieuDatHang_${group.tenNhaCungCap}.pdf`);
      } 
      else if (pdfMakeX.default && typeof pdfMakeX.default.createPdf === 'function') {
        pdfMakeX.default.createPdf(docDefinition).download(`PhieuDatHang_${group.tenNhaCungCap}.pdf`);
      } 
      else {
        console.error("Thư viện pdfMake chưa được load đúng cách:", pdfMakeX);
        alert("Lỗi: Không khởi tạo được thư viện in PDF!");
      }
    });
  }

  buildPdfDefinition(group: any): any {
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

    group.items.forEach((item: any, index: number) => {
      tableBody.push([
        { text: (index + 1).toString(), alignment: 'center', margin: [0, 5, 0, 5] },
        // 👉 Xử lý cực kỳ an toàn: Dùng || '' để tránh lỗi text undefined
        { text: item.tenHang || 'Chưa rõ tên', margin: [0, 5, 0, 5] },
        { text: item.donVi || '-', alignment: 'center', margin: [0, 5, 0, 5] },
        { text: (item.soLuongDat || 0).toString(), alignment: 'center', margin: [0, 5, 0, 5] },
        { text: (item.giaNhap || 0).toLocaleString('vi-VN'), alignment: 'right', margin: [0, 5, 0, 5] },
        { text: ((item.soLuongDat || 0) * (item.giaNhap || 0)).toLocaleString('vi-VN'), alignment: 'right', margin: [0, 5, 0, 5] }
      ]);
    });

    return {
      content: [
        {
          text: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
          alignment: 'center',
          bold: true,
          fontSize: 13
        },
        {
          text: 'Độc lập – Tự do – Hạnh phúc',
          alignment: 'center',
          bold: true,
          fontSize: 13,
          decoration: 'underline',
          margin: [0, 0, 0, 30] 
        },
        {
          text: 'PHIẾU ĐẶT HÀNG',
          alignment: 'center',
          bold: true,
          fontSize: 20,
          margin: [0, 0, 0, 25]
        },
        { text: `Kính gửi: Công ty ${group.tenNhaCungCap}`, margin: [0, 0, 0, 10] },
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

        { text: `Tổng cộng: ${(group.tongTien || 0).toLocaleString('vi-VN')} VNĐ`, bold: true, margin: [0, 0, 0, 10] },
        { text: '(Bằng chữ): ........................................................................................................................', margin: [0, 0, 0, 10] },
        { text: 'Thời gian giao hàng: .........................................................................................................', margin: [0, 0, 0, 10] },
        { text: 'Địa điểm giao hàng: ..........................................................................................................', margin: [0, 0, 0, 10] },
        { text: 'Hình thức thanh toán: [Chuyển khoản / tiền mặt / công nợ...]', margin: [0, 0, 0, 10], bold: true },
        { text: `Ghi chú thêm: ${group.ghiChu || '.........................................................................................'}`, margin: [0, 0, 0, 30] },

        {
          columns: [
            { text: 'Người lập phiếu\n(Ký, ghi rõ họ tên)', alignment: 'center', italics: true, bold: true },
            { text: 'Trưởng bộ phận\n(Ký duyệt)', alignment: 'center', italics: true, bold: true },
            { text: 'Bên nhận đơn hàng\n(Ký xác nhận)', alignment: 'center', italics: true, bold: true }
          ]
        }
      ],
      defaultStyle: {
        fontSize: 12,
        lineHeight: 1.2
      }
    };
  }
}