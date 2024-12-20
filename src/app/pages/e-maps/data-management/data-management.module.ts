import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '@shared/shared.module';
import { EMapSharedModule } from './shared/shared.module';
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
import { LinkTableMngModule } from './add-on-modules/link-table-mng/link-table-mng.module';
import { ImportExcelComponent } from './widgets/editor-widget/import-excel/import-excel.component';
import { HandmadeComponent } from './widgets/editor-widget/handmade/handmade.component';
import { NgxCaptureModule } from 'ngx-capture';
import { PopupSummaryComponent } from './reused/popup-summary/popup-summary.component';
import { PopupFilterComponent } from './widgets/search-widget/popup-filter/popup-filter.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DropdownModule } from 'primeng/dropdown';
import { LayerItemComponent } from './widgets/layer-list/layer-item/layer-item.component';
import { MultiSelectModule } from 'primeng/multiselect';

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
    ImportExcelComponent,
    HandmadeComponent,
    PopupSummaryComponent,
    PopupFilterComponent,
    LayerItemComponent,
  ],
  imports: [
    CommonModule,
    DataManagementRoutingModule,
    ClipboardModule,
    SharedModule,
    ReusedModule,
    LinkTableMngModule,
    EMapSharedModule,
    NgxCaptureModule,
    AutoFormModule,
    DropdownModule,
    MultiSelectModule,
  ],
})
export class DataManagementModule {}
