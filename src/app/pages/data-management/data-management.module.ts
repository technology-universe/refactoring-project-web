import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '../../shared/shared.module';
import { ReusedModule } from '../../reused/reused.module';

import { DataManagementRoutingModule } from './data-management-routing.module';
import { MainComponent } from './main/main.component';
import { AddOnWidgetComponent } from './widgets/add-on-widget/add-on-widget.component';
import { LayerListComponent } from './widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from './widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from './widgets/editor-widget/editor-widget.component';
import { FillCoordinatesInputComponent } from './reused/fill-coordinates-input/fill-coordinates-input.component';
@NgModule({
  declarations: [
    MainComponent, 
    AddOnWidgetComponent, 
    LayerListComponent, 
    SearchWidgetComponent, 
    EditorWidgetComponent, 
    FillCoordinatesInputComponent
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
