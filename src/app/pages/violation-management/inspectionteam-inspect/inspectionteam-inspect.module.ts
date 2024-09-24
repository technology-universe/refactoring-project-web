import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InspectionteamInspectRoutingModule } from './inspectionteam-inspect-routing.module';
import { InspectionteamInspectComponent } from './inspectionteam-inspect.component';
import { CreateComponent } from './create/create.component';
import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DetailComponent } from './detail/detail.component';
import { TeammemberModalComponent } from './create/teammember-modal/teammember-modal/teammember-modal.component';
import { ViolationManagementModule } from '@app/pages/violation-management/violation-management.module';


@NgModule({
  declarations: [InspectionteamInspectComponent,CreateComponent, DetailComponent, TeammemberModalComponent],
  imports: [
    CommonModule,
    InspectionteamInspectRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ViolationManagementModule

  ]
})
export class InspectionteamInspectModule { }
