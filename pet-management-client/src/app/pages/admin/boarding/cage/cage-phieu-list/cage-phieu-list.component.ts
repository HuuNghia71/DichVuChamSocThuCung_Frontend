import {
    Component,
    Input,
    Output,
    EventEmitter,
    OnInit
  } from '@angular/core';
  
  import { CommonModule } from '@angular/common';
  
  import {
    PhieuguiService,
    PhieuGuiDTO
  } from '../../../../../services/phieugui.service';
  import {
    ChangeDetectorRef
  } from '@angular/core';
  @Component({
    selector: 'app-cage-phieu-list',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './cage-phieu-list.component.html',
    styleUrls: ['./cage-phieu-list.component.css']
  })
  export class CagePhieuListComponent implements OnInit {
  
    @Input() maChuong!: number;
  
    @Input() tenChuong = '';
  
    @Output() onClose =
      new EventEmitter<void>();
  
    listPhieu: PhieuGuiDTO[] = [];
  
    loading = false;

    constructor(
      private phieuService: PhieuguiService,
      private cdr: ChangeDetectorRef
    ) {}
  
    ngOnInit(): void {
      console.log('🔥 INIT', Date.now());
      this.loadData();
    }
  
    loadData() {

      console.log('maChuong=', this.maChuong);
    
      this.loading = true;
    
      this.phieuService
        .getByChuong(this.maChuong)
        .subscribe({
    
          next: (res) => {

            console.log('NEXT');
            console.log(res);
          
            this.listPhieu = [...res];
          
            this.loading = false;
          
            this.cdr.detectChanges();
          
            console.log('VIEW UPDATED');
          },
    
          error: (err) => {
    
            console.log('ERROR');
            console.error(err);
    
            this.loading = false;
          },
    
          complete: () => {
    
            console.log('COMPLETE');
          }
        });
    }
  
    close() {
      this.onClose.emit();
    }
  }