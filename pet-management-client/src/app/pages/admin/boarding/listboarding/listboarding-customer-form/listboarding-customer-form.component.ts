import { Component, EventEmitter, Output, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PetService } from '../../../../../services/pet.service';

@Component({
  selector: 'app-listboarding-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './listboarding-customer-form.html',
  styleUrls: ['./listboarding-customer-form.css']
})
export class ListboardingCustomerFormComponent {

  @Output() onSelect = new EventEmitter<any>();     // emit khách
  @Output() onSelectPet = new EventEmitter<any>();  // emit pet

  keyword: string = '';
  customers: any[] = [];
  selectedCustomer: any = null;

  constructor(
    private petService: PetService,
    private cdr: ChangeDetectorRef
  ) {}

  // 🔍 search khách
  search() {
    if (!this.keyword.trim()) {
      this.customers = [];
      this.selectedCustomer = null;
      return;
    }

    this.petService.searchCustomer(this.keyword).subscribe({
      next: (res: any) => {
        this.customers = res;
        this.cdr.detectChanges();
      },
      error: () => {
        this.customers = [];
        this.cdr.detectChanges();
      }
    });
  }

  // 👤 chọn khách
  selectCustomer(c: any) {
    this.selectedCustomer = c;
    this.onSelect.emit(c);
    this.cdr.detectChanges();
  }

  // 🐾 chọn pet
  selectPet(p: any) {
    this.onSelectPet.emit(p);
    this.cdr.detectChanges();
  }

  // ❌ clear
  clear() {
    this.keyword = '';
    this.customers = [];
    this.selectedCustomer = null;
    this.cdr.detectChanges();
  }
}