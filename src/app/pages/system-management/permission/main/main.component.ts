import { Component, OnInit, ViewChild } from '@angular/core';
import { _PermissionModel, GroupPermissionModel } from '../../shared/models/permission.model';

import { PermissionComponent } from '../permission/permission.component';
import { UserPermissionComponent } from '../user-permission/user-permission.component';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  //group permission
  groupPermissionId: string;
  selectedGroupPermission: GroupPermissionModel;

  //child component
  @ViewChild(PermissionComponent) ObjClassPermComp;
  @ViewChild(UserPermissionComponent) UserPermComp;

  constructor() { }

  ngOnInit(): void {
  }

  onSelectGroupPermission(groupPerm: GroupPermissionModel){    
    this.selectedGroupPermission = groupPerm;
    this.groupPermissionId = this.selectedGroupPermission.id;
    this.ObjClassPermComp.onSelectedGroupPermission(groupPerm);
    this.UserPermComp.onSelectedGroupPermission(groupPerm);
  }

  onDeleteGroupPermission(){
    this.selectedGroupPermission = null;
    this.groupPermissionId = "";
    this.ObjClassPermComp.onDeleteGroupPermission();
    this.UserPermComp.onDeleteGroupPermission();
  }
}