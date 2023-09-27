import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdministrativeFormalitiesRoutingModule } from './administrative-formalities-routing.module'
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { FormalityComponent } from './formality/formality.component';
import { SectorComponent } from './sector/sector.component';
import { ProcedLevelComponent } from './proced-level/proced-level.component';
import { ConfigModalComponent } from './formality/config-modal/config-modal.component';


@NgModule({
  declarations: [MainComponent, FormalityComponent, SectorComponent, ProcedLevelComponent, ConfigModalComponent],
  imports: [
    CommonModule,
    AdministrativeFormalitiesRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class AdministrativeFormalitiesModule { }
