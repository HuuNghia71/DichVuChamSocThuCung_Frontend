import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ComboDTO {
  maCombo: number;
  tenCombo: string;
  gia: number;
  moTa: string;
  trangThai: string;
  soLanSuDung: number;
}

export interface ThemComboDTO {
  tenCombo: string;
  gia: number | null;
  moTa: string;
}

export interface SuaComboDto {
  maCombo: number;
  tenCombo: string;
  gia: number | null;
  moTa: string;
}

@Injectable({ providedIn: 'root' })
export class ComboService {
  // Sử dụng proxy /api-boarding tương tự như CageService
  private apiUrl = '/api-boarding/Combo';

  constructor(private http: HttpClient) {}

  getAll(): Observable<ComboDTO[]> { return this.http.get<ComboDTO[]>(this.apiUrl); }
  
  create(dto: ThemComboDTO): Observable<ComboDTO> { return this.http.post<ComboDTO>(this.apiUrl, dto); }
  
  update(dto: SuaComboDto): Observable<ComboDTO> { return this.http.put<ComboDTO>(this.apiUrl, dto); }
  
  updateStatus(id: number, status: number): Observable<any> { 
    return this.http.put(`${this.apiUrl}/${id}/trangthai?trangThai=${status}`, {}); 
  }
}