import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ObjFieldManagementComponent } from './obj-field-management.component';
import { ObjFieldManagementRoutingModule } from './obj-field-management-routing.module';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { ObjClassSelectionComponent } from './obj-class-selection/obj-class-selection.component';
import { UpdateComponent } from './obj-field-config/update/update.component';
import { ConstraintConfigComponent } from './obj-field-config/constraint-config/constraint-config.component';
import { CreateComponent } from './obj-field-config/create/create.component';

@NgModule({
    declarations: [ObjFieldManagementComponent, ObjFieldConfigComponent, ObjClassSelectionComponent, UpdateComponent, ConstraintConfigComponent, CreateComponent],
    imports: [
        CommonModule,
        SharedModule,
        ReusedModule,
        ObjFieldManagementRoutingModule,
    ]
})
export class ObjFieldManagementModule { }
