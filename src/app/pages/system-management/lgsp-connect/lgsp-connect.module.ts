import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LgspConnectRoutingModule } from './lgsp-connect-routing.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { LgspConnectPermissionComponent } from './lgsp-connect-permission/lgsp-connect-permission.component';
import { LgspConnectComponent } from './lgsp-connect.component';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { PermissionModule } from "../permission/permission.module";
import { LgspConnectTokenComponent } from './lgsp-connect-permission/lgsp-connect-token/lgsp-connect-token.component';

@NgModule({
    declarations: [CreateComponent, LgspConnectPermissionComponent, DetailComponent, LgspConnectComponent, LgspConnectTokenComponent],
    imports: [
        CommonModule,
        LgspConnectRoutingModule,
        ReusedModule,
        SharedModule,
        TreeModule,
        TreeTableModule,
        PermissionModule,
    ]
})
export class LgspConnectModule { }
