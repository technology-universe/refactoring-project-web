import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { InspectionRoutingModule } from './inspection-routing.module';
import { InspectionComponent } from './inspection.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { FormComponent } from './create/form/form.component'
import { SelecboxSingleChoiceComponent } from './create/form/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './create/form/selecbox-multi-choice/selecbox-multi-choice.component';
@NgModule({
  declarations: [
    InspectionComponent, 
    DetailComponent, 
    CreateComponent,
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    FormComponent
  ],
  imports: [
    CommonModule,
    InspectionRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class InspectionModule { }
