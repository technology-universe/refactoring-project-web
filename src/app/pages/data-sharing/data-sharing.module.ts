import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DataSharingRoutingModule } from './data-sharing-routing.module';
import { MainComponent } from './main/main.component';
import { MapComponent } from './map/map.component';
import { PopupComponent } from './popup/popup.component';


@NgModule({
  declarations: [MainComponent, MapComponent, PopupComponent],
  imports: [
    CommonModule,
    DataSharingRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class DataSharingModule { }
