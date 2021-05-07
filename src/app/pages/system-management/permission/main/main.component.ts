import { Component, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import { PermissionModel,
  GroupPermissionModel, ActionGroupPermissionModel,
  PermissionObjectModel, ActionPermissionObjectModel 
} from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { UserModel } from '../../shared/models/user.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateGroupPermissionComponent } from '../create-group-permission/create-group-permission.component';
import { CreatePermissionObjComponent } from '../create-permission-obj/create-permission-obj.component';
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
  selectionPermissionDataByGroup: PermissionModel[];
  usersData: UserModel[]; 
  groupPermissionId: string;

  //check permissions on group select
  selectedPermissions: number[] = [];

  //check users on group select
  selectedUser: number[] = [];
  isCheckAll: boolean = false;

  isShowGroupBtn: boolean = false;
  ///////////////////Prefix///////////////////
  /////// GP_   ---> Group Permission ////////
  /////// PO_   ---> Permission Object////////
  /////// U_    ---> User             ////////
  /////// other ---> Global           ////////
  ////////////////////////////////////////////

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //pagination
  GP_page: number = 1;
  PO_page: number = 1;
  U_page: number = 1;
  pageSize: number = 10;
  //search
  GP_searchKey: string = "";
  PO_searchKey: string = "";
  U_searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";
  //current URL
  currentUrl: string = window.location.pathname;
  //data
  ////group permission
  GP_showingData: GroupPermissionModel[] = [];
  GP_allData: GroupPermissionModel[] = [];
  GP_actionType: string = "";
  @ViewChild(CreateGroupPermissionComponent) GP_actionModal;
  ////permission obj
  PO_showingData: PermissionObjectModel[] = [];
  PO_actionType: string = "";
  @ViewChild(CreatePermissionObjComponent) PO_actionModal;

  constructor(private permService: PermissionService, public userService: UserService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.GP_page = data.page ? parseInt(data.page) : 1;
        this.GP_searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.GP_loadData(this.GP_page, this.sort, this.sortBy, this.GP_searchKey);
    this.PO_loadData(this.PO_searchKey);
  }
  //#region Global Func
  changeUrl(){
    this.basicService.replaceUrlAfterSearch(this.currentUrl, this.GP_page, this.sort, this.sortBy, this.GP_searchKey)
  }

  delete(type:string, id: string){
    this.modalType = "delete";
    if (type === "group-permission"){
      this.title = "permission-group_perm_delete_title";
      this.subTitle = "permission-group_perm_delete_subtitle";
    } else if (type === "permission"){
      this.title = "permission-perm_obj_delete_title";
      this.subTitle = "permission-perm_obj_delete_subtitle";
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
      this.GP_delete($event.id);
    } else if ($event.type === "permission") {
      this.deleteModal.close();
      this.PO_delete($event.id);
    }
  }
  //#endregion

  //#region Group Permission
  GP_loadData(page: number, sort: string, sortBy:string, searchKey: string){
    try {
      this.permService.GP_getListPaging(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.changeUrl();
          this.GP_getList(searchKey);
          if (result.data.content) this.GP_showingData = result.data.content as GroupPermissionModel[];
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

  GP_getList(searchKey: string){
    try {
      this.permService.GP_getList(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.GP_allData = result.data as GroupPermissionModel[];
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

  GP_onSelect(data: GroupPermissionModel){
    this.groupPermissionId = data.id;
    
    // this.selectionPermissionDataByGroup = this.permService.getPermissionByGroup(this.groupPermissionId);
    // //set default value for permission data to show
    // this.showingPermissionData = this.permService.getAllPermission();
    
    // this.showingPermissionData = Basic.replaceArrayWithArrayById(this.showingPermissionData, this.selectionPermissionDataByGroup);
  }

  GP_search($event){
    this.GP_page = 1;
    this.GP_searchKey = $event.search_string;
    this.GP_loadData(this.GP_page, this.sort, this.sortBy, this.GP_searchKey);
  }

  GP_changePage($event){
    this.GP_page = $event as number;
    this.GP_loadData(this.GP_page, this.sort, this.sortBy, this.GP_searchKey);
  }

  GP_openCreateModal(){
    this.GP_actionType = "create";
    let data = {
      action: this.GP_actionType,
      id: ""
    }
    this.GP_actionModal.open(data);
  }

  GP_openUpdateModal(id: string){
    this.GP_actionType = "update";
    let data = {
      action: this.GP_actionType,
      id: id
    }
    this.GP_actionModal.open(data);
  }

  GP_submitAction($event){
    this.GP_actionModal.close();
    let data = {
      code: $event.form.code,
      name: $event.form.name
    } as ActionGroupPermissionModel;
    if ($event.action === "create") this.GP_create(data);
    else if ($event.action === "update") this.GP_update($event.form.id, data);
  }

  GP_create(data: ActionGroupPermissionModel){
    try {
      this.permService.GP_create(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-group_perm_create_success'));
          this.GP_loadData(this.GP_page, this.sort, this.sortBy, this.GP_searchKey);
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

  GP_update(id, data: ActionGroupPermissionModel){
    try {
      this.permService.GP_update(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-group_perm_update_success'));
          this.GP_loadData(this.GP_page, this.sort, this.sortBy, this.GP_searchKey);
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

  GP_delete(id){
    try {
      this.permService.GP_delete(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-group_perm_delete_success'));
          this.GP_loadData(this.GP_page, this.sort, this.sortBy, this.GP_searchKey);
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

  GP_changeStatus(id, status: boolean){
    try {
      this.permService.GP_changeStatus(id, status).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (status) this.toast.success(this.translate.instant('permission-group_perm_unlock_success'));
          else this.toast.success(this.translate.instant('permission-group_perm_lock_success'));
        
          this.GP_loadData(this.GP_page, this.sort, this.sortBy, this.GP_searchKey);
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
  
  //#region Permission Object
  PO_loadData(searchKey: string){
    try {
      this.permService.PO_getList(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.PO_showingData = result.data as PermissionObjectModel[];
          console.log(this.PO_showingData)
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

  PO_search($event){
    this.PO_page = 1;
    this.PO_searchKey = $event.search_string;
    this.PO_loadData(this.PO_searchKey);
  }

  PO_openCreateModal(){
    this.PO_actionType = "create";
    let data = {
      action: this.PO_actionType,
      id: ""
    }
    this.PO_actionModal.open(data);
  }

  PO_openUpdateModal(id: string){
    this.PO_actionType = "update";
    let data = {
      action: this.PO_actionType,
      id: id
    }
    this.PO_actionModal.open(data);
  }

  PO_submitAction($event){
    this.PO_actionModal.close();
    let data = {
      type: $event.form.type,
      name: $event.form.name
    } as ActionPermissionObjectModel;
    if ($event.action === "create") this.PO_create(data);
    else if ($event.action === "update") this.PO_update($event.form.id, data);
  }

  PO_create(data: ActionPermissionObjectModel){
    try {
      this.permService.PO_create(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-perm_obj_create_success'));
          this.PO_loadData(this.PO_searchKey);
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

  PO_update(id: string, data: ActionPermissionObjectModel){
    try {
      this.permService.PO_update(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result)
          this.toast.success(this.translate.instant('permission-perm_obj_update_success'));
          this.PO_loadData(this.PO_searchKey);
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

  PO_delete(id: string){
    try {
      this.permService.PO_delete(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-perm_obj_delete_success'));
          this.PO_loadData(this.PO_searchKey);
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
  
  //--------------------------------------------------------------------------------------------------------//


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

  searchUser($event){
    console.log($event)
  }

  createUser(){

  }

  deleteSelectedUser(){

  }

  //group button action
  saveAllChanges(){

  }

  discardAllChanges(){
    this.GP_loadData(this.GP_page, this.sort, this.sortBy, this.GP_searchKey);
    this.PO_loadData(this.PO_searchKey);
    this.groupPermissionId = null;
    this.isShowGroupBtn = false;
  }
}
