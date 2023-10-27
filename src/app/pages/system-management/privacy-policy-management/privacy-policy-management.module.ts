import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PrivacyPolicyManagementRoutingModule } from './privacy-policy-management-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { TreeTableModule } from 'primeng/treetable';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { EditorModule } from 'primeng/editor';

@NgModule({
  declarations: [MainComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    PrivacyPolicyManagementRoutingModule,
    SharedModule,
    ReusedModule,
    TreeTableModule,
    AutoFormModule,
    EditorModule,
  ],
})
export class PrivacyPolicyManagementModule {}
