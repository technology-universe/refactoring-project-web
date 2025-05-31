import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { BusinessOrganizationComponent } from './business-organization.component';
import { BusinessOrganizationRoutingModule } from './business-organization-routing.module';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ListboxModule } from 'primeng/listbox';
import { BadgeModule } from 'primeng/badge';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { MultiSelectModule } from 'primeng/multiselect';
import { CreateBaseEntComponent } from './detail/create/create.component';
import { MapComponent } from './detail/create/map/map.component';

@NgModule({
  declarations: [
    BusinessOrganizationComponent,
    DetailComponent,
    CreateComponent,
    CreateBaseEntComponent,
    MapComponent,
  ],
  imports: [
    CommonModule,
    BusinessOrganizationRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
    InputTextModule,
    InputTextareaModule,
    ListboxModule,
    BadgeModule,
    CheckboxModule,
    ButtonModule,
    RippleModule,
    MultiSelectModule,
  ],
})
export class BusinessOrganizationModule {}
