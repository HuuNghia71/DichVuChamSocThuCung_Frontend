import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BrowserMultiFormatReader } from '@zxing/library';

@Component({
  selector: 'app-order-scan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-scan.html',
  styleUrls: ['./order-scan.css']
})
export class OrderScanComponent implements OnDestroy {
  @Input() ipAddress: string = '192.168.1.';
  @Input() port: string = '4747';
  @Input() products: any[] = [];

  @Output() onCloseScan = new EventEmitter<void>();
  @Output() onConfirmScan = new EventEmitter<any[]>();

  scannedItems: any[] = [];
  isStreaming = false;
  streamUrl: string = '';
  manualCode: string = ''; // Biến hỗ trợ gõ phím test nhanh

  @ViewChild('cameraFeed') cameraFeed!: ElementRef<HTMLImageElement>;
  private codeReader = new BrowserMultiFormatReader();
  private scanInterval: any;

  constructor(private cdr: ChangeDetectorRef) {}

  closeScan() {
    this.stopCamera();
    this.onCloseScan.emit();
  }

  startCamera() {
    if (!this.ipAddress) {
      alert('Vui lòng nhập địa chỉ IP DroidCam!');
      return;
    }
    localStorage.setItem('last_droidcam_ip', this.ipAddress);
    
    this.streamUrl = `http://${this.ipAddress}:${this.port}/video`;
    this.isStreaming = true;

    this.scanInterval = setInterval(() => this.scanBarcodeFromImage(), 400); // Tần suất quét 400ms/lần
  }

  stopCamera() {
    this.isStreaming = false;
    this.streamUrl = '';
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
    }
  }

  scanBarcodeFromImage() {
    if (!this.isStreaming || !this.cameraFeed) return;
    
    const imgElement = this.cameraFeed.nativeElement;
    
    if (imgElement && imgElement.complete && imgElement.naturalWidth !== 0) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = imgElement.naturalHeight;
        canvas.height = imgElement.naturalWidth;
        
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate(90 * Math.PI / 180);

          // 👉 ĐẶT LỌC TĂNG ĐỘ TƯƠNG PHẢN TRƯỚC KHI VẼ ẢNH LÊN CANVAS
          ctx.filter = 'contrast(180%) brightness(120%) grayscale(100%)'; 

          ctx.drawImage(imgElement, -imgElement.naturalWidth / 2, -imgElement.naturalHeight / 2);
          
          const tempImg = new Image();
          tempImg.src = canvas.toDataURL('image/jpeg', 1.0); // Chất lượng cao nhất

          tempImg.onload = () => {
            this.codeReader.decodeFromImageElement(tempImg)
              .then((result: any) => { 
                if (result) {
                  const scannedCode = result.getText().trim();
                  console.log('🎉 Quét thành công mã vạch:', scannedCode);
                  this.processScannedBarcode(scannedCode);
                }
              })
              .catch((err: any) => { 
                // Bỏ qua lỗi khi chưa quét trúng mã
              });
          };
        }
      } catch (error) {
        console.warn('Lỗi xử lý quét ảnh:', error);
      }
    }
  }

  // Hàm hỗ trợ nhập mã vạch bằng bàn phím (nếu cần test nhanh)
  onManualScan() {
    if (!this.manualCode.trim()) return;
    this.processScannedBarcode(this.manualCode.trim());
    this.manualCode = '';
  }

  processScannedBarcode(barcode: string) {
    // Tìm sản phẩm trong danh sách kho dựa vào mã vạch hoặc mã hàng hóa
    const foundProduct = this.products.find(p => 
      (p.maVach && p.maVach.trim().toLowerCase() === barcode.toLowerCase()) || 
      (p.maHangHoa && p.maHangHoa.trim().toLowerCase() === barcode.toLowerCase())
    );
    
    if (foundProduct) {
      const existing = this.scannedItems.find(item => item.maHangHoa === foundProduct.maHangHoa);
      if (existing) {
        existing.soLuongXuat = (existing.soLuongXuat || 0) + 1;
      } else {
        const newItem = { ...foundProduct, soLuongXuat: 1 };
        this.scannedItems.push(newItem);
      }
      this.cdr.detectChanges();
    } else {
      console.warn('Không tìm thấy sản phẩm ứng với mã:', barcode);
    }
  }

  removeItem(item: any) {
    this.scannedItems = this.scannedItems.filter(i => i.maHangHoa !== item.maHangHoa);
    this.cdr.detectChanges();
  }

  getImage(path?: string): string {
    if (!path) return 'assets/no-image.png'; 
    return `https://localhost:7224/07_Images/Products/${path}`; 
  }

  confirm() {
    for (let item of this.scannedItems) {
      if (item.soLuongXuat > (item.soLuongNguyenTon || 0)) {
        alert(`Sản phẩm ${item.tenHang} vượt quá tồn kho hiện tại!`);
        return;
      }
    }
    this.onConfirmScan.emit(this.scannedItems);
  }

  ngOnDestroy() {
    this.stopCamera();
  }
}