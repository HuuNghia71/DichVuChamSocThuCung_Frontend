import { ApplicationConfig, provideBrowserGlobalErrorListeners, importProvidersFrom } from '@angular/core';
import { provideRouter, withRouterConfig } from '@angular/router';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { routes } from './app.routes';
import { jwtInterceptor } from './services/jwt.interceptor'; // Đảm bảo đường dẫn này đúng

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // ✅ FIX reload component khi cùng URL
    provideRouter(routes, withRouterConfig({
      onSameUrlNavigation: 'reload'
    })),

    // ✅ CHỈ GỌI MỘT LẦN DUY NHẤT
    provideHttpClient(
      withFetch(),
      withInterceptors([jwtInterceptor]) 
    ),

    importProvidersFrom(FormsModule),
    provideClientHydration(withEventReplay())
  ]
};