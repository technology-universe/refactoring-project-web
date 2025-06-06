import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { TrendingRoutingModule } from './trending-routing.module';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';

import { TrendingComponent } from './trending.component';
import { ChartStatisticComponent } from './chart-statistic/chart-statistic.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { NgbDateCustomParserFormatter } from '@app/core/services/dashboard/date-formatter.services';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { defineLocale } from 'ngx-bootstrap/chronos';
import { viLocale } from 'ngx-bootstrap/locale';
import { SkeletonModule } from 'primeng/skeleton';
import { CountUpDirective } from '@app/shared/directives/count-up.directive';
import { TabViewModule } from 'primeng/tabview';
import { ChartModule } from 'primeng/chart';
import { DropdownModule } from 'primeng/dropdown';
import { ListboxModule } from 'primeng/listbox';
defineLocale('vi', viLocale);

@NgModule({
  declarations: [TrendingComponent, ChartStatisticComponent, CountUpDirective],
  imports: [
    CommonModule,
    TrendingRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    NgbModule,
    ModalModule.forRoot(),
    BsDatepickerModule.forRoot(),
    SkeletonModule,
    TabViewModule,
    ChartModule,
    DropdownModule,
    ListboxModule,
  ],
  providers: [
    DatePipe,
    { provide: NgbDateParserFormatter, useClass: NgbDateCustomParserFormatter },
  ],
})
export class TrendingModule {}
