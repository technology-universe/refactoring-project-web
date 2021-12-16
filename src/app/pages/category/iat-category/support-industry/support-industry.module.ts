import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SupportIndustryRoutingModule } from './support-industry-routing.module';
import { CreateComponent } from './create/create.component';
import { MainComponent } from './main/main.component';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';

@NgModule({
  declarations: [CreateComponent, MainComponent],
  imports: [
    CommonModule,
    SupportIndustryRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule
  ]
})
export class SupportIndustryModule { }
