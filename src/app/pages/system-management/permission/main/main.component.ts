import { Component, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import { GroupPermissionModel, PermissionModel } from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { UserModel } from '../../shared/models/user.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  groupPermissionData : GroupPermissionModel[];
  permissionData: PermissionModel[];
  usersData: UserModel[];

  groupPermissionId: number;
  selectionGroupPermissionData: GroupPermissionModel;
  //check permissions on group select
  permissionsSelection: number[] = [];
  //check users on group select
  usersSelection: number[] = [];
   //pagination
   page: number = 1;
   pageSize: number = 10;

  constructor(private permService: PermissionService, public userService: UserService, private routerService: Router) { }

  ngOnInit(): void {
    this.loadGroupPermissionData();
    this.loadPermissionData();
    this.loadUserData();
  }

  loadGroupPermissionData(){
    this.groupPermissionData = this.permService.getAllGroupPermission();
  }

  loadPermissionData(){
    this.permissionData = this.permService.getAllPermission();
  }

  loadUserData(){
    this.usersData = this.userService.getUserForPermission();
  }

  changeGroupPermission(data: GroupPermissionModel){
    this.groupPermissionId = data.id;
    this.selectionGroupPermissionData = data;
    this.permissionsSelection = data.group_permission_members;
    this.usersSelection = data.group_permission_usersId;
    console.log(this.selectionGroupPermissionData)
  }

  changePermission(data: PermissionModel){
    console.log(data)
  }

  changeUser(data: UserModel){
    console.log(data)
  }

  checkBoxPermission(permission: PermissionModel){
    if (this.permissionsSelection.length <= 0 ) return false

    let check = false;
      
    for (let permSelId of this.permissionsSelection){
      if (permission.id === permSelId) check = true;
    }
    
    return check;
  }

  checkBoxUser(user: UserModel){
    if (this.usersSelection.length <= 0 ) return false

    let check = false;
      
    for (let userSel of this.usersSelection){
      if (user.id === userSel) check = true;
    }
    
    return check;
  }
}
