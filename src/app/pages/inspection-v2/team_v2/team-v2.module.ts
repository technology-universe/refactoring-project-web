import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DropdownModule } from 'primeng/dropdown';
import { TreeTableModule } from 'primeng/treetable';
import { TableModule } from 'primeng/table';
import { TeamV2RoutingModule } from './team-v2-routing.module';
import { TeamV2Component } from './team-v2.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { ConfigModalComponent } from './create/config-modal/config-modal.component';
import { TeamMemberDiaryComponent } from './team-member-diary/team-member-diary.component';
import { ConfigDeadlineModalComponent } from './config-deadline-modal/config-deadline-modal.component';
import { DeadlineDiaryComponent } from './deadline-diary/deadline-diary.component';

@NgModule({
  declarations: [TeamV2Component,CreateComponent,DetailComponent,ConfigModalComponent, TeamMemberDiaryComponent, ConfigDeadlineModalComponent, DeadlineDiaryComponent],
  imports: [
    CommonModule,
    TeamV2RoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
    TreeTableModule,
    TableModule,
  ]
})
export class TeamV2Module { }
