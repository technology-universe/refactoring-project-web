import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CreateComponent } from './create/create.component';
import { InspectionFieldComponent } from './inspection-field.component';
import { InspectionFieldRoutingModule } from './inspection-field-routing.module';
import { ConfigModalComponent } from './config-modal/config-modal.component';
import { CategoryReusedModule } from '../../reused/category-reused.module';

@NgModule({
  declarations: [InspectionFieldComponent, CreateComponent, ConfigModalComponent],
  imports: [
    CommonModule,
    InspectionFieldRoutingModule,
    SharedModule,
    ReusedModule,
    CategoryReusedModule
  ]
})
export class InspectionFieldModule { }
