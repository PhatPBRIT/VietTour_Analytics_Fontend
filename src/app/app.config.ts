import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
// [1] Thêm withInterceptorsFromDi vào dòng import
import { provideHttpClient, withFetch, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';

import { routes } from './app.routes';
import { ApiInterceptor } from './core/interceptors/api.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideClientHydration(),

    
    provideHttpClient(
      withFetch(),              
      withInterceptorsFromDi()  
    ),

    // [3] Đăng ký Interceptor (Giữ nguyên)
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ApiInterceptor,
      multi: true
    }
  ]
};