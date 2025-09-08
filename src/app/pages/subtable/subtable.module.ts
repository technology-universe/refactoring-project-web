import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SubtableRoutingModule } from './subtable-routing.module';
import { SubtableMainComponent } from './subtable-main/subtable-main.component';
import { ReusedModule } from '@app/reused/reused.module';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '@app/shared/shared.module';
import { CreateReportComponent } from './subtable-main/create-report/create-report.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ResendComponent } from './subtable-main/resend/resend.component';

@NgModule({
  declarations: [SubtableMainComponent, CreateReportComponent, ResendComponent],
  imports: [
    AutoFormModule,
    FormsModule,
    CommonModule,
    SubtableRoutingModule,
    SharedModule,
    ReusedModule,
    TranslateModule.forChild(),
  ],
})
export class SubtableModule {}
