import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { LegalDocRoutingModule } from './legal-document-routing.module';
import { DetailComponent } from './detail/detail.component';
import { AssignAdmstrProcedComponent } from './assign-admstr-proced/assign-admstr-proced.component';
import { TableModule } from 'primeng/table';

@NgModule({
  declarations: [MainComponent, CreateComponent, DetailComponent, AssignAdmstrProcedComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    LegalDocRoutingModule,
    TableModule
  ]
})
export class LegalDocModule { }
