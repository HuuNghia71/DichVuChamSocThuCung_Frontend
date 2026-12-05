import { Component } from '@angular/core'; 
import { RouterOutlet, Router } from '@angular/router'  ;
import { SidebarComponent } from './sidebar/sidebar.component';
import { HeaderComponent } from './header/header.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css'
})
export class AdminLayoutComponent {

  constructor(private router: Router) {
    // 🔥 FIX CỨNG: luôn reload component
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
  }

}
