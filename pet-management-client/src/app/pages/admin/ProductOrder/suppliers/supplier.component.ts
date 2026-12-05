import {
    Component,
    OnInit,
    ViewChild,
    ChangeDetectorRef
  } from '@angular/core';
  
  import { CommonModule } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  import { Router, NavigationEnd } from '@angular/router';
  import { filter } from 'rxjs/operators';
  import { SupplierFormComponent } from './suppliers-form/supplier-form.component';

  import {
    NhacungcapService,
    ReadALlNhaCungCapDTO,
    ReadDetailNhaCungCapDTO,
    ReadHangHoa_NhaCungCapDTO
  } from '../../../../services/ProductOrder_Service/nhacungcap.service';
  
  import { NotificationComponent } from '../../../../shared/components/notification.component';
  
  @Component({
    selector: 'app-supplier',
    standalone: true,
    imports: [
      CommonModule,
      FormsModule,
      NotificationComponent,
      SupplierFormComponent
    ],
    templateUrl: './supplier.html',
    styleUrls: ['./supplier.css']
  })
  export class SupplierComponent implements OnInit {
  
    @ViewChild(NotificationComponent)
    notify!: NotificationComponent;

    products: ReadHangHoa_NhaCungCapDTO[] = [];

    expandedProductId: string | null = null;
  
    suppliers: ReadALlNhaCungCapDTO[] = [];
  
    detail?: ReadDetailNhaCungCapDTO;
  
    expandedId: string | null = null;
  
    deleteId: string | null = null;
  
    keyword = '';
  
    isOpenModal = false;
  
    selectedSupplier: any = null;
  
    constructor(
      private service: NhacungcapService,
      private router: Router,
      private cdr: ChangeDetectorRef
    ) {}
  
    ngOnInit(): void {
  
      this.load();
  
      // Reload khi chuyển menu
      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe(() => {
          this.load();
          this.cdr.detectChanges();
        });
  
    }
  
    /*==========================================
        LOAD DANH SÁCH
    ==========================================*/
    load() {
      this.service.getAllFull().subscribe({
        next: (res) => {
          this.suppliers = res;
          this.cdr.detectChanges();
        },
        error: () => {
          this.notify?.show(
            'Lỗi tải danh sách nhà cung cấp ❌',
            'error'
          );
        }
      });
    }

    getImage(path?: string): string {
      if (!path) return 'assets/no-image.png';
      return `https://localhost:7224/07_Images/Products/${path}`; // Bỏ phần 07_Images/Products đi
    }
  
    /*==========================================
        XEM CHI TIẾT
    ==========================================*/
    viewDetail(ma: string) {
  
      if (this.expandedId === ma) {
        this.expandedId = null;
        this.detail = undefined;
        return;
      }
  
      this.detail = undefined;
  
      this.service.getDetail(ma).subscribe({
        next: (res) => {
          this.detail = res;
          this.expandedId = ma;
          this.cdr.detectChanges();
        },
        error: () => {
          this.notify.show(
            'Không lấy được chi tiết nhà cung cấp ❌',
            'error'
          );
        }
      });
  
    }
  
    /*==========================================
        THÊM
    ==========================================*/
    openAdd() {
      this.selectedSupplier = {};
      this.isOpenModal = true;
    }
  
    /*==========================================
        SỬA
    ==========================================*/
    edit(item: ReadALlNhaCungCapDTO) {
  
      this.selectedSupplier = {
        ...item
      };
  
      this.isOpenModal = true;
    }

    /*==========================================
        XÓA MỀM (Ấn là bật/tắt luôn)
    ==========================================*/
    delete(ma: string) {
      // 1. Gọi thẳng API toggle trạng thái xuống Backend
      this.service.toggleStatus(ma).subscribe({
        next: (res: any) => {
          // 2. Hiện thông báo thành công
          this.notify.show(
            typeof res === 'string' ? res : 'Cập nhật trạng thái thành công',
            'success'
          );

          // 3. XỬ LÝ GIAO DIỆN (Thay thế cho this.load())
          // Tìm vị trí của nhà cung cấp vừa bấm
          const index = this.suppliers.findIndex(x => x.maNhaCungCap === ma);
          
          if (index !== -1) {
            // Đảo ngược trạng thái hiện tại (Đang true thành false và ngược lại)
            this.suppliers[index].trangThai = !this.suppliers[index].trangThai;
            
            // Cập nhật lại mảng để Angular tự động vẽ lại html (giống hệt bên account)
            this.suppliers = [...this.suppliers];
            this.cdr.detectChanges();
            this.load();
          }
          this.load();
        },
        error: (err) => {
          this.notify.show(err.error?.message || 'Thao tác thất bại ❌', 'error');
          this.load();
        }
      });
    }
  
    /*==========================================
        ĐÓNG FORM
    ==========================================*/
    close() {
      this.isOpenModal = false;
    }
  
    /*==========================================
        CALLBACK
    ==========================================*/
    success(msg: any = 'Thao tác thành công 🎉') {
  
      const message =
        typeof msg === 'string'
          ? msg
          : 'Thao tác thành công 🎉';
  
      this.notify.show(message, 'success');
  
      this.isOpenModal = false;
  
      this.load();
  
    }
  
    handleError(msg: string) {
      this.notify.show(msg, 'error');
    }
  
    /*==========================================
        SEARCH CLIENT
    ==========================================*/
    get filteredSuppliers(): ReadALlNhaCungCapDTO[] {
  
      if (!this.keyword.trim()) {
        return this.suppliers;
      }
  
      const key = this.keyword.toLowerCase();
  
      return this.suppliers.filter(x =>
        (x.maNhaCungCap ?? '').toLowerCase().includes(key) ||
        (x.tenNhaCungCap ?? '').toLowerCase().includes(key) ||
        (x.soDienThoai ?? '').toLowerCase().includes(key)
      );
  
    }


    /*==========================================
        DANH SÁCH HÀNG HÓA
    ==========================================*/

    viewProducts(maNCC: string) {

      if (this.expandedProductId === maNCC) {
        this.expandedProductId = null;
        this.products = [];
        return;
      }
    
      this.service.getProducts(maNCC).subscribe({
    
        next: res => {
    
          this.products = res;
    
          this.expandedProductId = maNCC;
    
          this.cdr.detectChanges();
    
        },
    
        error: () => {
    
          this.notify.show(
            'Không tải được danh sách sản phẩm',
            'error'
          );
    
        }
    
      });
    
    }
  
  }