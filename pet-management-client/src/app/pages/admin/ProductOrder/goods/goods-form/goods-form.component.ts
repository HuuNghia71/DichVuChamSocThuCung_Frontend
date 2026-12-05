import { Component, Input, Output, EventEmitter, OnChanges, ViewChild, ElementRef, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HanghoaService, LoaiHangHoa } from '../../../../../services/ProductOrder_Service/hanghoa.service';
import { NhaCungCap } from '../../../../../services/ProductOrder_Service/nhacungcap.service';

// Import bộ đọc mã vạch lõi của ZXing
import { BrowserMultiFormatReader } from '@zxing/library'; 

@Component({
  selector: 'app-goods-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './goods-form.html',
  styleUrls: ['./goods-form.css']
})
export class GoodsFormComponent implements OnChanges, OnDestroy {

  @Input() data: any = null;
  @Input() loaiHangList: LoaiHangHoa[] = [];
  @Input() nhaCungCaps: NhaCungCap[] = [];

  @Output() onSuccess = new EventEmitter<string>();
  @Output() onError = new EventEmitter<string>();
  @Output() onClose = new EventEmitter<void>();

  goodsForm: FormGroup;
  isEdit = false;

  selectedFile: File | null = null;
  previewUrl: string | ArrayBuffer | null = null;

  // ===================================
  // BIẾN XỬ LÝ DROIDCAM BÊN TRÁI
  // ===================================
  @ViewChild('cameraFeed') cameraFeed!: ElementRef<HTMLImageElement>;
  
  isScanning = false;
  isStreaming = false;
  ipAddress: string = '192.168.1.';
  port: string = '4747';
  streamUrl: string = '';
  
  private codeReader = new BrowserMultiFormatReader();
  private scanInterval: any;

  constructor(
    private fb: FormBuilder,
    private hangHoaService: HanghoaService,
    private cdr: ChangeDetectorRef
  ) {
    this.goodsForm = this.fb.group({
      tenHang: ['', Validators.required],
      maLoai: ['', Validators.required],
      maNhaCungCap: ['', Validators.required],
      donVi: [''],
      khoiLuongTinh: [''],
      donViKhoiLuongTinh: ['g'],
      giaNhap: [0],
      giaBan: [0],
      maVach: [''],
      moTa: [''],
      trangThai: [true]
    });
  }

  ngOnInit() {
    // Lấy lại IP cũ đã lưu trong localStorage (nếu có)
    const savedIp = localStorage.getItem('last_droidcam_ip');
    if (savedIp) this.ipAddress = savedIp;
  }

  ngOnChanges(): void {
    // ... (Toàn bộ code xử lý ngOnChanges cũ của bạn giữ nguyên)
    if (this.data && this.data.maHangHoa) {
      this.isEdit = true;
      const loai = this.loaiHangList.find(x => x.tenLoai === this.data.loaiHang);
      const ncc = this.nhaCungCaps.find(x => x.tenNhaCungCap === this.data.tenNhaCungCap);

      this.goodsForm.patchValue({
        tenHang: this.data.tenHang,
        trangThai: this.data.trangThai ?? true,
        maLoai: loai ? loai.maLoai : '',
        maNhaCungCap: ncc ? ncc.maNhaCungCap : ''
      });

      this.previewUrl = this.data.hinhAnh ? `https://localhost:7224/${this.data.hinhAnh}` : null;
      this.selectedFile = null;

      this.hangHoaService.getById(this.data.maHangHoa).subscribe({
        next: (detail) => {
          this.goodsForm.patchValue({
            donVi: detail.donVi,
            khoiLuongTinh: detail.khoiLuongTinh,
            donViKhoiLuongTinh: detail.donViKhoiLuongTinh || 'g',
            giaNhap: detail.giaNhap,
            giaBan: detail.giaBan,
            maVach: detail.maVach,
            moTa: detail.moTa
          });
        }
      });
    } else {
      this.isEdit = false;
      this.goodsForm.reset({ trangThai: true, donViKhoiLuongTinh: 'g', giaNhap: 0, giaBan: 0 });
      this.selectedFile = null;
      this.previewUrl = null;
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e) => this.previewUrl = e.target?.result || null;
      reader.readAsDataURL(file);
    }
  }

  // ===================================
  // LOGIC CAMERA DROIDCAM & MÃ VẠCH
  // ===================================

  toggleScanner() {
    this.isScanning = !this.isScanning;
    if (!this.isScanning) {
      this.stopCamera();
    }
  }

  startCamera() {
    if (!this.ipAddress) return;
    localStorage.setItem('last_droidcam_ip', this.ipAddress);
    
    // Gắn URL của DroidCam
    this.streamUrl = `http://${this.ipAddress}:${this.port}/video`;
    this.isStreaming = true;

    // Bắt đầu vòng lặp quét mã vạch (2 lần/giây)
    this.scanInterval = setInterval(() => this.scanBarcodeFromImage(), 500);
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
    
    // Đảm bảo ảnh đã load và có kích thước
    if (imgElement && imgElement.complete && imgElement.naturalWidth !== 0) {
      
      try {
        const canvas = document.createElement('canvas');
        
        // 🔥 ĐẢO NGƯỢC CHIỀU: Lấy chiều cao làm chiều rộng và ngược lại để chuẩn bị xoay đứng ảnh
        canvas.width = imgElement.naturalHeight;
        canvas.height = imgElement.naturalWidth;
        
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          // 1. Di chuyển tọa độ gốc về chính giữa tâm Canvas mới
          ctx.translate(canvas.width / 2, canvas.height / 2);
          
          // 2. Thực hiện xoay ma trận ảnh 90 độ theo chiều kim đồng hồ
          ctx.rotate(90 * Math.PI / 180);
          
          // 3. Nếu bạn dùng camera trước và bị ngược gương, hãy bỏ comment dòng dưới này:
          // ctx.scale(1, -1); // Lật gương theo trục dọc sau khi đã xoay

          // 4. Vẽ ảnh ngược từ tâm ra ngoài để ảnh nằm ngay ngắn trong khung canvas mới
          ctx.drawImage(imgElement, -imgElement.naturalWidth / 2, -imgElement.naturalHeight / 2);
          
          // 5. Xuất ảnh tĩnh đã được xoay đứng hoàn chỉnh sang một Image ảo
          const tempImg = new Image();
          tempImg.src = canvas.toDataURL('image/jpeg', 0.8);

          // 6. Đưa ảnh tĩnh đã xoay cho ZXing xử lý
          tempImg.onload = () => {
            this.codeReader.decodeFromImageElement(tempImg)
              .then((result: any) => { 
                if (result) {
                  const scannedCode = result.getText();

                  // Hiển thị thông báo thành công
                  alert(`✅ Quét thành công mã vạch: ${scannedCode}`);

                  // Điền vào ô input và cập nhật View
                  this.goodsForm.patchValue({ maVach: scannedCode });
                  this.cdr.detectChanges();
                  
                  // Đóng camera thu gọn form
                  this.toggleScanner(); 
                }
              })
              .catch((err: any) => { 
                // Không tìm thấy mã vạch -> Bỏ qua chờ khung hình tiếp theo
              });
          };
        }
      } catch (error) {
        console.warn('Lỗi xử lý xoay ảnh Canvas:', error);
      }
    }
  }

  // ===================================
  // LƯU DỮ LIỆU
  // ===================================

  save() {
    if (this.goodsForm.invalid) {
      this.goodsForm.markAllAsTouched();
      return;
    }

    const formValue = this.goodsForm.value;
    const dto: any = { ...formValue };
    
    if (this.selectedFile) {
      dto.fileHinhAnh = this.selectedFile;
    }   

    if (this.isEdit) {
      // 🟢 NGÃ RẼ: CẬP NHẬT
      this.hangHoaService.update(this.data.maHangHoa, dto).subscribe({
        next: (res) => this.onSuccess.emit('Cập nhật thành công!'),
        error: (err) => {
          // 👉 Fix: Bắt lỗi chính xác cho phần Cập nhật
          const errorMessage = typeof err.error === 'string' ? err.error : (err.error?.message || 'Lỗi cập nhật hàng hóa!');
          alert('Backend C# báo lỗi: ' + errorMessage);
          console.error('Lỗi chi tiết Cập nhật:', err);
          this.onError.emit(errorMessage);
        }
      });
    } else {
      // 🟢 NGÃ RẼ: THÊM MỚI
      dto.maHangHoa = 'TEMP'; 
      this.hangHoaService.create(dto).subscribe({
        next: (res) => this.onSuccess.emit('Thêm mới thành công!'),
        error: (err) => {
          const errorMessage = typeof err.error === 'string' ? err.error : (err.error?.message || 'Lỗi thêm mới hàng hóa!');
          alert('Backend C# báo lỗi: ' + errorMessage);
          console.error('Lỗi chi tiết Thêm mới:', err);
          this.onError.emit(errorMessage);
        }
      });
    }
  }

  close() {
    this.onClose.emit();
  }

  ngOnDestroy() {
    this.stopCamera();
  }
}