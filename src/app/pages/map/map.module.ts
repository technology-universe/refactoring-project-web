import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '../../shared/shared.module';
import { ReusedModule } from '../../reused/reused.module';

import { MapRoutingModule } from './map-routing.module';
import { MainComponent } from './main/main.component';
import { ArcgisComponent } from './arcgis/arcgis.component';
import { TextEditorComponent } from './text-editor/text-editor.component';
@NgModule({
  declarations: [MainComponent, ArcgisComponent, TextEditorComponent],
  imports: [
    CommonModule,
    MapRoutingModule,
    ClipboardModule,
    SharedModule,
    ReusedModule
  ]
})
export class MapModule { }
