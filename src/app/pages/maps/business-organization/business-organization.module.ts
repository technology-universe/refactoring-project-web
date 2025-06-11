import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ListboxModule } from 'primeng/listbox';
import { BadgeModule } from 'primeng/badge';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { MultiSelectModule } from 'primeng/multiselect';
import { UpdateComponent } from './update/update.component';
import { DividerModule } from 'primeng/divider';
import { InplaceModule } from 'primeng/inplace';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { SidebarModule } from 'primeng/sidebar';
import { TooltipModule } from 'primeng/tooltip';
import { PickListModule } from 'primeng/picklist';
import { TableModule } from 'primeng/table';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { BusinessOrganizationComponent } from './business-organization.component';
import { BusinessOrganizationRoutingModule } from './business-organization-routing.module';
import { EnterpriseMapComponent } from './map/map.component';
import { CreateBaseEntComponent } from './create-base-ent/create-base-ent.component';

@NgModule({
  declarations: [
    BusinessOrganizationComponent,
    DetailComponent,
    CreateComponent,
    UpdateComponent,
    EnterpriseMapComponent,
    CreateBaseEntComponent,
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
    DividerModule,
    InplaceModule,
    ScrollPanelModule,
    SidebarModule,
    TooltipModule,
    PickListModule,
    TableModule,
    ConfirmPopupModule,
  ],
})
export class BusinessOrganizationModule {}
