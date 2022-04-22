import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedRoutingModule } from './extended-routing.module';
import { ExtendedComponent } from './extended.component';

import { SelecboxSingleChoiceComponent } from './reused/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './reused/selecbox-multi-choice/selecbox-multi-choice.component';
import { MapComponent } from './reused/map/map.component';
import { PopupComponent } from './reused/map/popup/popup.component';
import { SearchableSelectboxSingleChoiceComponent } from './reused/searchable-selectbox-single-choice/searchable-selectbox-single-choice.component';

@NgModule({
  declarations: [
    ExtendedComponent, 
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    PopupComponent,
    MapComponent,
    SearchableSelectboxSingleChoiceComponent
  ],
  imports: [
    CommonModule,
    ExtendedRoutingModule,
    SharedModule,
    ReusedModule
  ],
  exports: [
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    SearchableSelectboxSingleChoiceComponent
  ]
})
export class ExtendedModule { }
