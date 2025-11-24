import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ApprovingManagementRoutingModule } from './approving-routing.module';
import { ApprovingComponent } from './approving.component';
import { DetailComponent } from './detail/detail.component';

import { PanelModule } from 'primeng/panel';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { CalendarModule } from 'primeng/calendar';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { TabViewModule } from 'primeng/tabview';
import { BadgeModule } from 'primeng/badge';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ConfirmModalComponent } from './confirm-modal/confirm-modal.component';
import { EnterpriseMapComponent } from './map/map.component';

@NgModule({
  declarations: [
    ApprovingComponent,
    DetailComponent,
    ConfirmModalComponent,
    EnterpriseMapComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ApprovingManagementRoutingModule,
    PanelModule,
    DropdownModule,
    InputTextModule,
    CalendarModule,
    ButtonModule,
    RippleModule,
    TabViewModule,
    BadgeModule,
    TooltipModule,
    DialogModule,
    InputTextareaModule,
  ],
  exports: [],
})
export class ApprovingModule {}
