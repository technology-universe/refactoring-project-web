import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ProcessingSpecialistRoutingModule } from './processing-specialist-routing.module';
import { ProcessingSpecialistComponent } from './processing-specialist.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [ProcessingSpecialistComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ProcessingSpecialistRoutingModule,
    ComplaintManagementModule,
  ],
})
export class ProcessingSpecialistModule {}
