import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { LicenseHistoryRoutingModule } from './license-history-routing.module';
import { LicenseHistoryComponent } from './license-history.component';
import { DetailComponent } from './detail/detail.component';
import { FilterComponent } from './filter/filter.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [LicenseHistoryComponent, DetailComponent, FilterComponent],
  imports: [
    CommonModule,
    LicenseHistoryRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class LicenseHistoryModule {}
