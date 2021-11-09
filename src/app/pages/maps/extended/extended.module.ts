import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedRoutingModule } from './extended-routing.module';
import { ExtendedComponent } from './extended.component';
// import { SelectionExtendedComponent } from './selection-extended/selection-extended.component';
import { MapsComponent } from './selection-header/maps/maps.component';
import { PopupComponent } from './selection-header/maps/popup/popup.component';
import { SelectionExtendedComponent } from './selection-extended/selection-extended.component';
import { DatalistExtendedComponent } from './datalist-extended/datalist-extended.component';
import { FormComponent } from './selection-header/form/form.component';
import { SelectionHeaderComponent } from './selection-header/selection-header.component';
import { SelecboxSingleChoiceComponent } from './selection-header/form/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './selection-header/form/selecbox-multi-choice/selecbox-multi-choice.component';

@NgModule({
  declarations: [
    ExtendedComponent, 
    SelectionExtendedComponent, 
    DatalistExtendedComponent, 
    FormComponent,
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    SelectionHeaderComponent,
    MapsComponent,
    PopupComponent
  ],
  imports: [
    CommonModule,
    ExtendedRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ExtendedModule { }
