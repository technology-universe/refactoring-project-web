import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BusinessProcessConfigRoutingModule } from './business-process-config-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { BusinessProcessConfigComponent } from './business-process-config.component';
import { StepComponent } from './step/step.component';
import { RecipientComponent } from './recipient/recipient.component';
import { CreateStepComponent } from './create-step/create-step.component';
import { CreateRecipientComponent } from './create-recipient/create-recipient.component';



@NgModule({
  declarations: [BusinessProcessConfigComponent, StepComponent, RecipientComponent, CreateStepComponent, CreateRecipientComponent],
  imports: [
    CommonModule,
    BusinessProcessConfigRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class BusinessProcessConfigModule { }
