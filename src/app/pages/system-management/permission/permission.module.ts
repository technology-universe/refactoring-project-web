import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PermissionRoutingModule } from './permission-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateGroupPermissionComponent } from './create-group-permission/create-group-permission.component';
import { CreatePermissionObjComponent } from './create-permission-obj/create-permission-obj.component';
import { CreateUserPermissionComponent } from './create-user-permission/create-user-permission.component';
import { GroupPermissionComponent } from './group-permission/group-permission.component';
import { PermissionComponent } from './permission/permission.component';
import { UserPermissionComponent } from './user-permission/user-permission.component';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { CreateMenuPermissionComponent } from './create-menu-permission/create-menu-permission.component';

@NgModule({
  declarations: [
    MainComponent,
    CreateGroupPermissionComponent,
    CreatePermissionObjComponent,
    CreateUserPermissionComponent,
    GroupPermissionComponent,
    PermissionComponent,
    UserPermissionComponent,
    CreateMenuPermissionComponent,
  ],
  imports: [
    CommonModule,
    PermissionRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule,
  ],
  exports: [
    MainComponent,
    CreateGroupPermissionComponent,
    CreatePermissionObjComponent,
    CreateUserPermissionComponent,
    GroupPermissionComponent,
    PermissionComponent,
    UserPermissionComponent,
  ],
})
export class PermissionModule {}
