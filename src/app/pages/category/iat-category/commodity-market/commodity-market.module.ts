import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CommodityMarketRoutingModule } from './commodity-market-routing.module';
import { CreateComponent } from './create/create.component';
import { MainComponent } from './main/main.component';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [CreateComponent, MainComponent],
  imports: [
    CommonModule,
    CommodityMarketRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule,
    DropdownModule,
  ],
})
export class CommodityMarketModule {}
