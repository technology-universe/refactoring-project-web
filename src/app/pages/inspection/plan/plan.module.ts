import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PlanRoutingModule } from './plan-routing.module';
import { PlanComponent } from './plan.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { BusinessModalComponent } from './business-modal/business-modal.component';
import { PopupWaringComponent } from './popup-waring/popup-waring.component';

@NgModule({
  declarations: [PlanComponent, DetailComponent, CreateComponent, BusinessModalComponent,PopupWaringComponent],
  imports: [
    CommonModule,
    PlanRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    NgxDocViewerModule
  ]
})
export class PlanModule { }
