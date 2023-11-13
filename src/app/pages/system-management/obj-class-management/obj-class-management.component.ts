import { Component, OnInit, ViewChild } from '@angular/core';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { MainService } from '@app/core/services/main/main.service';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import {
  GroupObjClassModel,
  ObjClassV2Model,
  ObjFieldV2Model,
} from '@app/shared/models/main.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { CreateComponent as CreateGroupObjClassComponent } from './group-obj-class-selection/create/create.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { CreateObjClassComponent } from './obj-class-selection/create/create.component';
import { PermissionService } from '../shared/services/permission.service';
import { FuncModuleModel } from '../shared/models/permission.model';
import { UpdateComponent } from './obj-field-config/update/update.component';
import { EFormService } from '@app/pages/major-handling/shared/services/e-form.service';
import { EFormDataTypeModel } from '@app/pages/major-handling/shared/models/e-form.model';

@Component({
  selector: 'app-obj-class-management',
  templateUrl: './obj-class-management.component.html',
  styleUrls: ['./obj-class-management.component.scss'],
})
export class ObjClassManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateGroupObjClassComponent)
  createGroupObjClassModal: CreateGroupObjClassComponent;
  @ViewChild(CreateObjClassComponent)
  createObjClassModal: CreateObjClassComponent;
  @ViewChild(UpdateComponent)
  createObjFieldModal: UpdateComponent;
  @ViewChild('deleteGroupObjClassModal')
  deleteGroupObjClassModal: ConfirmModalComponent;
  @ViewChild('deleteObjClassModal') deleteObjClassModal: ConfirmModalComponent;
  @ViewChild('deleteObjFieldModal') deleteObjFieldModal: ConfirmModalComponent;

  //#endregion

  //#region Variable

  selectedGroupObjClass: GroupObjClassModel;
  selectedObjClass: ObjClassV2Model;
  selectedObjField: ObjFieldV2Model;

  listGroupObjClass: GroupObjClassModel[];
  // listObjClass: ObjClassV2Model[];
  listObjClassPaging: ListPagingModel;
  listObjField: ObjFieldV2Model[];
  listFuncModule: FuncModuleModel[];
  listDataType: EFormDataTypeModel[];

  // Pagination (Group ObjClass V2)
  groupObjClassPagination = {
    pageIndex: 1,
    pageSize: 10,
    sortBy: 'seq',
    sortOrder: 'asc',
    searchKey: '',
  };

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

  //#endregion

  @ViewChild(ObjFieldConfigComponent)
  _objFieldConfigComponent: ObjFieldConfigComponent;

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _permissionService: PermissionService,
    private _eFormService: EFormService
  ) {}

  ngOnInit(): void {
    this._getListGroupObjClassV2();
    this._OC_getListFuncModule();
    this._getDataTypeList();
  }

  //#region Event

  //#region GroupObjClass

  handleSelectedGroupObjClass($event) {
    const data = $event as GroupObjClassModel;
    this.selectedGroupObjClass = data;

    if (!data.id) return;

    if (data.id === 'other') {
      this._getListObjClassV2ByOtherGroup();
    } else {
      this._getListPagingObjClassV2(data.id);
    }
  }

  handleCreateGroupObjClass() {
    this.createGroupObjClassModal.open('create');
  }

  handleUpdateGroupObjClass($event) {
    const data = $event as GroupObjClassModel;

    if (!data.id) return;

    this.createGroupObjClassModal.open('update', data);
  }

  handleDeleteGroupObjClass($event) {
    const data = $event as string;
    if (!data) return;

    this.modalType = 'delete';
    this.title = 'group-obj-class-management_delete_title';
    this.subTitle = 'group-obj-class-management_delete_subtitle';
    this.deleteGroupObjClassModal.open(data);
  }

  handleSubmitGroupObjClass($event) {
    const data = $event as GroupObjClassModel;

    this.createGroupObjClassModal.close();
    if (!data) return;

    if (!data.id) this._createGroupObjClassV2(data);
    if (data.id) this._updateGroupObjClassV2(data);
  }

  handleSubmitDeleteGroupObjClass($event) {
    const data = $event as string;

    this.deleteGroupObjClassModal.close();
    if (!data) return;

    this._deleteGroupObjClassV2(data);
  }

  //#endregion

  //#region ObjClass

  handleSelectedObjClass($event) {
    const data = $event as ObjClassV2Model;
    this.selectedObjClass = data;

    if (!data.code) return;

    this._getListObjFieldV2(data.code);
  }

  handleChangePageObjClass($event) {
    const pageIndex = $event as number;
    this.objClassPagination.pageIndex = pageIndex;

    if (this.selectedGroupObjClass.id === 'other') {
      this._getListObjClassV2ByOtherGroup();
    } else {
      this._getListPagingObjClassV2(this.selectedGroupObjClass.id);
    }
  }

  handleSearchObjClass($event) {
    const searchKey = $event as string;
    this.objClassPagination.pageIndex = 1;
    this.objClassPagination.searchKey = searchKey;

    if (this.selectedGroupObjClass.id === 'other') {
      this._getListObjClassV2ByOtherGroup();
    } else {
      this._getListPagingObjClassV2(this.selectedGroupObjClass.id);
    }
  }

  handleCreateObjClass() {
    this.createObjClassModal.open('create');
  }

  handleUpdateObjClass($event) {
    const data = $event as ObjClassV2Model;

    if (!data.id) return;

    this.createObjClassModal.open('update', data);
  }

  handleDeleteObjClass($event) {
    const data = $event as string;
    if (!data) return;

    this.modalType = 'delete';
    this.title = 'obj-class-management_delete_title';
    this.subTitle = 'obj-class-management_delete_subtitle';
    this.deleteObjClassModal.open(data);
  }

  handleSubmitObjClass($event) {
    const data = $event as ObjClassV2Model;

    this.createObjClassModal.close();
    if (!data) return;

    if (!data.id) this._createObjClassV2(data);
    if (data.id) this._updateObjClassV2(data);
  }

  handleSubmitDeleteObjClass($event) {
    const data = $event as string;

    this.deleteObjClassModal.close();
    if (!data) return;

    this._deleteObjClassV2(data);
  }

  //#endregion

  //#region ObjField

  handleSelectedObjField($event) {
    const data = $event as ObjFieldV2Model;
    this.selectedObjField = data;

    if (!data.code) return;
  }

  handleCreateObjField() {
    this.createObjFieldModal.open('create');
  }

  handleUpdateObjField($event) {
    const data = $event as ObjFieldV2Model;

    if (!data.id) return;

    // this.createObjFieldModal.open('update', data);
  }

  handleConstraintConfig($event) {
    const data = $event as ObjFieldV2Model;

    if (!data.id) return;
  }

  handleDeleteObjField($event) {
    const data = $event as string;

    if (!data) return;

    // this.modalType = 'delete';
    // this.title = 'obj-class-management_delete_title';
    // this.subTitle = 'obj-class-management_delete_subtitle';
    // this.deleteObjFieldModal.open(data);
  }

  handleSubmitObjField($event) {
    const data = $event as ObjFieldV2Model;

    this.createObjFieldModal.close();
    if (!data) return;

    // if (!data.id) this.createObjFieldV2(data);
    // if (data.id) this.updateObjFieldV2(data);
  }

  handleSubmitDeleteObjField($event) {
    const data = $event as string;

    this.deleteObjFieldModal.close();
    if (!data) return;

    // this.deleteObjFieldV2(data);
  }

  //#endregion

  //#endregion

  //#region Method

  //#endregion

  //#region Data

  //#region GroupObjClass

  private _getListGroupObjClassV2() {
    this._mainService.getListGroupObjClassV2().subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listGroupObjClass = result.data as GroupObjClassModel[];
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

  private _createGroupObjClassV2(data: GroupObjClassModel) {
    this._mainService.createGroupObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._getListGroupObjClassV2();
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

  private _updateGroupObjClassV2(data: GroupObjClassModel) {
    this._mainService.updateGroupObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._getListGroupObjClassV2();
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

  private _deleteGroupObjClassV2(id: string) {
    this._mainService.deleteGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._getListGroupObjClassV2();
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

  //#endregion

  //#region ObjClass

  private _getListPagingObjClassV2(groupId: string) {
    const sortBy = this.objClassPagination.sortBy;
    const sortOrder = this.objClassPagination.sortOrder;
    const pageIndex = this.objClassPagination.pageIndex.toString();
    const pageSize = this.objClassPagination.pageSize.toString();
    const searchKey = this.objClassPagination.searchKey;
    this._mainService
      .getListPagingObjClassV2(
        groupId,
        sortBy,
        sortOrder,
        pageIndex,
        pageSize,
        searchKey
      )
      .subscribe(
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

  private _getListObjClassV2ByOtherGroup() {
    const sortBy = this.objClassPagination.sortBy;
    const sortOrder = this.objClassPagination.sortOrder;
    const pageIndex = this.objClassPagination.pageIndex.toString();
    const pageSize = this.objClassPagination.pageSize.toString();
    const searchKey = this.objClassPagination.searchKey;
    this._mainService
      .getListPagingObjClassV2ByOtherGroup(
        sortBy,
        sortOrder,
        pageIndex,
        pageSize,
        searchKey
      )
      .subscribe(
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

  private _createObjClassV2(data: ObjClassV2Model) {
    this._mainService.createObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedGroupObjClass?.id === 'other') {
            this._getListObjClassV2ByOtherGroup();
          } else {
            this._getListPagingObjClassV2(this.selectedGroupObjClass?.id);
          }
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
          if (this.selectedGroupObjClass?.id === 'other') {
            this._getListObjClassV2ByOtherGroup();
          } else {
            this._getListPagingObjClassV2(this.selectedGroupObjClass?.id);
          }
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
          if (this.selectedGroupObjClass?.id === 'other') {
            this._getListObjClassV2ByOtherGroup();
          } else {
            this._getListPagingObjClassV2(this.selectedGroupObjClass?.id);
          }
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

  //#endregion

  //#region ObjField

  private _getListObjFieldV2(code: string) {
    this._mainService.getListObjFieldV2('seqNum', 'asc', code).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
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

  private _createObjFieldV2(data: ObjFieldV2Model) {
    this._mainService.createObjFieldV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this._getListObjFieldV2(this.selectedObjClass.code);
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

  private _updateObjFieldV2(data: ObjFieldV2Model) {
    this._mainService.updateObjFieldV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this._getListObjFieldV2(this.selectedObjClass.code);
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

  private _deleteObjFieldV2(id: string) {
    this._mainService.deleteObjFieldV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this._getListObjFieldV2(this.selectedObjClass.code);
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

  //#endregion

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

  //#endregion
}
