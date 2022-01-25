import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceStabilizedGoodRoutingModule } from './price-stabilized-good-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TableModule } from 'primeng/table';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { HideComponent } from './hide/hide.component';
import { TreeTableModule } from 'primeng/treetable';

@NgModule({
  declarations: [MainComponent, CreateComponent, HideComponent],
  imports: [
    CommonModule,
    PriceStabilizedGoodRoutingModule,
    SharedModule,
    ReusedModule,
    TableModule,
    TreeTableModule
  ]
})
export class PriceStabilizedGoodModule { }
