import {
  Component,
  OnInit,
  ViewChild,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  CageService,
  ChuongDTO
} from '../../../../services/cage.service';

import { NotificationComponent }
from '../../../../shared/components/notification.component';

import { CageFormComponent }
from './cage-form/cage-form.component';

import { ListboardingFormComponent }
from '../listboarding/listboarding-form/listboarding-form.component';

import { CagePhieuListComponent }
from './cage-phieu-list/cage-phieu-list.component';

@Component({
  selector: 'app-cage',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NotificationComponent,
    CageFormComponent,
    ListboardingFormComponent,
    CagePhieuListComponent
  ],
  templateUrl: './cage.html',
  styleUrls: ['./cage.css']
})
export class CageComponent implements OnInit {

  @ViewChild(NotificationComponent)
  notify!: NotificationComponent;

  cages: ChuongDTO[] = [];

  selectedKichCo = '';
  selectedTrangThai = '';

  isOpenCageModal = false;
  isOpenPhieuModal = false;
  isOpenViewPhieu = false;

  selectedCage: any = null;
  selectedPhieu: any = null;

  selectedMaChuong = 0;
  selectedTenChuong = '';

  deleteId: number | null = null;

  constructor(
    private service: CageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.service.getAll().subscribe({
      next: (res) => {
        this.cages = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.notify.show(
          err.error || 'Lỗi tải danh sách chuồng',
          'error'
        );
      }
    });
  }

  filterKichCo() {

    if (!this.selectedKichCo) {
      this.load();
      return;
    }

    this.service
      .filterByKichCo(this.selectedKichCo)
      .subscribe(res => {
        this.cages = res;
      });
  }

  filterTrangThai() {

    if (!this.selectedTrangThai) {
      this.load();
      return;
    }

    this.service
      .filterByTrangThai(Number(this.selectedTrangThai))
      .subscribe(res => {
        this.cages = [
          ...res.dungYeuCau,
          ...res.goiYThem
        ];
      });
  }

  openAdd() {
    this.selectedCage = {
      soLuongToiDa: 1,
      giaTheoNgay: 0,
      kichCo: 'Vừa'
    };

    this.isOpenCageModal = true;
  }

  edit(c: ChuongDTO) {
    this.selectedCage = { ...c };
    this.isOpenCageModal = true;
  }

  openCreatePhieu(chuong: ChuongDTO) {

    this.selectedPhieu = {
      maChuong: chuong.maChuong
    };

    this.isOpenPhieuModal = true;
  }

  viewPhieu(chuong: ChuongDTO) {

    this.selectedMaChuong = chuong.maChuong;
    this.selectedTenChuong = chuong.tenChuong;

    this.isOpenViewPhieu = true;
  }

  delete(id: number) {

    this.deleteId = id;

    this.notify.confirm(
      'Bạn có chắc muốn xóa chuồng này?'
    );
  }

  handleConfirm(result: boolean) {

    if (!result || !this.deleteId) {
      return;
    }

    this.service.delete(this.deleteId)
      .subscribe({
        next: (res: any) => {

          this.notify.show(
            res.message,
            'delete'
          );

          this.load();
        },
        error: (err) => {
          this.notify.show(
            err.error || 'Xóa thất bại',
            'error'
          );
        }
      });
  }

  handleSuccess(msg: string) {

    this.notify.show(msg, 'success');

    this.load();

    this.isOpenCageModal = false;
    this.isOpenPhieuModal = false;
  }

  handleError(msg: string) {
    this.notify.show(msg, 'error');
  }

  closeCageModal() {
    this.isOpenCageModal = false;
  }

  closePhieuModal() {
    this.isOpenPhieuModal = false;
  }
}