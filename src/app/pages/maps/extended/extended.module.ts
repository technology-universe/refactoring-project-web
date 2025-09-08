import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedRoutingModule } from './extended-routing.module';
import { ExtendedComponent } from './extended.component';

import { MapComponent } from './reused/map/map.component';
import { PopupComponent } from './reused/map/popup/popup.component';
import { CreateFileUploadModalComponent } from './reused/file-upload-full-modal/create-file-upload-modal/create-file-upload-modal.component';
import { FileUploadFullModalComponent } from './reused/file-upload-full-modal/file-upload-full-modal.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateLevelCertificationProductModalComponent } from './reused/level-certification-product-modal/create-level-certification-product-modal/create-level-certification-product-modal.component';
import { LevelCertificationProductModalComponent } from './reused/level-certification-product-modal/level-certification-product-modal.component';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';

@NgModule({
  declarations: [
    ExtendedComponent,
    PopupComponent,
    MapComponent,
    FileUploadFullModalComponent,
    CreateFileUploadModalComponent,
    LevelCertificationProductModalComponent,
    CreateLevelCertificationProductModalComponent,
  ],
  imports: [
    CommonModule,
    ExtendedRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    AutoFormDynamicModule,
  ],
  exports: [
    FileUploadFullModalComponent,
    CreateFileUploadModalComponent,
    LevelCertificationProductModalComponent,
    CreateLevelCertificationProductModalComponent,
  ],
})
export class ExtendedModule {}
