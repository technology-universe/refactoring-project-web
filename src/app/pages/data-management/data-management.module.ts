import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '../../shared/shared.module';
import { ReusedModule } from '../../reused/reused.module';

import { DataManagementRoutingModule } from './data-management-routing.module';
import { MainComponent } from './main/main.component';
import { ArcgisComponent } from './arcgis/arcgis.component';
import { UpdateLayerComponent } from './arcgis/update-layer/update-layer.component';
import { SearchLayerComponent } from './arcgis/search-layer/search-layer.component';
import { ListLayerComponent } from './arcgis/list-layer/list-layer.component';
import { DynamicMenuDirective } from './shared/directives/dynamic-menu.directive';
import { ControlMenuComponent } from './arcgis/control-menu/control-menu.component';
import { SelectboxComponent } from './resued/selectbox/selectbox.component';
import { ModifyDataComponent } from './arcgis/modify-data/modify-data.component';
@NgModule({
  declarations: [
    MainComponent,
    ArcgisComponent,
    UpdateLayerComponent, 
    SearchLayerComponent, 
    ListLayerComponent, 
    DynamicMenuDirective, 
    ControlMenuComponent, 
    SelectboxComponent, 
    ModifyDataComponent
  ],
  imports: [
    CommonModule,
    DataManagementRoutingModule,
    ClipboardModule,
    SharedModule,
    ReusedModule
  ]
})
export class DataManagementModule { }
