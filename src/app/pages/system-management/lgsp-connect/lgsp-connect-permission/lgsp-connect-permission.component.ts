import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import {
  GroupPermissionModel,
  _PermissionModel,
  PermissionActionModel,
  ObjClassModel,
  ObjClassActionModel,
  FuncModuleModel,
  MenuActionModel,
} from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { CreatePermissionObjComponent } from '../../permission/create-permission-obj/create-permission-obj.component'
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { TreeNode } from 'primeng/api';
import { MainService } from '@app/core/services/main/main.service';
import { element } from 'protractor';
import { TreeTable } from 'primeng/treetable';
import { CreateMenuPermissionComponent } from '../../permission/create-menu-permission/create-menu-permission.component'
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { combineLatest } from 'rxjs';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LGSPsModel } from '../../shared/models/lgsp.model';
@Component({
  selector: 'app-lgsp-connect-permission',
  templateUrl: './lgsp-connect-permission.component.html',
  styleUrls: ['./lgsp-connect-permission.component.scss']
})
export class LgspConnectPermissionComponent implements OnInit {

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };


  title: string;
  subTitle: string;
  modalType: string;

  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  page: number = 1;
  pageSize: number = 10;
  totalMenu: number = 0;

  //search
  searchKey: string = '';

  // Lgsp
  LgspId:string;
  lgspSelected: LGSPsModel;
  
  // token
  userId:string

  ////permission obj class
  showingData: ObjClassModel[] = [];  
  @ViewChild(CreatePermissionObjComponent) actionModal;


  ////permission
  Perm_listPermissionByGroup: _PermissionModel[] = [];
  Perm_allPermission: _PermissionModel[] = [];

  // func modules
  listFuncModules: FuncModuleModel[] = [];
  categoryFuncModules: string[] = ['FMCCA', 'FMITCA'];
  allFuncModules: string[] = [];
  selectedFuncModuleCode: string = '';
  selectboxFuncModuleTitle: string =
    'permission-perm_obj_select-funcmodulecode_all';

  constructor(
    public authService: AuthService,
    private permService: PermissionService,
    public userService: UserService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public translate: TranslateService,
    public basicService: BasicService,
    private mainService: MainService
  ) {}

  ngOnInit(): void {
    this.loadFuncModuleList();
    this.loadAllPermission();
  }

  back(){
    this.basicService.backToPreviousPage('system-management/lgsp');
  }
  //#region Object Class & Func Module
  loadObjClass(searchKey: string, funcModuleCode: string) {
    this.permService.OC_getList(searchKey, funcModuleCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data as ObjClassModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  loadFuncModuleList() {
    this.permService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModules = result.data;
          this.allFuncModules = [];
          for (let fm of this.listFuncModules) {
            if (fm.code == 'FMITDL')
              this.listFuncModules = Basic.removeObj(this.listFuncModules, fm);
            else this.allFuncModules.push(fm.code);
          }
          this.selectedFuncModuleCode = this.allFuncModules.join(',');
          this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  onSelectFuncModule(data: any) {
    if (data.data) this.selectedFuncModuleCode = data.data.code;
    else this.selectedFuncModuleCode = '';

    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
    this.page = 1;
  }

  searchObjClass($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
  }

  submitActionObjClass($event) {
    this.actionModal.close();
    let data = $event.form as ObjClassActionModel;
    this.updateObjClass($event.id, data);
  }


  updateObjClass(id: string, data: ObjClassActionModel) {
    this.permService.OC_update(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm_obj_update_success')
          );
          this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  //#endregion

  //#region Permission
  loadAllPermission() {
    this.permService.Perm_getList().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.Perm_allPermission = result.data as _PermissionModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  loadPermissionByLgsp(lgspId: string) {
    this.permService.Perm_getListByGroupPermission(lgspId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.Perm_listPermissionByGroup = result.data as _PermissionModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  Perm_checkBox(objClass: ObjClassModel, id: string, action: string) {
    let check = false;
    if (
      this.categoryFuncModules.includes(objClass.funcModuleCode) &&
      action == 'view'
    )
      return true;
    if (this.Perm_listPermissionByGroup.length == 0) return false;
    else {
      for (let item of this.Perm_listPermissionByGroup) {
        if (item.objClass.id == id) {
          switch (action) {
            case 'view':
              if (item.allowView == 1) check = true;
              break;
            case 'create':
              if (item.allowCreate == 1) check = true;
              break;
            case 'update':
              if (item.allowUpdate == 1) check = true;
              break;
            case 'delete':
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

  Perm_disabled(objClass: ObjClassModel, id: string, action: string) {
    let disabled = false;

    if (
      this.categoryFuncModules.includes(objClass.funcModuleCode) &&
      action == 'view'
    )
      return true;

    for (let item of this.Perm_listPermissionByGroup) {
      if (item.objClass.id == id) {
        switch (action) {
          case 'view':
            if (item.allowView == 2) disabled = true;
            break;
          case 'create':
            if (item.allowCreate == 2) disabled = true;
            break;
          case 'update':
            if (item.allowUpdate == 2) disabled = true;
            break;
          case 'delete':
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

  Perm_onCheck(
    objClass: ObjClassModel,
    checkView: boolean,
    checkCreate: boolean,
    checkUpdate: boolean,
    checkDelete: boolean
  ) {
    let data = {
      allowCreate: checkCreate ? 1 : 0,
      allowDelete: checkDelete ? 1 : 0,
      allowUpdate: checkUpdate ? 1 : 0,
      allowView: checkView ? 1 : 0,
      objClass: objClass,

    } as PermissionActionModel;

    this.Perm_submitSaveChanges(data);
  }

  Perm_checkboxAll(action: string) {
    let check = false;
    if (this.LgspId) {
      let arr = [];
      for (let objClass of this.showingData) {
        for (let perm of this.Perm_listPermissionByGroup) {
          if (objClass.id == perm.objClass.id) arr.push(perm);
        }
      }
      if (arr.length > 0 && arr.length >= this.showingData.length) {
        if (action == 'view') {
          check = true;
          arr.map((perm: _PermissionModel) => {
            if (perm.allowView == 0) check = false;
          });
        }
        if (action == 'update') {
          check = true;
          arr.map((perm: _PermissionModel) => {
            if (perm.allowUpdate == 0) check = false;
          });
        }
        if (action == 'create') {
          check = true;
          arr.map((perm: _PermissionModel) => {
            if (perm.allowCreate == 0) check = false;
          });
        }
        if (action == 'delete') {
          check = true;
          arr.map((perm: _PermissionModel) => {
            if (perm.allowDelete == 0) check = false;
          });
        }
      } else check = false;
    }
    return check;
  }

  Perm_onCheckAll(action: string, isCheck: boolean) {
    // for (let obj of this.showingData) {
    //   let data = {
    //     objClass: obj,
    //     permissionLgsp: this.lgspSelected,
    //   } as PermissionActionModel;
    //   if (action == 'view') data.allowView = isCheck ? 1 : 0;
    //   if (action == 'create') data.allowCreate = isCheck ? 1 : 0;
    //   if (action == 'update') data.allowUpdate = isCheck ? 1 : 0;
    //   if (action == 'delete') data.allowDelete = isCheck ? 1 : 0;
    //   this.Perm_submitSaveChanges(data);
    // }
  }

  Perm_submitSaveChanges(data: PermissionActionModel) {
    this.Perm_update(data);
  }

  Perm_create(data: PermissionActionModel) {
    this.permService.Perm_create(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm_action_success')
          );
          this.loadPermissionByLgsp(this.LgspId);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  Perm_update(data: PermissionActionModel) {
    this.permService.Perm_update(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm_action_success')
          );
          this.loadPermissionByLgsp(this.LgspId);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  //#endregion


  openUpdateObjClassModal(id: string) {
    this.actionModal.open(id);
  }


  //#endregion
}

