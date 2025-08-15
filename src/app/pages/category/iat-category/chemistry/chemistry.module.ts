import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChemistryRoutingModule } from './chemistry-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    ChemistryRoutingModule,
    SharedModule,
    ReusedModule,
    DropdownModule,
  ],
})
export class ChemistryModule {}
