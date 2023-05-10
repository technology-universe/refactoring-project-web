import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CreateComponent } from './create/create.component';
import { DesignComponent } from './design/design.component';
import { AutoFormModule } from '@reused/auto-form/auto-form.module';
import { CreateInputComponent } from './design/create-input/create-input.component';
import { ReportFormManagementComponent } from './report-form-management.component';
import { ReportFormManagementRoutingModule } from './report-form-management-routing.module';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';

@NgModule({
  declarations: [
    ReportFormManagementComponent,
    CreateComponent,
    DesignComponent,
    CreateInputComponent,
  ],
  imports: [
    CommonModule,
    ReportFormManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
    InputTextModule,
  ],
})
export class ReportFormManagementModule {}
