import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { DataManagementRoutingModule } from './data-management-routing.module';
import { MainComponent } from './main/main.component';
import { AddOnWidgetComponent } from './widgets/add-on-widget/add-on-widget.component';
import { LayerListComponent } from './widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from './widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from './widgets/editor-widget/editor-widget.component';
import { FillCoordinatesInputComponent } from './reused/fill-coordinates-input/fill-coordinates-input.component';
import { PopupDataComponent } from './reused/popup-data/popup-data.component';
import { PopupExtendComponent } from './reused/popup-data/popup-extend/popup-extend.component';
import { PopupEditorComponent } from './reused/popup-editor/popup-editor.component';
import { SelecboxSingleChoiceComponent } from './reused/popup-editor/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './reused/popup-editor/selecbox-multi-choice/selecbox-multi-choice.component';
import { LinkTableMngComponent } from './reused/popup-data/link-table-mng/link-table-mng.component';
import { CreateComponent } from './reused/popup-data/link-table-mng/create/create.component';
import { SelectionOnMapComponent } from './reused/popup-data/link-table-mng/create/selection-on-map/selection-on-map.component';
import { MapModalComponent } from './reused/popup-data/link-table-mng/map-modal/map-modal.component';
import { ExportResultModalComponent } from './widgets/editor-widget/export-result-modal/export-result-modal.component';
import { DangerChemiscalMngComponent } from './reused/popup-data/link-table-mng/childs/danger-chemiscal-mng/danger-chemiscal-mng.component';
import { CreateDcComponent } from './reused/popup-data/link-table-mng/childs/danger-chemiscal-mng/create-dc/create-dc.component';
import { ImportExcelComponent } from './reused/popup-data/link-table-mng/import-excel/import-excel.component';

@NgModule({
  declarations: [
    MainComponent, 
    AddOnWidgetComponent, 
    LayerListComponent, 
    SearchWidgetComponent, 
    EditorWidgetComponent, 
    FillCoordinatesInputComponent,
    PopupDataComponent, 
    PopupExtendComponent, 
    PopupEditorComponent, 
    SelecboxSingleChoiceComponent, 
    SelecboxMultiChoiceComponent, LinkTableMngComponent, CreateComponent, SelectionOnMapComponent, MapModalComponent, ExportResultModalComponent, DangerChemiscalMngComponent, CreateDcComponent, ImportExcelComponent, 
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
