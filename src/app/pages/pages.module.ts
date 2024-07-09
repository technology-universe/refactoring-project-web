import { NgModule } from '@angular/core';
import { ClipboardModule } from 'ngx-clipboard';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReusedModule } from '@reused/reused.module';
import { SharedModule } from '@shared/shared.module';

import { PagesRoutingModule } from './pages-routing.module';
import { PagesComponent } from './pages.component';
import { SidebarComponent } from '@app/shared/sidebar/sidebar.component';
import { FooterComponent } from '@app/shared/footer/footer.component';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { DialogModule } from 'primeng/dialog';
import { NgIdleModule } from '@ng-idle/core';
import {
  DefaulTimeoutProvider,
  TimeoutInterceptorProvider,
} from '@app/core/interceptor/timeout-config.intercept';
import { LoaderInterceptorProvider } from '@app/core/interceptor/loader.interceptor';
import { MenuStateService } from '@app/core/services/state/menu-state.service';
import { IConfig, NgxMaskModule } from 'ngx-mask';

const maskConfig: Partial<IConfig> = {
  allowNegativeNumbers: true,
  thousandSeparator: '.',
  decimalMarker: ',',
};

@NgModule({
  declarations: [PagesComponent, SidebarComponent, FooterComponent],
  imports: [
    PagesRoutingModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    ClipboardModule,
    ReusedModule,
    SharedModule,
    ToastModule,
    ButtonModule,
    RippleModule,
    DialogModule,
    NgIdleModule.forRoot(),
    NgxMaskModule.forRoot(maskConfig),
  ],
  providers: [
    MenuStateService,
    DefaulTimeoutProvider,
    TimeoutInterceptorProvider,
    LoaderInterceptorProvider,
  ],
})
export class PagesModule {}
