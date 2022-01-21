import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SubtableRoutingModule } from './subtable-routing.module';
import { SubtableMainComponent } from './subtable-main/subtable-main.component';
import { ReusedModule } from '@app/reused/reused.module';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { SelecboxMultiChoiceComponentSubTable } from './reused/selecbox-multi-choice/selecbox-multi-choice.component';
import { SelecboxSingleChoiceComponentSubTable } from './reused/selecbox-single-choice/selecbox-single-choice.component';
import { SharedModule } from '@app/shared/shared.module';


@NgModule({
  declarations: [
    SubtableMainComponent, 
    SelecboxMultiChoiceComponentSubTable, 
    SelecboxSingleChoiceComponentSubTable
  ],
  imports: [
    FormsModule,
    CommonModule,
    SubtableRoutingModule,
    SharedModule,
    ReusedModule,
    TranslateModule.forChild(),
  ]
})
export class SubtableModule { }
