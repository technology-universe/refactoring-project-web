import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DialogueResultManagementRoutingModule } from './dialogue-result-management-routing.module';
import { DialogueResultManagementComponent } from './dialogue-result-management.component';
import { ComplaintManagementModule } from '../complaint-management.module';
import { CreateComponent } from './create/create.component';
import { ConfigModalComponent } from './content-modal/content-modal.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CheckboxModule } from 'primeng/checkbox';
import { DetailComponent } from './detail/detail.component';
import { CreateContentComponent } from './create-content/create-content.component';
import { FileUploadModalV2Component } from './file-upload-modal-v2/file-upload-modal.component';

@NgModule({
  declarations: [
    DialogueResultManagementComponent,
    CreateComponent,
    ConfigModalComponent,
    DetailComponent,
    CreateContentComponent,
    FileUploadModalV2Component,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DialogueResultManagementRoutingModule,
    ComplaintManagementModule,
    AutoFormModule,
    CheckboxModule,
  ],
})
export class DialogueResultManagementModule {}
