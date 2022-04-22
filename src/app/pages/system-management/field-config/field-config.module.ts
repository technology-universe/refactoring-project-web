import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { FieldConfigRoutingModule } from './field-config-routing.module';
import { FieldConfigComponent } from './field-config.component';
import { ObjClassSelectionComponent } from './obj-class-selection/obj-class-selection.component';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { UpdateComponent } from './obj-field-config/update/update.component';
import { ConstraintConfigComponent } from './obj-field-config/constraint-config/constraint-config.component';

@NgModule({
  declarations: [FieldConfigComponent, ObjClassSelectionComponent, ObjFieldConfigComponent, UpdateComponent, ConstraintConfigComponent],
  imports: [
    CommonModule,
    FieldConfigRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class FieldConfigModule { }
