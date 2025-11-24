import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '@shared/shared.module';
import { MapSharedModule } from './shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { DataManagementRoutingModule } from './data-management-routing.module';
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
import { FileUploadModule } from 'primeng/fileupload';

import { FillCoordinatesInputDynamicComponent } from './reused-dynamic/fill-coordinates-input/fill-coordinates-input.component';
import { PopupDataDynamicComponent } from './reused-dynamic/popup-data/popup-data.component';
import { PopupExtendDynamicComponent } from './reused-dynamic/popup-data/popup-extend/popup-extend.component';
import { PopupEditorDynamicComponent } from './reused-dynamic/popup-editor/popup-editor.component';
import { LinkTableMngDynamicModule } from './add-on-modules/link-table-mng-dynamic/link-table-mng.module';
import { MainClusterComponent } from './main-cluster/main.component';
import { LayerListClusterComponent } from './widgets/layer-list-cluster/layer-list.component';
import { PopupOCRComponent } from './reused/popup-ocr/popup-ocr.component';
import { DocumentCanvasComponent } from './reused/document-canvas/document-canvas.component';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { PopupSmartReaderComponent } from './reused/popup-smart-reader/popup-smart-reader.component';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { DividerModule } from 'primeng/divider';
import { CheckboxModule } from 'primeng/checkbox';
import { ConfirmPopupModule } from 'primeng/confirmpopup';

@NgModule({
  declarations: [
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

    FillCoordinatesInputDynamicComponent,
    PopupDataDynamicComponent,
    PopupExtendDynamicComponent,
    PopupEditorDynamicComponent,

    MainClusterComponent,
    LayerListClusterComponent,
    PopupOCRComponent,
    PopupSmartReaderComponent,
    DocumentCanvasComponent,
  ],
  imports: [
    CommonModule,
    DataManagementRoutingModule,
    ClipboardModule,
    SharedModule,
    ReusedModule,
    LinkTableMngModule,
    LinkTableMngDynamicModule,
    MapSharedModule,
    NgxCaptureModule,
    AutoFormModule,
    FileUploadModule,
    ConfirmDialogModule,
    DialogModule,
    CalendarModule,
    DropdownModule,
    TooltipModule,
    ButtonModule,
    RippleModule,
    DividerModule,
    CheckboxModule,
    ConfirmPopupModule,
  ],
})
export class DataManagementModule {}
