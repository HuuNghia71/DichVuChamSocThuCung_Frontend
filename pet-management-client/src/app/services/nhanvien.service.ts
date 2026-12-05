import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NhanvienService {
  private apiUrl = '/api-authentication/Nhanvien';

  constructor(private http: HttpClient) {}

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  search(keyword: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/search`, { params: { keyword } });
  }

  create(dto: any): Observable<any> {
    return this.http.post(this.apiUrl, dto);
  }

  update(dto: any): Observable<any> {
    return this.http.put(this.apiUrl, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
