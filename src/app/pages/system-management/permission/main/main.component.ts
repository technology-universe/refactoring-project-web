import { Component, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import {
  GroupPermissionModel, GroupPermissionActionModel,
  PermissionObjectModel, PermissionObjectActionModel, 
  _PermissionModel, PermissionActionModel,
  UserPermissionModel,
  ObjClassModel, ObjClassActionModel, 
  FuncModuleModel
} from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { UsersModel } from '../../shared/models/user.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateGroupPermissionComponent } from '../create-group-permission/create-group-permission.component';
import { CreatePermissionObjComponent } from '../create-permission-obj/create-permission-obj.component';
import { CreateUserPermissionComponent } from '../create-user-permission/create-user-permission.component';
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
  
  ///////////////////Prefix///////////////////
  /////// GP_   ---> Group Permission ////////
  /////// PO_   ---> Permission Object////////
  /////// UP_   ---> User Permission  ////////
  /////// Perm_ ---> Permission for PO////////
  /////// other ---> Global           ////////
  ////////////////////////////////////////////

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";
  //current URL
  currentUrl: string = window.location.pathname;
  //pagination
  GP_page: number = 1;
  PO_page: number = 1;
  UP_page: number = 1;
  pageSize: number = 10;
  //search
  GP_searchKey: string = "";
  PO_searchKey: string = "";
  UP_searchKey: string = "";
  //data
  ////group permission
  groupPermissionId: string;
  GP_showingData: GroupPermissionModel[] = [];
  GP_allData: GroupPermissionModel[] = [];
  GP_actionType: string = "";
  GP_selectedData: GroupPermissionModel;
  @ViewChild(CreateGroupPermissionComponent) GP_actionModal;
  ////permission obj -- obj class
  PO_showingData: ObjClassModel[] = [];
  PO_actionType: string = "";
  @ViewChild(CreatePermissionObjComponent) PO_actionModal;
  ////permission
  Perm_listPermissionByGroup: _PermissionModel[] = [];
  Perm_listActionPermissions: PermissionActionModel[] = [];
  Perm_isShowSaveBtn: boolean = false;
  ////User permission
  UP_showingData: UserPermissionModel[] = [];
  usersData: UsersModel[]; 
  @ViewChild(CreateUserPermissionComponent) UP_actionModal;
  //check users on group select
  UP_selectedUser: string[] = [];
  UP_isCheckAll: boolean = false;
  // func modules
  listFuncModules: FuncModuleModel[] = [];
  selectedFuncModuleCode: string = "";
  selectboxFuncModuleTitle: string = "permission-perm_obj_select-funcmodulecode_all";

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
    this.PO_loadData(this.PO_searchKey, this.selectedFuncModuleCode);
    this.getFuncModuleList();
  }
  //#region Global Func
  changeUrl(){
    this.basicService.replaceUrlAfterSearch(this.currentUrl, this.GP_page, this.sort, this.sortBy, this.GP_searchKey)
  }

  delete(type:string, id: string){
    this.modalType = "delete";
    let data;
    if (type === "group-permission"){
      this.title = "permission-group_perm_delete_title";
      this.subTitle = "permission-group_perm_delete_subtitle";
      data = {
        type: type,
        id: id
      }
    } else if (type === "permission"){
      this.title = "permission-perm_obj_delete_title";
      this.subTitle = "permission-perm_obj_delete_subtitle";
      data = {
        type: type,
        id: id
      }
    } else if (type === "user"){
      this.title = "permission-user_perm_delete_title";
      this.subTitle = "permission-user_perm_delete_subtitle";
      data = {
        type: type,
        id: [id]
      }
    } else if (type === "multi-users"){
      this.title = "permission-user_perm_delete_title";
      this.subTitle = "permission-user_perm_delete_subtitle";
      data = {
        type: type,
        id: this.UP_selectedUser
      }
    }
    this.deleteModal.open(data);
  }

  submitDelete($event){
    this.deleteModal.close();
    if ($event.type === "group-permission"){
      this.GP_delete($event.id);
    } else if ($event.type === "user" || $event.type === "multi-users"){
      this.UP_delete($event.id)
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
    this.GP_selectedData = data;
    this.groupPermissionId = data.id;
    //sync permission object
    this.PO_loadData(this.PO_searchKey, this.selectedFuncModuleCode);
    //sync permission
    this.Perm_isShowSaveBtn = false;
    this.Perm_loadData(this.groupPermissionId);
    //sync user permission
    this.UP_loadData(this.groupPermissionId, this.UP_searchKey)
    this.UP_isCheckAll = false;
    this.UP_selectedUser = [];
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
    } as GroupPermissionActionModel;
    if ($event.action === "create") this.GP_create(data);
    else if ($event.action === "update") this.GP_update($event.form.id, data);
  }

  GP_create(data: GroupPermissionActionModel){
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

  GP_update(id, data: GroupPermissionActionModel){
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
  
  //#region Permission Object -- Object Class
  PO_loadData(searchKey: string, funcModuleCode: string){
    try {
      this.permService.OC_getList(searchKey, funcModuleCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.PO_showingData = result.data as ObjClassModel[];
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
    this.PO_loadData(this.PO_searchKey, this.selectedFuncModuleCode);
  }

  PO_openUpdateModal(id: string){
    this.PO_actionModal.open(id);
  }

  PO_submitAction($event){
    this.PO_actionModal.close();
    let data = $event.form as ObjClassActionModel;
    this.PO_update($event.id, data);
  }

  PO_update(id: string, data: ObjClassActionModel){
    try {
      this.permService.OC_update(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-perm_obj_update_success'));
          this.PO_loadData(this.PO_searchKey, this.selectedFuncModuleCode);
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

  getFuncModuleList(){
    try {
      this.permService.OC_getListFuncModule().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModules = result.data;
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

  onSelectFuncModule(data: any){
    if (data.data) this.selectedFuncModuleCode = data.data.code;
    else this.selectedFuncModuleCode = "";

    this.PO_loadData(this.PO_searchKey, this.selectedFuncModuleCode);
    this.PO_page = 1;
  }
  //#endregion
  
  //#region Permission
  Perm_loadData(id: string){
    try {
      this.permService.Perm_getListByGroupPermission(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.Perm_listPermissionByGroup = result.data as _PermissionModel[];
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

  Perm_checkBox(id: string, action: string){
    let check = false;
    if (!this.groupPermissionId) return false;
    if (this.Perm_listPermissionByGroup.length == 0) return false; 
    else {
      for (let item of this.Perm_listPermissionByGroup){
        if (item.objClass.id == id) {
          switch (action) {
            case "view":
              if (item.allowView == 1) check = true;
              break;
            case "create":
              if (item.allowCreate == 1) check = true;
              break;
            case "update":
              if (item.allowUpdate == 1) check = true;
              break;
            case "delete":
              if (item.allowDelete == 1) check = true;
              break;
            default:
              check = false;
              break;
          }
        }
      }
    }
    return check;
  }

  Perm_disabled(id: string, action: string){
    let disabled = false;
      
    if (!this.groupPermissionId) return true;
   
    for (let item of this.Perm_listPermissionByGroup){
      if (item.objClass.id == id) {
        switch (action) {
          case "view":
            if (item.allowView == 2) disabled = true;
            break;
          case "create":
            if (item.allowCreate == 2) disabled = true;
            break;
          case "update":
            if (item.allowUpdate == 2) disabled = true;
            break;
          case "delete":
            if (item.allowDelete == 2) disabled = true;
            break;
          default:
            disabled = false;
            break;
        }
      } 
    }
    return disabled;
  }

  Perm_onCheck(PO_data: ObjClassModel, checkView: boolean, checkCreate: boolean, checkUpdate: boolean, checkDelete: boolean){
    this.Perm_isShowSaveBtn = true;

    let data = {
      allowCreate: checkCreate ? 1 : 0,
      allowDelete: checkDelete ? 1 : 0,
      ​​​allowUpdate: checkUpdate ? 1 : 0,
      ​​​allowView: checkView ? 1 : 0,
      objClass: PO_data,
      ​​​permissionGroup: this.GP_selectedData
    } as PermissionActionModel;

    this.Perm_listActionPermissions = Basic.replaceOrAddAfterCheckPermission(this.Perm_listActionPermissions, data);
    // this.Perm_submitSaveChanges();
  }

  Perm_checkboxAll(type: string){
    let check;
    let arr = [];
    for (let objClass of this.PO_showingData) {
      for (let perm of this.Perm_listPermissionByGroup){ 
        if (objClass.id == perm.objClass.id) arr.push(perm);
      }
    }
    if (type == "view") {
      check = arr.every(function (e) {
        return e.allowView === 1;
      });
    }
    if (type == "create") {
      check = arr.every(function (e) {
        return e.allowCreate === 1;
      });
     }
     if (type == "update") {
      check = arr.every(function (e) {
        return e.​​​allowUpdate === 1;
      });
     }
     if (type == "delete") {
      check = arr.every(function (e) {
        return e.allowDelete === 1;
      });
     }
    
    return check;
  }

  Perm_onCheckAll(type: string, isCheck: boolean) {
    // this.Perm_isShowSaveBtn = true;
    for (let obj of this.PO_showingData){
      let data = {
        objClass: obj,
        ​​​permissionGroup: this.GP_selectedData
      }
      if (type == "view") data​​['allowView'] = isCheck ? 1 : 0;
      if (type == "create") data​​['allowCreate'] = isCheck ? 1 : 0;
      if (type == "update") data​​['​​​allowUpdate'] = isCheck ? 1 : 0;
      if (type == "delete") data​​['allowDelete'] = isCheck ? 1 : 0;
      this.Perm_listActionPermissions = Basic.replaceOrAddAfterCheckPermission(this.Perm_listActionPermissions, data);
    }
    this.Perm_submitSaveChanges();
  }

  Perm_submitSaveChanges(){
    try {
      this.permService.Perm_getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let Perm_allData = result.data as _PermissionModel[];
          for (let item of this.Perm_listActionPermissions){
            let id = Basic.returnPermissionId(Perm_allData, item);
            if (id) {
              this.Perm_update(id, item);
            } else this.Perm_create(item);
          }
          this.Perm_isShowSaveBtn = false;
          this.Perm_loadData(this.groupPermissionId); // new code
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

  Perm_create(data: PermissionActionModel){
    try {
      this.permService.Perm_create(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-perm_action_success'));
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

  Perm_update(id: string, data: PermissionActionModel){
    try {
      this.permService.Perm_update(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-perm_action_success'));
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

  //#region User Permission
  UP_loadData(GP_id: string, searchKey: string){
    try {
      this.permService.UP_getListByGroupPermission(GP_id, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.UP_showingData = result.data  as UserPermissionModel[];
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

  UP_checkBox(data: UserPermissionModel){
    if (this.UP_isCheckAll) return this.UP_isCheckAll;
    else {
      return Basic.isArrayIncludesObject(this.UP_selectedUser, data.user);
    }
  }

  UP_onCheck(data: UserPermissionModel, $event: boolean){
    if ($event) {
      this.UP_selectedUser = Basic.pushData(this.UP_selectedUser, data.user.id);
    } else {
      this.UP_selectedUser = Basic.removeData(this.UP_selectedUser, data.user.id);
    }

    if (this.UP_selectedUser.length === this.UP_showingData.length) this.UP_isCheckAll = true;
    else this.UP_isCheckAll = false;
  }

  UP_onCheckAll(){
    if (this.UP_isCheckAll) {
      this.UP_selectedUser = []
      for (let user of this.UP_showingData){
        this.UP_selectedUser.push(user.user.id);
      }
    } else {
      this.UP_selectedUser = []
    }
  }

  UP_search($event){
    this.UP_page = 1;
    this.UP_searchKey = $event.search_string;
    this.UP_loadData(this.groupPermissionId, this.UP_searchKey);
  }

  UP_submitAction($event){
    if ($event.groupPermissionId === this.GP_selectedData.id){
      this.UP_actionModal.close();
      for (let user of $event.selectionUsers) {
        let data = {
          ​​​permissionGroup: this.GP_selectedData,
          user: user
        } 
        try {
          this.permService.UP_create(data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              this.toast.success(this.translate.instant('permission-user_perm_create_success'));
              this.UP_loadData(this.groupPermissionId, this.UP_searchKey)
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
    } else {
      this.toast.error(this.translate.instant('permission-user_perm_create_fail'));
    }
  }

  UP_openCreateModal(){
    this.UP_actionModal.open(this.groupPermissionId);
  }

  UP_delete($event){
    for (let userId of $event) {
      try {
        this.permService.UP_deleteUserFromGroupPermission(this.GP_selectedData.id, userId).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant('permission-user_perm_delete_success'));
            this.UP_loadData(this.groupPermissionId, this.UP_searchKey);
            this.UP_selectedUser = [];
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
  }
  //#endregion
}