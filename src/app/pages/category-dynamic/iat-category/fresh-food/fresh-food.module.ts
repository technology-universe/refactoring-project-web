import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FreshFoodRoutingModule } from './fresh-food-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TableModule } from 'primeng/table';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { HideComponent } from './hide/hide.component';

@NgModule({
  declarations: [MainComponent, CreateComponent, HideComponent],
  imports: [
    CommonModule,
    FreshFoodRoutingModule,
    SharedModule,
    ReusedModule,
    TableModule
  ]
})
export class FreshFoodModule { }
