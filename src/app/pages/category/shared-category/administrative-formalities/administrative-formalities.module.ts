import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdministrativeFormalitiesRoutingModule } from './administrative-formalities-routing.module'
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { FormalityComponent } from './formality/formality.component';
import { SectorComponent } from './sector/sector.component';


@NgModule({
  declarations: [MainComponent, FormalityComponent, SectorComponent],
  imports: [
    CommonModule,
    AdministrativeFormalitiesRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class AdministrativeFormalitiesModule { }
