import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateGroupPermissionComponent } from './create-group-permission/create-group-permission.component';
import { CreatePermissionObjComponent } from './create-permission-obj/create-permission-obj.component';
import { GroupPermissionComponent } from './group-permission/group-permission.component';
import { PermissionComponent } from './permission/permission.component';
import { UserPermissionComponent } from './user-permission/user-permission.component';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { CheckboxModule } from 'primeng/checkbox';
import { CreateMenuPermissionComponent } from './create-menu-permission/create-menu-permission.component';
import { DetailUserComponent } from './user-permission/detail-user/detail-user.component';
import { FuncModulePermissionComponent } from './func-module-permission/func-module-permission.component';
import { MenuPermissionComponent } from './menu-permission/menu-permission.component';
import { PermissionV2RoutingModule } from './permission-v2-routing.module';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';

@NgModule({
  declarations: [
    MainComponent,
    FuncModulePermissionComponent,
    MenuPermissionComponent,
    CreateGroupPermissionComponent,
    CreatePermissionObjComponent,
    GroupPermissionComponent,
    PermissionComponent,
    UserPermissionComponent,
    CreateMenuPermissionComponent,
    DetailUserComponent,
  ],
  imports: [
    CommonModule,
    PermissionV2RoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule,
    CheckboxModule,
    DropdownModule,
    InputTextModule,
  ],
  exports: [
    MainComponent,
    CreateGroupPermissionComponent,
    CreatePermissionObjComponent,
    GroupPermissionComponent,
    PermissionComponent,
    UserPermissionComponent,
  ],
})
export class PermissionV2Module {}
