import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { EnterpriseComponent } from './enterprise.component';
import { DetailComponent } from './detail/detail.component';
import { EnterpriseRoutingModule } from './enterprise-routing.module';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
    declarations: [EnterpriseComponent, DetailComponent, CreateComponent],
    imports: [
        CommonModule,
        EnterpriseRoutingModule,
        SharedModule,
        ReusedModule,
        AutoFormModule
    ]
})
export class EnterpriseModule { }
