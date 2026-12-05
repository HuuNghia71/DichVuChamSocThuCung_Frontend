import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { AdminLayoutComponent } from './pages/admin/admin-layout/admin-layout.component';

// 1. IMPORT GIAO DIỆN CỬA HÀNG VỪA TẠO
// (Bạn nhớ sửa lại đường dẫn './pages/main/main.component' cho khớp với thư mục thực tế của bạn nhé)
import { MainComponent } from './pages/main/main.component'; 

export const routes: Routes = [
  // 2. SỬA TRANG MẶC ĐỊNH → HIỂN THỊ CỬA HÀNG KHÁCH HÀNG
  { path: '', component: MainComponent },

  // Login (Dành cho admin / nhân viên đăng nhập)
  { path: 'login', component: LoginComponent },

  // Admin Layout (Khu vực quản lý)
  {
    path: 'admin',
    component: AdminLayoutComponent,
    children: [
      // Dashboard
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/admin/dashboard/dashboard.component')
            .then(m => m.DashboardComponent)
      },

      // ✅ NHÂN VIÊN
      {
        path: 'nhan-vien',
        loadComponent: () =>
          import('./pages/admin/employer/employer.component')
            .then(m => m.EmployerComponent)
      },

      // Các trang khác 
      {
        path: 'khach-hang',
        loadComponent: () =>
          import('./pages/admin/customer/customer.component')
            .then(m => m.CustomerComponent)
      },
      {
        path: 'pet',
        loadComponent: () =>
          import('./pages/admin/pet/pet.component')
            .then(m => m.PetComponent)
      },
      {
        path: 'tai-khoan',
        loadComponent: () =>
          import('./pages/admin/account/account.component')
            .then(m => m.AccountComponent)
      },
      {
        path: 'audit-log',
        loadComponent: () =>
          import('./pages/admin/account/AuditLog/auditlog.component')
            .then(m => m.AuditlogComponent)
      },
      
      // ==================== HÀNG HÓA ====================
      {
        path: 'hang-hoa',
        loadComponent: () =>
          import('./pages/admin/ProductOrder/goods/goods.component')
            .then(m => m.GoodsComponent)
      },
      {
        path: 'nha-cung-cap',
        loadComponent: () =>
          import('./pages/admin/ProductOrder/suppliers/supplier.component')
            .then(m => m.SupplierComponent)
      },
      {
        path: 'dat-hang',
        loadComponent: () =>
          import('./pages/admin/ProductOrder/Restock/Restock.component')
            .then(m => m.RestockComponent)
      },
      {
        path: 'kho-hang',
        loadComponent: () =>
          import('./pages/admin/ProductOrder/warehouse/warehouse.component')
            .then(m => m.WarehouseComponent)
      },
      {
        path: 'don-hang',
        loadComponent: () =>
          import('./pages/admin/ProductOrder/order/order.component')
            .then(m => m.OrderComponent)
      },
      {
        path: 'thanh-toan',
        loadComponent: () =>
          import('./pages/admin/ProductOrder/payment/payment.component')
            .then(m => m.PaymentComponent)
      },

      // ==================== PHIẾU GỬI ====================
      {
        path: 'cage',
        loadComponent: () =>
          import('./pages/admin/boarding/cage/cage.component')
            .then(m => m.CageComponent)
      },
      {
        path: 'combo',
        loadComponent: () =>
          import('./pages/admin/boarding/combo/combo.component')
            .then(m => m.ComboComponent)
      },
      {
        path: 'dat-lich',
        loadComponent: () =>
          import('./pages/admin/boarding/appointment/appointment.component')
            .then(m => m.AppointmentComponent)
      },
      {
        path: 'phieu-gui',
        loadComponent: () =>
          import('./pages/admin/boarding/listboarding/listboarding.component')
            .then(m => m.ListboardingComponent)
      },
      {
        path: 'phieu-kham',
        loadComponent: () =>
          import('./pages/admin/boarding/healthcare/healthcare.component') // 👉 Đường dẫn thư mục nơi chứa file healthcare.component.ts
            .then(m => m.HealthcareComponent)
      },
      {
        path: 'camera',
        loadComponent: () =>
          import('./pages/admin/boarding/ai_camera/camera.component')
            .then(m => m.CameraAIComponent)
      },
      {
        path: 'action-pet',
        loadComponent: () =>
          import('./pages/admin/boarding/Action_Pet/Action_Pet.component')
            .then(m => m.ActionPetComponent)
      },

      // mặc định admin → dashboard
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // fallback - Nếu gõ bậy bạ một đường dẫn không tồn tại, trả về trang cửa hàng
  { path: '**', redirectTo: '' }
];