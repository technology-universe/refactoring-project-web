import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '../../shared/shared.module';
import { ReusedModule } from '../../reused/reused.module';

import { ZoningManagementRoutingModule } from './zoning-management-routing.module';
import { MainComponent } from './main/main.component';
import { DynamicMenuDirective } from './shared/directives/dynamic-menu.directive';
import { AddOnWidgetComponent } from './widgets/add-on-widget/add-on-widget.component';
import { LayerListComponent } from './widgets/layer-list/layer-list.component';
import { SearchWidgetComponent } from './widgets/search-widget/search-widget.component';
import { EditorWidgetComponent } from './widgets/editor-widget/editor-widget.component';

import { SelectboxComponent } from './reused/selectbox/selectbox.component';
import { PopupEditorComponent } from './reused/popup-editor/popup-editor.component';
import { FillCoordinatesInputComponent } from './reused/popup-editor/fill-coordinates-input/fill-coordinates-input.component';
import { SelecboxSingleChoiceComponent } from './reused/popup-editor/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './reused/popup-editor/selecbox-multi-choice/selecbox-multi-choice.component';
import { PopupDataComponent } from './reused/popup-data/popup-data.component';
import { PopupExtendComponent } from './reused/popup-data/popup-extend/popup-extend.component';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { PopupDataWardComponent } from './reused/popup-data-ward/popup-data-ward.component';
import { SelectboxWSearchComponent } from './widgets/selectbox-w-search/selectbox-w-search.component';
import { MultiSelectModule } from 'primeng/multiselect';
import { TargetPlanningCreateComponent } from './widgets/target-planning-create/target-planning-create.component';
import { TargetPlanningComponent } from './widgets/target-planning/target-planning.component';
import { DiaryPlanningComponent } from './widgets/diary-planning/diary-planning.component';
import { DiaryTargetPlanningComponent } from './widgets/diary-target-planning/diary-target-planning.component';
import { DiaryPlanningCreateComponent } from './widgets/diary-planning-create/diary-planning-create.component';
import { DiaryTargetPlanningCreateComponent } from './widgets/diary-target-planning-create/diary-target-planning-create.component';
import { LayerFormComponent } from './layer-form/layer-form.component';
import { LayerFormCreateComponent } from './layer-form/layer-form-create/layer-form-create.component';
import { LayerFormDetailComponent } from './layer-form/layer-form-detail/layer-form-detail.component';
import { LayerFormDetailCreateComponent } from './layer-form/layer-form-detail/layer-form-detail-create/layer-form-detail-create.component';
import { LayerFormDetailDetailComponent } from './layer-form/layer-form-detail/layer-form-detail-detail/layer-form-detail-detail.component';
import { DetailLayerFormComponent } from './layer-form/detail-layer-form/detail-layer-form.component';
import { NgxCaptureModule } from 'ngx-capture';
import { LayerListGroupComponent } from './widgets/layer-list-group/layer-list-group.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { TargetResultComponent } from './widgets/target-result/target-result.component';
import { SplitButtonModule } from 'primeng/splitbutton';

@NgModule({
  declarations: [
    MainComponent,
    DynamicMenuDirective,
    AddOnWidgetComponent,
    LayerListComponent,
    LayerListGroupComponent,
    SearchWidgetComponent,
    EditorWidgetComponent,
    SelectboxComponent,
    PopupEditorComponent,
    FillCoordinatesInputComponent,
    PopupDataComponent,
    PopupExtendComponent,
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    PopupDataWardComponent,
    SelectboxWSearchComponent,
    TargetPlanningCreateComponent,
    TargetPlanningComponent,
    DiaryPlanningComponent,
    DiaryTargetPlanningComponent,
    DiaryPlanningCreateComponent,
    DiaryTargetPlanningCreateComponent,
    LayerFormComponent,
    LayerFormCreateComponent,
    LayerFormDetailComponent,
    LayerFormDetailCreateComponent,
    LayerFormDetailDetailComponent,
    DetailLayerFormComponent,
    TargetResultComponent,
  ],
  imports: [
    CommonModule,
    ZoningManagementRoutingModule,
    ClipboardModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule,
    MultiSelectModule,
    NgxCaptureModule,
    AutoFormModule,
    SplitButtonModule,
  ],
  exports: [SelectboxWSearchComponent],
})
export class ZoningManagementModule {}
