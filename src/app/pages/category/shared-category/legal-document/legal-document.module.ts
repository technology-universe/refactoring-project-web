import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeTableModule } from 'primeng/treetable';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { LegalDocRoutingModule } from './legal-document-routing.module';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [MainComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    TreeTableModule,
    LegalDocRoutingModule,
  ]
})
export class LegalDocModule { }
