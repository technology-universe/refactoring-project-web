import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { LicenseHistoryRoutingModule } from './egov-report-routing.module';
import { EgovReportComponent } from './egov-report.component';
import { DetailComponent } from './detail/detail.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateComponent } from './create/create.component';
import { LogComponent } from './logs/logs.component';
import { DropdownModule } from 'primeng/dropdown';
import { CreateValueComponent } from './create-value/create-value.component';
import { DividerModule } from 'primeng/divider';

@NgModule({
  declarations: [
    EgovReportComponent,
    DetailComponent,
    CreateComponent,
    LogComponent,
    CreateValueComponent,
  ],
  imports: [
    CommonModule,
    LicenseHistoryRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
    DividerModule,
  ],
})
export class EgovReportModule {}
