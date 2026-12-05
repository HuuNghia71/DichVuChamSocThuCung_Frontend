import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';

@Injectable({ providedIn: 'root' })
export class AuthService {

  // SỬA LẠI: Thêm điều kiện kiểm tra môi trường trình duyệt
  saveToken(token: string) {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  // SỬA LẠI: Thêm điều kiện kiểm tra môi trường trình duyệt
  getToken(): string | null {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  }

  getRole(): string | null {
    const token = this.getToken();
    if (!token) return null;
  
    const decoded: any = jwtDecode(token);
  
    const role =
      decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
      || decoded.role
      || null;
  
    return role?.trim(); 
  }

  isAdmin(): boolean {
    return this.getRole() === 'Q001'; // Thay đổi theo mã quyền thực tế của bạn
  }

  isEmployee(): boolean {
    return this.getRole() === 'Q002'; // Thay đổi theo mã quyền thực tế của bạn
  }

  getUsername(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const decoded: any = jwtDecode(token);
      // Lấy Tên đăng nhập (ClaimTypes.Name) từ JWT của .NET
      const username = decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] 
                    || decoded.unique_name 
                    || decoded.name;
                    
      return username || null;
    } catch (e) {
      console.error('Lỗi khi giải mã token:', e);
      return null;
    }
  }

  // Thêm hàm này bên dưới hàm getUsername()
  getMaKhachHang(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const decoded: any = jwtDecode(token);
      return decoded.MaKhachHang || null; // Khớp với tên Claim đã khai báo ở C#
    } catch (e) {
      return null;
    }
  }
}