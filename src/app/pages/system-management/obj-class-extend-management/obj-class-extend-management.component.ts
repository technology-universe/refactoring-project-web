import { Component, OnInit, ViewChild } from '@angular/core';
import { ObjClassEvent } from '../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ObjClassExtendedComponent } from './obj-class-extended/obj-class-extended.component';
import { CreateObjClassComponent } from './obj-class-extended/create/create.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { MainService } from '@app/core/services/main/main.service';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import {
  GroupObjClassModel,
  ObjClassV2Model,
  ObjFieldV2Model,
} from '@app/shared/models/main.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { FuncModuleModel } from '../shared/models/permission.model';
import { PermissionService } from '../shared/services/permission.service';
import { EFormDataTypeModel } from '@app/pages/major-handling/shared/models/e-form.model';
import { EFormService } from '@app/pages/major-handling/shared/services/e-form.service';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { CopyObjClassComponent } from './obj-class-extended/copy/copy.component';


@Component({
  selector: 'app-obj-class-extend-management',
  templateUrl: './obj-class-extend-management.component.html',
  styleUrls: ['./obj-class-extend-management.component.scss']
})
export class ObjClassExtendManagementComponent implements OnInit {
  selectedObjClass: ObjClassV2Model;
  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _permissionService: PermissionService,
    private _eFormService: EFormService,
  ) { }
  @ViewChild(ObjClassExtendedComponent) _objClassExtendedComponent: ObjClassExtendedComponent;
  @ViewChild(ObjFieldConfigComponent) _objFieldConfigComponent: ObjFieldConfigComponent;
  @ViewChild(CopyObjClassComponent)
  copyObjClassModal: CopyObjClassComponent;
  @ViewChild('deleteObjClassModal') deleteObjClassModal: ConfirmModalComponent;
  @ViewChild(CreateObjClassComponent)
  createObjClassModal: CreateObjClassComponent;


  listObjClassPaging: ListPagingModel;
  listFuncModule: FuncModuleModel[];
  listDataType: EFormDataTypeModel[];
  // Pagination (ObjClass V2)
  objClassPagination = {
    pageIndex: 1,
    pageSize: 10,
    sortBy: 'seq',
    sortOrder: 'asc',
    searchKey: '',
  };
  title: string;
  subTitle: string;
  modalType: string;

  ngOnInit(): void {
    this._OC_getListFuncModule();
    this._getDataTypeList();
  }
  onSelectedObjClass($event) {
    const data = $event.objClass as ObjClassV2Model;
    this.selectedObjClass = data;
    if (!this.selectedObjClass.id) return;
    if (this.selectedObjClass.code != null)
      this._getListPagingObjClassV2(this.selectedObjClass.code);
    else
      this._getListPagingObjClassV2(null);
  }
  handleSubmitObjClass($event) {
    const data = $event as ObjClassV2Model;

    this.createObjClassModal.close();
    if (!data) return;

    if (!data.id) this._createObjClassV2(data);
    if (data.id) this._updateObjClassV2(data);
  }
  handleChangePageObjClass($event) {
    const pageIndex = $event as number;
    this.objClassPagination.pageIndex = pageIndex;

    this._getListPagingObjClassV2(this.selectedObjClass.code);
  }

  handleSearchObjClass($event) {
    const searchKey = $event as string;
    this.objClassPagination.pageIndex = 1;
    this.objClassPagination.searchKey = searchKey;

    this._getListPagingObjClassV2(this.selectedObjClass.code);
  }

  handleCopyObjClass() {
    this.copyObjClassModal.open();
  }

  handleSubmitCopyObjClass($event) {
    const data = $event as ObjClassV2Model;

    this.copyObjClassModal.close();
    if (!data) return;

    this._copyObjClassV2(data);
  }

  handleCreateObjClass() {
    this.createObjClassModal.open('create', this.selectedObjClass);
  }

  // handleDObjClass($event) {
  //   const data = $event as ObjClassV2Model;

  //   if (!data.id) return;

  //   this.createObjClassModal.open('update', data);
  // }

  handleUpdateObjClass($event) {
    const data = $event as ObjClassV2Model;

    if (!data.id) return;

    this.createObjClassModal.open('update', this.selectedObjClass, data);
  }

  handleDeleteObjClass($event) {
    const data = $event as string;
    if (!data) return;

    this.modalType = 'delete';
    this.title = 'obj-class-management_delete_title';
    this.subTitle = 'obj-class-management_delete_subtitle';
    this.deleteObjClassModal.open(data);
  }
  handleSubmitDeleteObjClass($event) {
    const data = $event as string;

    this.deleteObjClassModal.close();
    if (!data) return;

    this._deleteObjClassV2(data);
  }
  //#region ObjClass
  private _getListPagingObjClassV2(parentObjClassCode: string) {
    const sortBy = this.objClassPagination.sortBy;
    const sortOrder = this.objClassPagination.sortOrder;
    const pageIndex = this.objClassPagination.pageIndex.toString();
    const pageSize = this.objClassPagination.pageSize.toString();
    const searchKey = this.objClassPagination.searchKey;
    this._mainService.getListPagingObjClassV2ByParentObjClassCode(parentObjClassCode, sortBy, sortOrder, pageIndex, pageSize, searchKey).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjClassPaging = result.data as ListPagingModel;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _copyObjClassV2(data: ObjClassV2Model) {
    this._mainService.cloneObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this._getListPagingObjClassV2(this.selectedObjClass.code);
          this._toastrService.success(result.message);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }
  
  private _createObjClassV2(data: ObjClassV2Model) {
    this._mainService.createObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this._getListPagingObjClassV2(this.selectedObjClass.code);
          this._toastrService.success(result.message);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _updateObjClassV2(data: ObjClassV2Model) {
    this._mainService.updateObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this._getListPagingObjClassV2(this.selectedObjClass.code);
          this._toastrService.success(result.message);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _deleteObjClassV2(id: string) {
    this._mainService.deleteObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this._getListPagingObjClassV2(this.selectedObjClass.code);
          this._toastrService.success(result.message);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }
  //#endregion ObjClass

  //#region FuncModule

  private _OC_getListFuncModule() {
    this._permissionService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModule = result.data;
          this.listFuncModule = this.listFuncModule?.filter((funcModule) =>
            ['FMITDA', 'FMITCA', 'FMITDL', 'FMCCA'].includes(funcModule?.code)
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion
  //#region DataType

  private _getDataTypeList() {
    this.listDataType = this._eFormService.getEFormDataType();
  }

  //#endregion
}
