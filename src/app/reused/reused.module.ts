import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';

import { ConfirmModalComponent } from './confirm-modal/confirm-modal.component';
import { SelectboxComponent } from './selectbox/selectbox.component';
import { NotifyModalComponent } from './notify-modal/notify-modal.component';
import { SearchboxComponent } from './searchbox/searchbox.component';
import { CollapseListComponent } from './collapse-list/collapse-list.component';
import { ConfirmInputModalComponent } from './confirm-input-modal/confirm-input-modal.component';
import { ChangeAvatarModalComponent } from './change-avatar-modal/change-avatar-modal.component';

import { SelectboxWSearchComponent } from './selectbox-w-search/selectbox-w-search.component';
import { SelectboxWSearchUserComponent } from './selectbox-w-search-user/selectbox-w-search-user.component';
import { SearchableSelectboxComponent } from './searchable-selectbox/searchable-selectbox.component';

import { RoleInfoModalComponent } from './role-info-modal/role-info-modal.component';
import { ConfirmSyncModalComponent } from './confirm-sync-modal/confirm-sync-modal.component';
import { FileUploadComponent } from './file-upload/file-upload.component';
import { RequiredNotifyComponent } from './required-notify/required-notify.component';
import { AttachedFileModalComponent } from './attached-file-modal/attached-file-modal.component';
import { SelectboxMultiChoiceComponent } from './selectbox-multi-choice/selectbox-multi-choice.component';
import { ViewAttachFileModalComponent } from './view-attach-file-modal/view-attach-file-modal.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { SelectboxMultiChoiceTableComponent } from './selectbox-multi-choice-table/selectbox-multi-choice-table.component';
import { FileUploadModalComponent } from './file-upload-modal/file-upload-modal.component';
import { DynamicSelectboxSingleChoiceComponent } from './dynamic-form/selectbox-single-choice/selectbox-single-choice.component';
import { DynamicSelectboxMultiChoiceComponent } from './dynamic-form/selectbox-multi-choice/selectbox-multi-choice.component';
import { TagsInputVComponent } from './tags-input-v/tags-input-v.component';
import { FormsModule } from '@angular/forms';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { NgxMaskModule } from 'ngx-mask';
import { DynamicSelectboxWSearchComponent } from './dynamic-form/selectbox-w-search/selectbox-w-search.component';
import { TermsOfUseComponent } from './terms-of-use/terms-of-use.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { MultiChoiceListModalComponent } from './multi-choice-list-modal/multi-choice-list-modal.component';
import { ContentViewComponent } from './content-view/content-view.component';
import { ImportResultModalComponent } from './import-result-modal/import-result-modal.component';
import { IconPickerComponent } from './icon-picker/icon-picker.component';
import { IconPickerModule } from 'ngx-icon-picker';
import { DropdownModule } from 'primeng/dropdown';
import { TagInputModule } from 'ngx-chips';
import { FileUploadModalV2Component } from './file-upload-modal-v2/file-upload-modal.component';
import { SelectboxWSearchLayerComponent } from './selectbox-w-search-layer/selectbox-w-search-layer.component';
import { ExportResultModalComponent } from './export-result-modal/export-result-modal.component';
import { ImportAddOnComponent } from './import-addon/import-addon.component';
import { ColorPickerModule } from 'primeng/colorpicker';
import { ImportExtendedComponent } from '@app/reused/import-extended/import-extended.component';
import { SelectboxWSearchEdpiComponent } from '@app/reused/selectbox-w-search-edpi/selectbox-w-search-edpi.component';
import { CategoryExportExcelComponent } from './category-export-excel/category-export-excel.component';
import { ScrollDownComponent } from './scroll-down/scroll-down.component';
import { SelectboxMenuObjclassComponent } from './selectbox-menu-objclass/selectbox.component';
import { BaseUploadFileComponent } from './base-upload-file/base-upload-file.component';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { ButtonModule } from 'primeng/button';
import { SyncButtonComponent } from './sync-button/sync-button.component';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    ConfirmModalComponent,
    SelectboxComponent,
    NotifyModalComponent,
    SearchboxComponent,
    CollapseListComponent,
    ConfirmInputModalComponent,
    ChangeAvatarModalComponent,
    SelectboxWSearchComponent,
    SelectboxWSearchEdpiComponent,
    SelectboxWSearchUserComponent,
    SearchableSelectboxComponent,
    RoleInfoModalComponent,
    ConfirmSyncModalComponent,
    FileUploadComponent,
    RequiredNotifyComponent,
    AttachedFileModalComponent,
    SelectboxMultiChoiceComponent,
    ViewAttachFileModalComponent,
    SelectboxMultiChoiceTableComponent,
    FileUploadModalComponent,
    FileUploadModalV2Component,
    BaseUploadFileComponent,
    DynamicSelectboxSingleChoiceComponent,
    DynamicSelectboxMultiChoiceComponent,
    TagsInputVComponent,
    DynamicSelectboxWSearchComponent,
    TermsOfUseComponent,
    PrivacyPolicyComponent,
    MultiChoiceListModalComponent,
    ContentViewComponent,
    ImportResultModalComponent,
    IconPickerComponent,
    SelectboxWSearchLayerComponent,
    ExportResultModalComponent,
    ImportAddOnComponent,
    ImportExtendedComponent,
    CategoryExportExcelComponent,
    ScrollDownComponent,
    SelectboxMenuObjclassComponent,
    SyncButtonComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    SharedModule,
    NgxDocViewerModule,
    FormsModule,
    TypeaheadModule.forRoot(),
    NgxMaskModule.forChild(),
    IconPickerModule,
    DropdownModule,
    TagInputModule,
    ColorPickerModule,
    TableModule,
    ToastModule,
    ConfirmPopupModule,
    ButtonModule,
    ConfirmDialogModule,
  ],
  exports: [
    ConfirmModalComponent,
    SelectboxComponent,
    NotifyModalComponent,
    SearchboxComponent,
    SelectboxWSearchComponent,
    SelectboxWSearchEdpiComponent,
    SelectboxWSearchUserComponent,
    SearchableSelectboxComponent,
    CollapseListComponent,
    ConfirmInputModalComponent,
    ChangeAvatarModalComponent,
    RoleInfoModalComponent,
    ConfirmSyncModalComponent,
    FileUploadComponent,
    RequiredNotifyComponent,
    AttachedFileModalComponent,
    SelectboxMultiChoiceComponent,
    ViewAttachFileModalComponent,
    SelectboxMultiChoiceTableComponent,
    FileUploadModalComponent,
    FileUploadModalV2Component,
    BaseUploadFileComponent,
    DynamicSelectboxSingleChoiceComponent,
    DynamicSelectboxMultiChoiceComponent,
    TagsInputVComponent,
    DynamicSelectboxWSearchComponent,
    TermsOfUseComponent,
    PrivacyPolicyComponent,
    MultiChoiceListModalComponent,
    NgxMaskModule,
    ContentViewComponent,
    ImportResultModalComponent,
    IconPickerComponent,
    SelectboxWSearchLayerComponent,
    ExportResultModalComponent,
    ImportAddOnComponent,
    ImportExtendedComponent,
    ColorPickerModule,
    CategoryExportExcelComponent,
    ScrollDownComponent,
    SelectboxMenuObjclassComponent,
    SyncButtonComponent,
  ],
})
export class ReusedModule {}
