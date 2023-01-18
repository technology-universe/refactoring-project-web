import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import {
  PermissionActionModel,
  ObjClassActionModel,
  FuncModuleModel,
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
import { LgspPermissionModel, LgspPermissionUpdateCreate, LGSPsModel,  ObjClassModel, } from '../../shared/models/lgsp.model';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { LgspService } from '../../shared/services/lgsp.service';
import { ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';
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
  lgspId:string;
  lgspSelected: LGSPsModel;
  province: ProvinceModel;

  ////permission obj class
  showingData: ObjClassModel[] = [];  
  @ViewChild(CreatePermissionObjComponent) actionModal;


  ////permission
  listPermissionByLgspId: LgspPermissionModel[] = [];
  selectedPermissionId:string;
  permissionSelected:LgspPermissionModel;
  // func modules
  listFuncModules: FuncModuleModel[] = [];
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
    private mainService: MainService,
    private lgspService: LgspService,
    private adminService:AdministrativeUnitService

  ) {
    this.activatedRoute.params.subscribe(params => {
      this.lgspId = params.id; 
    })
  }

  ngOnInit(): void {
    this.loadLgsp();
    this.loadFuncModuleList();
    this.loadPermissionByLgspId(this.lgspId);
    this.loadObjClass('','');
  }

  back(){
    this.basicService.backToPreviousPage('system-management/lgsp');
  }
  loadLgsp(){
    this.lgspService.getLGSPById(this.lgspId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.lgspSelected = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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
          for (let fm of this.listFuncModules) {
            if (fm.code == 'FMITDL')
              this.listFuncModules = Basic.removeObj(this.listFuncModules, fm);
          }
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

    this.page = 1;
    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
  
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


  loadPermissionByLgspId(lgspId: string) {
    this.lgspService.Perm_getListByLgspId(lgspId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPermissionByLgspId = result.data as LgspPermissionModel[];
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

  onSelect(data: LgspPermissionModel){
    this.permissionSelected = data;
    console.log(data);
  }

  Perm_checkBox(objClass: ObjClassModel, id: string, action: string) {
    let check = false;
    if (this.listPermissionByLgspId.length == 0) return false;
    else {
      for (let item of this.listPermissionByLgspId) {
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


  Perm_onCheck(
    objClassId: string,
    checkView: boolean,
    checkCreate: boolean,
    checkUpdate: boolean,
    checkDelete: boolean
  ) {
    let data = {
      thirdParty:{
        id:this.lgspId
      },
      objClass:{
        id:objClassId
      },
      allowCreate: checkCreate ? 1 : 0,
      allowDelete: checkDelete ? 1 : 0,
      allowUpdate: checkUpdate ? 1 : 0,
      allowView: checkView ? 1 : 0,

    } as LgspPermissionUpdateCreate;

    this.Perm_update(data);
  }

  Perm_checkboxAll(action: string) {
    let check = false;
    if (this.lgspId) {
      let arr = [];
      for (let objClass of this.showingData) {
        for (let perm of this.listPermissionByLgspId) {
          if (objClass.id == perm.objClass.id) arr.push(perm);
        }
      }
      if (arr.length > 0 && arr.length >= this.showingData.length) {
        if (action == 'view') {
          check = true;
          arr.map((perm: LgspPermissionModel) => {
            if (perm.allowView == 0) check = false;
          });
        }
        if (action == 'update') {
          check = true;
          arr.map((perm: LgspPermissionModel) => {
            if (perm.allowUpdate == 0) check = false;
          });
        }
        if (action == 'create') {
          check = true;
          arr.map((perm: LgspPermissionModel) => {
            if (perm.allowCreate == 0) check = false;
          });
        }
        if (action == 'delete') {
          check = true;
          arr.map((perm: LgspPermissionModel) => {
            if (perm.allowDelete == 0) check = false;
          });
        }
      } else check = false;
    }
    return check;
  }

  Perm_onCheckAll(action: string, isCheck: boolean) {
    for (let obj of this.showingData) {
      let data = {
        thirdParty:{
          id:this.lgspId
        },
        objClass:{
          id:obj.id
        }
      } as LgspPermissionUpdateCreate;
      if (action == 'view') data.allowView = isCheck ? 1 : 0;
      if (action == 'create') data.allowCreate = isCheck ? 1 : 0;
      if (action == 'update') data.allowUpdate = isCheck ? 1 : 0;
      if (action == 'delete') data.allowDelete = isCheck ? 1 : 0;
      this.Perm_update(data);
    }
  }

  Perm_update(data: LgspPermissionUpdateCreate) {
    this.lgspService.Perm_update(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm_action_success')
          );
          this.loadPermissionByLgspId(this.lgspId);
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

