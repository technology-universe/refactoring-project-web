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
import { CreateReportComponent } from './subtable-main/create-report/create-report.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ResendComponent } from './subtable-main/resend/resend.component';


@NgModule({
  declarations: [
    SubtableMainComponent, 
    SelecboxMultiChoiceComponentSubTable, 
    SelecboxSingleChoiceComponentSubTable, 
    CreateReportComponent, ResendComponent,
  ],
  imports: [
    AutoFormModule,
    FormsModule,
    CommonModule,
    SubtableRoutingModule,
    SharedModule,
    ReusedModule,
    TranslateModule.forChild(),
  ]
})
export class SubtableModule { }
