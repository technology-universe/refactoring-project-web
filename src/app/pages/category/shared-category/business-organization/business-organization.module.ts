import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { BusinessOrganizationComponent } from './business-organization.component';
import { BusinessOrganizationRoutingModule } from './business-organization-routing.module';

@NgModule({
    declarations: [BusinessOrganizationComponent, DetailComponent, CreateComponent],
    imports: [
        CommonModule,
        BusinessOrganizationRoutingModule,
        SharedModule,
        ReusedModule,
        AutoFormModule
    ]
})
export class BusinessOrganizationModule { }
