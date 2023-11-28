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
import { LgspConnectTokenComponent } from './lgsp-connect-permission/lgsp-connect-token/lgsp-connect-token.component';
import { CreateModalComponent } from './lgsp-connect-permission/lgsp-connect-token/create-modal/create-modal.component';
import { DetailModalComponent } from './lgsp-connect-permission/lgsp-connect-token/detail-modal/detail-modal.component';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { NgbModule }
from '@ng-bootstrap/ng-bootstrap';
import { PermissionModule } from '@app/pages/system-management/permission/permission.module';
@NgModule({
    declarations: [CreateComponent, LgspConnectPermissionComponent, DetailComponent, LgspConnectComponent, LgspConnectTokenComponent, CreateModalComponent, DetailModalComponent],
    imports: [
        CommonModule,
        LgspConnectRoutingModule,
        ReusedModule,
        SharedModule,
        TreeModule,
        TreeTableModule,
        PermissionModule,
        NgbCollapseModule,
        NgbModule
    ]
})
export class LgspConnectModule { }
