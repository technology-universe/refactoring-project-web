import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';

import { DashboardComponent } from './dashboard.component';
import { ListComponent } from './list/list.component';
import { ElementComponent } from './layout/element/element.component';
import { CardComponent } from './layout/element/card/card.component';
import { ChartComponent } from './layout/element/chart/chart.component';
import { ChartStatisticComponent } from './chart-statistic/chart-statistic.component';
import { GridComponent } from './layout/element/grid/grid.component';
import { LayoutComponent } from './layout/layout.component';
import { DetailComponent } from './list/detail/detail.component';
import { DesignComponent } from './list/design/design.component';
import { ConfigurationModalComponent } from './list/design/configuration-modal/configuration-modal.component';
import { CreateComponent } from './list/create/create.component';
import { FilterModalComponent } from './filter-modal/filter-modal.component';
import { ObjClassSelectionComponent } from './list/design/configuration-modal/obj-class-selection/obj-class-selection.component';
import { ObjFieldConfigComponent } from './list/design/configuration-modal/obj-field-config/obj-field-config.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { NgbDateCustomParserFormatter } from '@app/core/services/dashboard/date-formatter.services';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { defineLocale } from 'ngx-bootstrap/chronos';
import { viLocale } from 'ngx-bootstrap/locale';
import { MultiObjFieldConfigComponent } from './list/design/configuration-modal/multi-obj-field-config/multi-obj-field-config.component';
import { HeaderBannerComponent } from './header-banner/header-banner.component';
import { SkeletonModule } from 'primeng/skeleton';
import { CountUpDirective } from '@app/shared/directives/count-up.directive';
import { TabViewModule } from 'primeng/tabview';
import { ChartModule } from 'primeng/chart';
import { DropdownModule } from 'primeng/dropdown';
import { ListboxModule } from 'primeng/listbox';
defineLocale('vi', viLocale);

@NgModule({
  declarations: [
    DashboardComponent,
    ListComponent,
    CreateComponent,
    DesignComponent,
    DetailComponent,
    ElementComponent,
    CardComponent,
    ChartComponent,
    ChartStatisticComponent,
    GridComponent,
    LayoutComponent,
    ConfigurationModalComponent,
    FilterModalComponent,
    ObjClassSelectionComponent,
    ObjFieldConfigComponent,
    MultiObjFieldConfigComponent,
    HeaderBannerComponent,
    CountUpDirective,
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule,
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
export class DashboardModule {}
