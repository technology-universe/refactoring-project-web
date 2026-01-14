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
import { TagInputModule } from 'ngx-chips';
import { FormulaDesignFormComponent } from './design/create-input/formula-design-form/formula-design-form.component';
import { ObjClassSelectionComponent } from './design/create-input/formula-design-form/obj-class-selection/obj-class-selection.component';
import { ObjFieldConfigComponent } from './design/create-input/formula-design-form/obj-field-config/obj-field-config.component';
import { CalculatorComponent } from './design/create-input/formula-design-form/calculator/calculator.component';
import { TagModule } from 'primeng/tag';

@NgModule({
  declarations: [
    ReportFormManagementComponent,
    CreateComponent,
    DesignComponent,
    CreateInputComponent,
    FormulaDesignFormComponent,
    ObjClassSelectionComponent,
    ObjFieldConfigComponent,
    CalculatorComponent,
  ],
  imports: [
    CommonModule,
    ReportFormManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    TagInputModule,
    TagModule,
  ],
})
export class ReportFormManagementModule {}
