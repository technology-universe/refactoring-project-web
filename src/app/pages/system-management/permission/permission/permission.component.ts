import { Component, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import {
  GroupPermissionModel, _PermissionModel, PermissionActionModel,
  ObjClassModel, ObjClassActionModel, FuncModuleModel
} from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { CreatePermissionObjComponent } from '../create-permission-obj/create-permission-obj.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'obj-class-permission',
  templateUrl: './permission.component.html',
  styleUrls: ['./permission.component.scss']
})
export class PermissionComponent implements OnInit {
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";
  page: number = 1;
  pageSize: number = 10;

  //search
  searchKey: string = "";

  ////group permission
  groupPermissionId: string;
  selectedGroupPermission: GroupPermissionModel;

  ////permission obj class
  showingData: ObjClassModel[] = [];
  @ViewChild(CreatePermissionObjComponent) actionModal;
  
  ////permission
  Perm_listPermissionByGroup: _PermissionModel[] = [];
  Perm_allPermission: _PermissionModel[] = []

  // func modules
  listFuncModules: FuncModuleModel[] = [];
  selectedFuncModuleCode: string = "";
  selectboxFuncModuleTitle: string = "permission-perm_obj_select-funcmodulecode_all";

  constructor(public authService: AuthService, private permService: PermissionService, public userService: UserService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { }

  ngOnInit(): void {
    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
    this.loadFuncModuleList();
    this.loadAllPermission();
  }

  onSelectedGroupPermission(groupPermission: GroupPermissionModel){
    this.selectedGroupPermission = groupPermission;
    this.groupPermissionId = this.selectedGroupPermission.id;
    //sync obj class
    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
    //sync permission
    this.loadPermissionByGroup(this.groupPermissionId);
  }

  onDeleteGroupPermission(){
    this.selectedGroupPermission = null;
    this.groupPermissionId = "";
  }

  //#region Object Class & Func Module
  loadObjClass(searchKey: string, funcModuleCode: string){
    try {
      this.permService.OC_getList(searchKey, funcModuleCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data as ObjClassModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  loadFuncModuleList(){
    try {
      this.permService.OC_getListFuncModule().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModules = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onSelectFuncModule(data: any){
    if (data.data) this.selectedFuncModuleCode = data.data.code;
    else this.selectedFuncModuleCode = "";

    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
    this.page = 1;
  }

  searchObjClass($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
  }

  openUpdateObjClassModal(id: string){
    this.actionModal.open(id);
  }

  submitActionObjClass($event){
    this.actionModal.close();
    let data = $event.form as ObjClassActionModel;
    this.updateObjClass($event.id, data);
  }

  updateObjClass(id: string, data: ObjClassActionModel){
    try {
      this.permService.OC_update(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-perm_obj_update_success'));
          this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion
  
  //#region Permission
  loadAllPermission(){
    try {
      this.permService.Perm_getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.Perm_allPermission = result.data as _PermissionModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  loadPermissionByGroup(groupId: string){
    try {
      this.permService.Perm_getListByGroupPermission(groupId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.Perm_listPermissionByGroup = result.data as _PermissionModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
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

  Perm_onCheck(objClass: ObjClassModel, checkView: boolean, checkCreate: boolean, checkUpdate: boolean, checkDelete: boolean){
    let data = {
      allowCreate: checkCreate ? 1 : 0,
      allowDelete: checkDelete ? 1 : 0,
      ​​​allowUpdate: checkUpdate ? 1 : 0,
      ​​​allowView: checkView ? 1 : 0,
      objClass: objClass,
      ​​​permissionGroup: this.selectedGroupPermission
    } as PermissionActionModel;

    this.Perm_submitSaveChanges(data);
  }

  Perm_checkboxAll(type: string){
    let check;
    if (this.groupPermissionId) {
      let arr = [];
      if (this.Perm_listPermissionByGroup.length < this.showingData.length) return false;
      else {
        for (let objClass of this.showingData) {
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
      }
    } else {
      check = false;
    }
    return check;
  }

  Perm_onCheckAll(type: string, isCheck: boolean) {
    for (let obj of this.showingData){
      let data = {
        objClass: obj,
        ​​​permissionGroup: this.selectedGroupPermission
      } as PermissionActionModel;
      if (type == "view") data​​.allowView = isCheck ? 1 : 0;
      if (type == "create") data​​.allowCreate = isCheck ? 1 : 0;
      if (type == "update") data​​.​​​allowUpdate = isCheck ? 1 : 0;
      if (type == "delete") data​​.allowDelete = isCheck ? 1 : 0;
      this.Perm_submitSaveChanges(data);
    }
  }

  Perm_submitSaveChanges(data: PermissionActionModel){
    this.Perm_update(data);
  }

  Perm_create(data: PermissionActionModel){
    try {
      this.permService.Perm_create(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-perm_action_success'));
          this.loadPermissionByGroup(this.groupPermissionId);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  Perm_update(data: PermissionActionModel){
    try {
      this.permService.Perm_update(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-perm_action_success'));
          this.loadPermissionByGroup(this.groupPermissionId);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion
}
