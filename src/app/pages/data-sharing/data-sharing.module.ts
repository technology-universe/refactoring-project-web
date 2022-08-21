import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DataSharingRoutingModule } from './data-sharing-routing.module';
import { MainComponent } from './main/main.component';
import { MapComponent } from './map/map.component';
import { MapComponent as MapComponentOL } from './map-ol/map.component';
import { PopupComponent } from './popup/popup.component';
import { UpdateNameComponent } from './update-name/update-name.component';
import { ObjFieldListComponent } from './obj-field-list/obj-field-list.component';


@NgModule({
  declarations: [MainComponent, MapComponent, MapComponentOL, PopupComponent, UpdateNameComponent, ObjFieldListComponent],
  imports: [
    CommonModule,
    DataSharingRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class DataSharingModule { }
