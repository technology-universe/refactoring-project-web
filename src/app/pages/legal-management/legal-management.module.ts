import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { LegalManagementRoutingModule } from './legal-management-routing.module';

@NgModule({
  declarations: [],
  imports: [CommonModule, SharedModule, ReusedModule, LegalManagementRoutingModule],
})
export class LegalManagementModule {}
