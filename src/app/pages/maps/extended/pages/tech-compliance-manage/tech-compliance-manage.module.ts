import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TechComplianceManageRoutingModule } from './tech-compliance-manage-routing.module';
import { TechComplianceManageComponent } from './tech-compliance-manage.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [TechComplianceManageComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    TechComplianceManageRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class TechComplianceManageModule {}
