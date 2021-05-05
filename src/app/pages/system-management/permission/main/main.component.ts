import { Component, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import { GroupPermissionModel, PermissionModel, _GroupPermissionModel } from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { UserModel } from '../../shared/models/user.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  groupPermissionData : GroupPermissionModel[];
  allPermissionData: PermissionModel[];
  showingPermissionData: PermissionModel[];
  selectionPermissionDataByGroup: PermissionModel[];
  usersData: UserModel[]; 
  // còn vướng chỗ hiển thị user theo từng group permission 
  // ==> đợi có api sẽ giải quyết 
  // ==> chọn nhóm quyền sau đó lấy danh sách chức năng của nhóm và lấy danh sách user của nhóm để đồng bộ hiển thị 
  groupPermissionId: string;

  //check permissions on group select
  selectedPermissions: number[] = [];

  //check users on group select
  selectedUser: number[] = [];
  isCheckAll: boolean = false;

  isShowGroupBtn: boolean = false;
  ////////////////////////////////////
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //pagination
  pageGroupPermission: number = 1;
  pagePermission: number = 1;
  pageUser: number = 1;
  pageSize: number = 10;
  //search
  searchKeyGroupPermission: string = "";
  searchKeyPermission: string = "";
  searchKeyUser: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";
  //current URL
  currentUrl: string = window.location.pathname;
  //data
  ////group permission
  showingGroupPermission: _GroupPermissionModel[] = [];
  allGroupPermission: _GroupPermissionModel[] = [];


  constructor(private permService: PermissionService, public userService: UserService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.pageGroupPermission = data.page ? parseInt(data.page) : 1;
        this.searchKeyGroupPermission = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadAllPermissionData();
    // this.loadUserData();
    this.loadGroupPermissionData(this.pageGroupPermission, this.sort, this.sortBy, this.searchKeyGroupPermission);
    this.getListPermission("");
  }

  //----------------------------------------------API--------------------------------------------------//
  loadGroupPermissionData(page: number, sort: string, sortBy:string, searchKey: string){
    try {
      this.permService.getListPagingGroupPermission(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.changeUrl();
          this.getListGroupPermission(searchKey);
          if (result.data.content) this.showingGroupPermission = result.data.content as _GroupPermissionModel[];
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getListGroupPermission(searchKey: string){
    try {
      this.permService.getListGroupPermission(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allGroupPermission = result.data as _GroupPermissionModel[];
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onSelectGroupPermission(data: _GroupPermissionModel){
    this.groupPermissionId = data.id;
    
    // this.selectionPermissionDataByGroup = this.permService.getPermissionByGroup(this.groupPermissionId);
    // //set default value for permission data to show
    // this.showingPermissionData = this.permService.getAllPermission();
    
    // this.showingPermissionData = Basic.replaceArrayWithArrayById(this.showingPermissionData, this.selectionPermissionDataByGroup);
  }

  searchGroupPermission($event){
    this.pageGroupPermission = 1;
    this.searchKeyGroupPermission = $event.search_string;
    this.loadGroupPermissionData(this.pageGroupPermission, this.sort, this.sortBy, this.searchKeyGroupPermission);
  }

  changePageGroupPermission($event){
    this.pageGroupPermission = $event as number;
    this.loadGroupPermissionData(this.pageGroupPermission, this.sort, this.sortBy, this.searchKeyGroupPermission);
  }
  
  changeUrl(){
    this.basicService.replaceUrlAfterSearch(this.currentUrl, this.pageGroupPermission, this.sort, this.sortBy, this.searchKeyGroupPermission)
  }

  delete(type:string, id: string){
    this.modalType = "delete";
    if (type === "group-permission"){
      this.title = "permission-group_perm_delete_title";
      this.subTitle = "permission-group_perm_delete_subtitle";
    } else if (type === "permission"){
      this.title = "permission-perm_delete_title";
      this.subTitle = "permission-perm_delete_subtitle";
    }
    let data = {
      type: type,
      id: id
    }
    this.deleteModal.open(data);
  }

  submitDelete($event){
    if ($event.type === "group-permission"){
      this.deleteModal.close();
      console.log("xóa group-permission")
    } else if ($event.type === "permission") {
      this.deleteModal.close();
      console.log("xóa permission")
    }
  }
  //#region permission
  getListPermission(searchKey: string){
    try {
      this.permService.getListPermission(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result)
          //this.allGroupPermission = result.data as _GroupPermissionModel[];
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion
  //------------------------------------------END API--------------------------------------------------//

  loadAllPermissionData(){
    this.allPermissionData = this.permService.getAllPermission();
    this.showingPermissionData = this.permService.getAllPermission();
  }

  // loadPermissionData(){
  //   this.permissionData = this.permService.getAllPermission();
  // }

  // loadUserData(){
  //   this.usersData = this.userService.getUserForPermission();
  // }

  // generate checkbox
  checkBoxPermission(value: number){
    let check = false;
      
    if (value === 1) check = true;
    
    return check;
  }

  disabledPermission(value: number){
    let disabled = false;
      
    if (value === 2) disabled = true;
    
    return disabled;
  }

  // checkBoxUser(user: UserModel){
  //   if (this.selectedUser.some(data => data === user.id)) {
  //     return true;
  //   } else {
  //     return false;
  //   }
  // }

  onCheckPermission(data: PermissionModel, type:string, check: boolean){
    // show group button
    this.isShowGroupBtn = true;
    //check and replace data
    let number = check ? 1 : 0;
    data.permission_action[type] = number;
    this.selectionPermissionDataByGroup = Basic.replaceOrAddObjectToArrayById(this.selectionPermissionDataByGroup, data);
    console.log(this.selectionPermissionDataByGroup)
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

  //group button action
  saveAllChanges(){

  }

  discardAllChanges(){
    this.loadGroupPermissionData(this.pageGroupPermission, this.sort, this.sortBy, this.searchKeyGroupPermission);
    this.loadAllPermissionData();
    this.groupPermissionId = null;
    this.isShowGroupBtn = false;
  }
}
