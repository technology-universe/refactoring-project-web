import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DataSharingRoutingModule } from './data-sharing-routing.module';
import { MainComponent } from './main/main.component';


@NgModule({
  declarations: [MainComponent],
  imports: [
    CommonModule,
    DataSharingRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class DataSharingModule { }
