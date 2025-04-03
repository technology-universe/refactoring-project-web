import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { SharedDataService } from '../../shared/services/shared-data.service';
import { ExtendedModule } from '../../extended.module';
import { IndSupportPlanRoutingModule } from '@app/pages/industrial-promotion/pages/ind-support-plan/ind-support-plan-routing.module';
import { IndSupportPlanComponent } from '@app/pages/industrial-promotion/pages/ind-support-plan/ind-support-plan.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    IndSupportPlanComponent,
    DetailComponent,
    CreateComponent,
  ],
  imports: [
    CommonModule,
    IndSupportPlanRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ExtendedModule,
    DropdownModule
  ],
  providers: [SharedDataService],
})
export class IndSupportPlanModule {}
