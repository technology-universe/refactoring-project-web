import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedRoutingModule } from './extended-routing.module';
import { ExtendedComponent } from './extended.component';

import { SelecboxSingleChoiceComponent } from './reused/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './reused/selecbox-multi-choice/selecbox-multi-choice.component';
import { MapComponent } from './reused/map/map.component';
import { PopupComponent } from './reused/map/popup/popup.component';
import { SearchableSelectboxSingleChoiceComponent } from './reused/searchable-selectbox-single-choice/searchable-selectbox-single-choice.component';
import { CreateFileUploadModalComponent } from './reused/file-upload-full-modal/create-file-upload-modal/create-file-upload-modal.component';
import { FileUploadFullModalComponent } from './reused/file-upload-full-modal/file-upload-full-modal.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [
    ExtendedComponent,
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    PopupComponent,
    MapComponent,
    SearchableSelectboxSingleChoiceComponent,
    FileUploadFullModalComponent,
    CreateFileUploadModalComponent,
  ],
  imports: [
    CommonModule,
    ExtendedRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
  exports: [
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    SearchableSelectboxSingleChoiceComponent,
    FileUploadFullModalComponent,
    CreateFileUploadModalComponent,
  ],
})
export class ExtendedModule {}
