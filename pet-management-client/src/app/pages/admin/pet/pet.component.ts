import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { PetService, PetDTO, PetDetailDTO } from '../../../services/pet.service';
import { NotificationComponent } from '../../../shared/components/notification.component';
import { PetFormComponent } from './pet-form/pet-form.component';
import { PetCustomerFormComponent } from './pet-customer-form/pet-customer-form.component';

@Component({
  selector: 'app-pet',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    NotificationComponent,
    PetFormComponent,
    PetCustomerFormComponent
  ],
  templateUrl: './pet.html',
  styleUrls: ['./pet.css']
})

export class PetComponent implements OnInit {

    @ViewChild(NotificationComponent) notify!: NotificationComponent;

    pets: PetDTO[] = [];
    keyword = '';
    selectedCustomer: any = null;
    selectedLoai = '';
    filterType: string = 'cannang';
    filterMin = 0;
    filterMax = 20;
  
    isOpenModal = false;
    selectedPet: any = null;
  
    detail?: PetDetailDTO;
    expandedId: string | null = null;
    deleteId: string | null = null;
  
    constructor(
      private service: PetService,
      private router: Router,
      private cdr: ChangeDetectorRef
    ) {}
    
    getImage(url: string) {
      if (!url) return '';
      // Thay vì hardcode localhost:7167, bạn có thể tạo một biến môi trường
      return `https://localhost:7167/${url.replace('07_Images/', 'Images/')}`; 
    }
    onSelectCustomer(c: any) {
      this.selectedCustomer = c;
      this.cdr.detectChanges();
    }
    ngOnInit() {
      this.load();

      // ✅ Fix: Tự động load dữ liệu khi chuyển trang hoặc nhấn menu
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe(() => {
        this.load();
        this.cdr.detectChanges();
      });
    }
  
    load() {
      this.service.getAll().subscribe({
        next: (res: PetDTO[]) => {
          this.pets = res;
          this.cdr.detectChanges(); // Ép cập nhật giao diện
        },
        error: () => this.notify?.show('Lỗi load danh sách thú cưng ❌', 'error')
      });
    }
  
    filterLoai() {
      if (!this.selectedLoai) return this.load();
  
      this.service.filterLoai(this.selectedLoai)
        .subscribe((res: PetDTO[]) => {
          this.pets = res;
          this.cdr.detectChanges();
        });
    }
  
    saveYTe(id: string) {
      if (!this.detail) return;
      
      const body = {
        tiemPhongMui1: this.detail.tiemPhongMui1 || null,
        tiemPhongMui2: this.detail.tiemPhongMui2 || null,
        tiemPhongMui3: this.detail.tiemPhongMui3 || null,
        ngayTiemGanNhat: this.detail.ngayTiemGanNhat || null,
        tienSuBenh: this.detail.tienSuBenh
      };

      this.service.updateTiem(id, body).subscribe({
        next: () => this.notify.show('Cập nhật y tế thành công! 💉', 'success'),
        error: () => this.notify.show('Lỗi cập nhật y tế ❌', 'error')
      });
    }

    applyFilter() {
      if (this.filterType === 'cannang') {
        this.service.filterCanNang(this.filterMin, this.filterMax)
          .subscribe((res: PetDTO[]) => {
            this.pets = res;
            this.cdr.detectChanges();
          });
      } else if (this.filterType === 'tuoi') {
        this.service.filterTuoi(this.filterMin, this.filterMax).subscribe((res: PetDTO[]) => {
          this.pets = res;
          this.cdr.detectChanges();
        });
      } else if (this.filterType === 'tiemphong') {
        this.service.filterTiem(this.filterMin, this.filterMax).subscribe((res: PetDTO[]) => {
          this.pets = res;
          this.cdr.detectChanges();
        });
      } else if (this.filterType === 'tiemdai_chua') {
        this.service.filterTiemDai(true).subscribe((res: PetDTO[]) => {
          this.pets = res;
          this.cdr.detectChanges();
        });
      } else if (this.filterType === 'tiemdai_da') {
        this.service.filterTiemDai(false).subscribe((res: PetDTO[]) => {
          this.pets = res;
          this.cdr.detectChanges();
        });
      }
    }
  
    viewDetail(id: string) {
      if (this.expandedId === id) {
        this.expandedId = null;
        this.detail = undefined;
        return;
      }
  
      this.detail = undefined;
      this.service.getDetail(id).subscribe((res: PetDetailDTO) => {
        this.detail = res;
        this.expandedId = id;
        this.cdr.detectChanges();
      });
    }
  
    openAdd() {
      this.selectedPet = {};
      this.selectedCustomer = null; // ✅ RESET
      this.isOpenModal = true;
    }
  
    edit(p: any) {
      // Chuẩn hóa toàn bộ dữ liệu từ Backend về dạng camelCase để Form và Template nhận diện đúng
      const petData = {
        ...p,
        maThuCung: p.maThuCung || p.MaThuCung,
        tenThuCung: p.tenThuCung || p.TenThuCung,
        maLoai: (p.maLoai || p.MaLoai || p.loai || p.Loai || '').toString().trim(), // Chuẩn hóa và trim maLoai
        maKhachHang: p.maKhachHang || p.MaKhachHang,
        tenKhachHang: p.tenKhachHang || p.TenKhachHang,
        soDienThoai: p.soDienThoai || p.SoDienThoai,
        giong: p.giong || p.Giong,
        gioiTinh: p.gioiTinh || p.GioiTinh,
        canNang: p.canNang || p.CanNang,
        ngaySinh: p.ngaySinh || p.NgaySinh,
        hinhAnh: p.hinhAnh || p.HinhAnh
      };

      this.selectedPet = petData;

      this.selectedCustomer = {
        maKhachHang: petData.maKhachHang,
        tenKhachHang: petData.tenKhachHang,
        soDienThoai: petData.soDienThoai
      };
    
      this.isOpenModal = true;
    }
  
    delete(id: string) {
      this.deleteId = id;
      this.notify.confirm('Bạn có chắc muốn xóa thú cưng này? ⚠️');
    }

    handleConfirm(result: boolean) {
      if (!result || !this.deleteId) return;
      this.service.delete(this.deleteId).subscribe({
        next: (res: any) => {
          // ✅ Hiện ảnh mèo buồn rưng rưng khi xóa
          this.notify.show(res.message || 'Xóa thú cưng thành công', 'delete');
          this.deleteId = null;
          this.load();
        },
        error: (err: any) => {
          this.notify.show(err.error?.message || 'Xóa thất bại ❌', 'error');
          this.deleteId = null;
        }
      });
    }
  
    close() {
      this.isOpenModal = false;
    }
  
    // Sửa lỗi TS2345: đảm bảo msg luôn là string khi gọi notify.show
    success(msg: any = 'Thao tác thành công 🎉') {
      const message = typeof msg === 'string' ? msg : 'Thao tác thành công 🎉';
      this.notify.show(message, 'success');
      this.isOpenModal = false;
      this.load();
    }

    handleError(msg: string) {
      this.notify.show(msg, 'error');
    }
  }