import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DataSharingRoutingModule } from './data-sharing-routing.module';
import { MainComponent } from './main/main.component';
import { MapComponent } from './map/map.component';
import { CheckboxModule } from 'primeng/checkbox';
import { SelectButtonModule } from 'primeng/selectbutton';
import { DropdownModule } from 'primeng/dropdown';
import { DataSharingModule as DataSharingModuleCommon } from '../data-sharing/data-sharing.module';

@NgModule({
  declarations: [MainComponent, MapComponent],
  imports: [
    CommonModule,
    DataSharingRoutingModule,
    SharedModule,
    ReusedModule,
    DataSharingModuleCommon,
    CheckboxModule,
    SelectButtonModule,
    DropdownModule,
  ],
})
export class DataSharingModule {}
