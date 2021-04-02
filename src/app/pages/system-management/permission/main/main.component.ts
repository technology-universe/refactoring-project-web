import { Component, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import { GroupPermissionModel, PermissionModel } from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { UserModel } from '../../shared/models/user.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  groupPermissionData : GroupPermissionModel[];
  allPermissionData: PermissionModel[];
  usersData: UserModel[]; 
  // còn vướng chỗ hiển thị user theo từng group permission 
  // ==> đợi có api sẽ giải quyết 
  // ==> chọn nhóm quyền sau đó lấy danh sách chức năng của nhóm và lấy danh sách user của nhóm để đồng bộ hiển thị 
  groupPermissionId: number;
  selectionGroupPermissionData: GroupPermissionModel;

  //check permissions on group select
  selectedPermissions: number[] = [];

  //check users on group select
  selectedUser: number[] = [];
  isCheckAll: boolean = false;

  //pagination
  pageGroupPermission: number = 1;
  pagePermission: number = 1;
  pageUser: number = 1;
  pageSize: number = 10;


  constructor(private permService: PermissionService, public userService: UserService, private routerService: Router) { }

  ngOnInit(): void {
    this.loadGroupPermissionData();
    this.loadAllPermissionData();
    // this.loadUserData();
  }

  // load data
  loadGroupPermissionData(){
    this.groupPermissionData = this.permService.getAllGroupPermission();
  }

  loadAllPermissionData(){
    this.allPermissionData = this.permService.getAllPermission();
  }

  // loadPermissionData(){
  //   this.permissionData = this.permService.getAllPermission();
  // }

  // loadUserData(){
  //   this.usersData = this.userService.getUserForPermission();
  // }

  // //generate checkbox
  // checkBoxPermission(permission: PermissionModel){
  //   if (this.selectedPermissions.length <= 0 ) return false

  //   let check = false;
      
  //   for (let permSelId of this.selectedPermissions){
  //     if (permission.id === permSelId) check = true;
  //   }
    
  //   return check;
  // }

  // checkBoxUser(user: UserModel){
  //   if (this.selectedUser.some(data => data === user.id)) {
  //     return true;
  //   } else {
  //     return false;
  //   }
  // }

  // on change data
  changeGroupPermission(data: GroupPermissionModel){
    this.groupPermissionId = data.id;
    this.selectionGroupPermissionData = data;
    //this.selectedPermissions = data.group_permission_members;
    console.log(this.selectionGroupPermissionData)
  }

  onCheckPermission(data: PermissionModel){
    console.log(data)
  }

  // onCheckUser(data: UserModel, $event: boolean){
  //   if ($event) {
  //     this.selectedUser = Basic.pushData(this.selectedUser, data.id);
  //     if (this.selectedUser.length === this.usersData.length) this.isCheckAll = true;
  //   } else {
  //     this.selectedUser = Basic.removeData(this.selectedUser, data.id);
  //     this.isCheckAll = false;
  //   }
  //   console.log(this.selectedUser)
  // }

  // onCheckAllUser(){
  //   if (this.isCheckAll) {
  //     this.selectedUser = []
  //     for (let user of this.usersData){
  //       this.selectedUser.push(user.id)
  //     }
  //   } else {
  //     this.selectedUser = []
  //   }
  //   console.log(this.selectedUser)
  // }

  // search
  searchPermission($event){
    console.log($event)
  }

  searchPermissionGroup($event){
    console.log($event)
  }

  searchUser($event){
    console.log($event)
  }

  // create
  createPermission(){

  }

  createPermissionGroup(){

  }

  createUser(){

  }

  deleteSelectedUser(){

  }
}
