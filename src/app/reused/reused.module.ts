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
import { PopupDataComponent } from './popup-data/popup-data.component';
import { PopupExtendComponent } from './popup-data/popup-extend/popup-extend.component';
import { PopupEditorComponent } from './popup-editor/popup-editor.component';
import { SelectboxWSearchComponent } from './selectbox-w-search/selectbox-w-search.component';
import { SelecboxSingleChoiceComponent } from './popup-editor/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './popup-editor/selecbox-multi-choice/selecbox-multi-choice.component';
import { RoleInfoModalComponent } from './role-info-modal/role-info-modal.component';
import { ConfirmSyncModalComponent } from './confirm-sync-modal/confirm-sync-modal.component';
import { SpinnerComponent } from '@app/shared/spinner/spinner.component';
import { FileUploadComponent } from './file-upload/file-upload.component';
import { RequiredNotifyComponent } from './required-notify/required-notify.component';
import { AttachedFileModalComponent } from './attached-file-modal/attached-file-modal.component';

@NgModule({
  declarations: [
    ConfirmModalComponent, 
    SelectboxComponent, 
    NotifyModalComponent, 
    SearchboxComponent, 
    CollapseListComponent, 
    ConfirmInputModalComponent, 
    ChangeAvatarModalComponent, 
    PopupDataComponent, 
    PopupExtendComponent, 
    PopupEditorComponent, 
    SelectboxWSearchComponent, 
    SelecboxSingleChoiceComponent, 
    SelecboxMultiChoiceComponent, 
    RoleInfoModalComponent,
    ConfirmSyncModalComponent,
    SpinnerComponent,
    FileUploadComponent,
    RequiredNotifyComponent,
    AttachedFileModalComponent
  ],
  imports: [
    CommonModule,
    SharedModule
  ],
  exports: [
    ConfirmModalComponent,
    SelectboxComponent,
    NotifyModalComponent,
    SearchboxComponent, 
    SelectboxWSearchComponent,
    CollapseListComponent,
    ConfirmInputModalComponent,
    ChangeAvatarModalComponent,
    PopupDataComponent,
    PopupEditorComponent,
    RoleInfoModalComponent,
    ConfirmSyncModalComponent,
    SpinnerComponent,
    FileUploadComponent,
    RequiredNotifyComponent,
    AttachedFileModalComponent
  ]
})
export class ReusedModule { }
