import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TeamRoutingModule } from './team-routing.module';
import { TeamComponent } from './team.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { ExtendedModule } from '@app/pages/maps/extended/extended.module';

@NgModule({
  declarations: [TeamComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    TeamRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule
  ]
})
export class TeamModule { }
