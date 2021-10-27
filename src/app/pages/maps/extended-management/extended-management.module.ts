import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedManagementRoutingModule } from './extended-management-routing.module';

import { ExtendedManagementComponent } from './extended-management.component';
import { MapsComponent } from './selection-header/maps/maps.component';
import { PopupComponent } from './selection-header/maps/popup/popup.component';
import { SelectionExtendedComponent } from './selection-extended/selection-extended.component';
import { FormComponent } from './selection-header/form/form.component';
import { SelectionHeaderComponent } from './selection-header/selection-header.component';
import { SelecboxSingleChoiceComponent } from './selection-header/form/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './selection-header/form/selecbox-multi-choice/selecbox-multi-choice.component';

@NgModule({
  declarations: [ExtendedManagementComponent, MapsComponent, SelectionExtendedComponent, FormComponent, SelectionHeaderComponent, SelecboxSingleChoiceComponent, SelecboxMultiChoiceComponent, PopupComponent],
  imports: [
    CommonModule,
    ExtendedManagementRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ExtendedManagementModule { }
