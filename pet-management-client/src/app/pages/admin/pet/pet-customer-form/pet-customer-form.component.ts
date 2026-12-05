import { Component, EventEmitter, Output, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PetService } from '../../../../services/pet.service';

@Component({
  selector: 'app-pet-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pet-customer-form.html',
  styleUrls: ['./pet-customer-form.css']
})
export class PetCustomerFormComponent {

  @Output() onSelect = new EventEmitter<any>();

  keyword = '';
  customers: any[] = [];

  constructor(
    private petService: PetService,
    private cdr: ChangeDetectorRef
  ) {}

  search() {
    if (!this.keyword) {
      this.customers = [];
      return;
    }

    this.petService.searchCustomer(this.keyword).subscribe({
      next: (res: any) => {
        this.customers = res;
        this.cdr.detectChanges();
      }
    });
  }

  selectCustomer(c: any) {
    this.onSelect.emit(c);
    this.cdr.detectChanges();
  }
}