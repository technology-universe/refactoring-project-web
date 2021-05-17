import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PermissionRoutingModule } from './permission-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateGroupPermissionComponent } from './create-group-permission/create-group-permission.component';
import { CreatePermissionObjComponent } from './create-permission-obj/create-permission-obj.component';
import { CreateUserPermissionComponent } from './create-user-permission/create-user-permission.component';


@NgModule({
  declarations: [MainComponent, CreateGroupPermissionComponent, CreatePermissionObjComponent, CreateUserPermissionComponent],
  imports: [
    CommonModule,
    PermissionRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class PermissionModule { }
