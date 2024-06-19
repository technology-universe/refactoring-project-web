import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { WorkingDocumentManagementComponent } from './working-document-management.component';
import { WorkingDocumentManagementRoutingModule } from './working-document-management-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateComponent } from './create/create.component';
import { CheckboxModule } from 'primeng/checkbox';
import { ModalDetailComponent } from './modal-detail/modal-detail.component';

@NgModule({
  declarations: [WorkingDocumentManagementComponent, CreateComponent, ModalDetailComponent],
  imports: [
    CommonModule,
    WorkingDocumentManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    CheckboxModule,
  ],
})
export class WorkingDocumentManagementModule {}
