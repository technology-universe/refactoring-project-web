import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HTTP_INTERCEPTORS,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoaderService } from '../services/loader/loader.service';

@Injectable()
export class LoaderInterceptor implements HttpInterceptor {
  requestEventCount = 0;

  constructor(private _loaderService: LoaderService) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    if (request.url.includes('NotificationLog/ofMine/listPaging'))
      return next.handle(request);

    this._loaderService.show();
    this.requestEventCount++;

    return next.handle(request).pipe(
      finalize(() => {
        this.requestEventCount--;
        if (this.requestEventCount === 0) {
          this._loaderService.hide();
        }
      })
    );
  }
}

/**
 * Provider POJO for the interceptor
 */
export const LoaderInterceptorProvider = {
  provide: HTTP_INTERCEPTORS,
  useClass: LoaderInterceptor,
  multi: true,
};
