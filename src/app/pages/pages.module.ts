import { NgModule } from '@angular/core';
import { ClipboardModule } from 'ngx-clipboard';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { HighchartsChartModule } from 'highcharts-angular';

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

@NgModule({
  declarations: [PagesComponent, SidebarComponent, FooterComponent],
  imports: [
    PagesRoutingModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    ClipboardModule,
    HighchartsChartModule,
    ReusedModule,
    SharedModule,
    ToastModule,
    ButtonModule,
    RippleModule,
    DialogModule,
  ],
})
export class PagesModule {}
