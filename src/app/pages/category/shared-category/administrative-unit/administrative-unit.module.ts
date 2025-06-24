import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdministrativeUnitRoutingModule } from './administrative-unit.routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { Level1Component } from './level1/level1.component';
import { Level2Component } from './level2/level2.component';
import { Level3Component } from './level3/level3.component';
import { CreateComponent } from './main/create/create.component';
import { DetailComponent } from './main/detail/detail.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    MainComponent,
    Level1Component,
    Level2Component,
    Level3Component,
    CreateComponent,
    DetailComponent,
  ],
  imports: [
    CommonModule,
    AdministrativeUnitRoutingModule,
    SharedModule,
    ReusedModule,
    DropdownModule,
  ],
})
export class AdministrativeUnitModule {}
