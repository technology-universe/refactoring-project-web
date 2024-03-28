import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ActivitySupervisionComponent } from './activity-supervision.component';
import { ActivitySupervisionRoutingModule } from './activity-supervision-routing.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { ConfigModalComponent } from './create/config-modal/config-modal.component';
import { DropdownModule } from 'primeng/dropdown';
import { TreeTableModule } from 'primeng/treetable';
import { TableModule } from 'primeng/table';
import { SupervisorDiaryComponent } from './supervisor-diary/supervisor-diary.component';
import { CreateModalComponent } from './detail/create-modal/create-modal.component';

@NgModule({
  declarations: [ActivitySupervisionComponent, CreateComponent, DetailComponent, ConfigModalComponent, SupervisorDiaryComponent, CreateModalComponent],
  imports: [
    CommonModule,
    ActivitySupervisionRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
    TreeTableModule,
    TableModule
  ]
})
export class ActivitySupervisionModule { }
