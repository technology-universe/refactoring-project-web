import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { MainService } from '@app/core/services/main/main.service';
import {
  GroupObjClassModel,
  ObjClassV2Model,
} from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { PermissionService } from '../../shared/services/permission.service';
import { FuncModuleModel } from '../../shared/models/permission.model';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Variable

  private _listAddObjClass: ObjClassV2Model[];
  private _listRemoveObjClass: ObjClassV2Model[];

  private _activeUrl: string;

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;

  listObjClass: ObjClassV2Model[];
  listOtherObjClassPaging: ListPagingModel;
  listGroupObjClassPaging: ListPagingModel;
  listFuncModule: FuncModuleModel[];
  // Pagination (ObjClass V2)
  objClassPagination = {
    pageIndex: 1,
    pageSize: 10,
    sortBy: 'seq',
    sortOrder: 'asc',
    searchKey: '',
  };

  groupObjClassId: string;
  actionFormGroup: FormGroup;
  get id() {
    return this.actionFormGroup.get('id');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get nameEn() {
    return this.actionFormGroup.get('nameEn');
  }
  get seq() {
    return this.actionFormGroup.get('seq');
  }

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _permissionService: PermissionService,
    private _mainService: MainService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.groupObjClassId = params.id;
    });

    this._routerService.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this._activeUrl = val.url;
        if (this._activeUrl.includes('/create')) {
          this.isCreatePage = true;
          this.code.enable();
        } else {
          this.isCreatePage = false;
          this.code.disable();
        }
      }
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._checkUrl();
    
    this.actionFormGroup = new FormGroup({
      id: new FormControl(),
      code: new FormControl({ value: '', disabled: !this.isCreatePage }, [
        Validators.required,
        Validator.Anphanumeric,
      ]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      nameEn: new FormControl('', [Validator.EnglishValidator]),
      seq: new FormControl('', [
        Validators.required,
        Validators.max(999),
        Validators.min(1),
      ]),
    });

    if (!this.isCreatePage && this.groupObjClassId)
      this._getByIdGroupObjClassV2(this.groupObjClassId);

    this._getListObjClassV2ByOtherGroup();
    this._getListObjClassV2('');
    this._OC_getListFuncModule();
  }

  //#endregion

  //#region Event

  handleBack() {
    this._backToMain();
  }

  handleSubmit() {
    const data = {
      code: this.code?.value,
      name: Basic.trimAndRemoveDoubleSpace(this.name?.value),
      nameEn: Basic.trimAndRemoveDoubleSpace(this.nameEn?.value),
      seq: parseFloat(this.seq?.value),
    } as GroupObjClassModel;

    if (this.isCreatePage) {
      this._createGroupObjClassV2(data);
    } else {
      data.id = this.id?.value;
      this._updateGroupObjClassV2(data);
    }
  }

  handleSelectedObjClass($event) {
    // TODO: Bổ sung tính năng chọn lớp đối tượng
  }

  handleChangePageObjClass($event) {
    const pageIndex = $event as number;
    this.objClassPagination.pageIndex = pageIndex;

    this._getListObjClassV2ByOtherGroup();
  }

  handleSearchObjClass($event) {
    const searchKey = $event as string;
    this.objClassPagination.pageIndex = 1;
    this.objClassPagination.searchKey = searchKey;

    this._getListObjClassV2ByOtherGroup();
  }

  handleMoveData($event) {
    const { target, source } = $event;
    this._listRemoveObjClass = this._filterListRemoveRecord(source);
    this._listAddObjClass = this._filterListAddRecord(target);
  }

  //#endregion

  //#region Method

  private _backToMain() {
    this._basicService.backToPreviousPage(
      'system-management/group-obj-class-management'
    );
  }

  private _checkUrl() {
    this._activeUrl = this._routerService.url;
    if (this._activeUrl.includes('/create')) this.isCreatePage = true;
    else this.isCreatePage = false;
  }

  private _setFormData(data: GroupObjClassModel) {
    this.actionFormGroup.reset();
    if (!data) return;

    this.actionFormGroup.setValue({
      id: data.id ? data.id : '',
      code: data.code ? data.code : '',
      name: data.name ? data.name : '',
      nameEn: data.nameEn ? data.nameEn : '',
      seq: data.seq ? data.seq : null,
    });
  }

  private _filterListAddRecord(data: ObjClassV2Model[]) {
    const result = data?.filter(
      (element) =>
        !element.objClassGroupId || element.objClassGroupId === 'other'
    );
    return result;
  }

  private _filterListRemoveRecord(data: ObjClassV2Model[]) {
    const result = data?.filter(
      (element) =>
        element.objClassGroupId && element.objClassGroupId !== 'other'
    );
    return result;
  }

  private _updateObjClassByGroupId(groupId: string, message: string) {
    this.isShowLoading = true;
    const listRemoveObjClassApi = this._listRemoveObjClass
      ?.map((removeObjClass) => {
        removeObjClass.objClassGroupId = 'other';
        return removeObjClass;
      })
      ?.map((removeObjClass) => this._updateObjClassV2(removeObjClass));

    const listAddObjClassApi = this._listAddObjClass
      ?.map((addObjClass) => {
        addObjClass.objClassGroupId = groupId;
        return addObjClass;
      })
      ?.map((addObjClass) => this._updateObjClassV2(addObjClass));

    const listMergeObjClassApi = [
      ...(listRemoveObjClassApi ?? []),
      ...(listAddObjClassApi ?? []),
    ];

    if (listMergeObjClassApi?.length === 0) {
      this._toastrService.success(message);
      this._backToMain();
      return;
    }

    const result = combineLatest(listMergeObjClassApi);
    result.subscribe(
      (listResponse) => {
        this.isShowLoading = false;
        const listResult = listResponse as ApiReturnModel[];
        const result = listResult.find((response) => response.code != 0);
        if (!result) {
          const successResult = listResult?.find(
            (response) => response.code == 0
          );
          this._toastrService.success(successResult?.message);
          this._backToMain();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );

    return listMergeObjClassApi;
  }

  //#endregion

  //#region Data

  private _getByIdGroupObjClassV2(id: string) {
    this._mainService.getByIdGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const groupObjClass = result.data as GroupObjClassModel;
          this._setFormData(groupObjClass);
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
    this.isShowLoading = true;
    this._mainService.createGroupObjClassV2(data).subscribe(
      (rs) => {
        this.isShowLoading = false;
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this._backToMain();
          const data = result.data as ObjClassV2Model;
          this._updateObjClassByGroupId(data.id, result.message);
          // this._toastrService.success(result.message);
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
    this.isShowLoading = true;
    this._mainService.updateGroupObjClassV2(data).subscribe(
      (rs) => {
        this.isShowLoading = false;
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this._backToMain();
          const data = result.data as ObjClassV2Model;
          this._updateObjClassByGroupId(data.id, result.message);
          // this._toastrService.success(result.message);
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
            this.listOtherObjClassPaging = result.data as ListPagingModel;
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

  private _getListObjClassV2(groupId: string) {
    const sortBy = this.objClassPagination.sortBy;
    const sortOrder = this.objClassPagination.sortOrder;
    const pageIndex = this.objClassPagination.pageIndex.toString();
    const pageSize = this.objClassPagination.pageSize.toString();
    const searchKey = this.objClassPagination.searchKey;
    this._mainService
      .getListObjClassV2ByParentCode(groupId, sortBy, sortOrder, searchKey)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjClass = result.data as ObjClassV2Model[];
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
    return this._mainService.updateObjClassV2(data);
  }

  // private _updateObjClassV2(data: ObjClassV2Model) {
  //   this._mainService.updateObjClassV2(data).subscribe(
  //     (rs) => {
  //       const result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this._toastrService.success(result.message);
  //       } else {
  //         if (!this._authService.checkInvalidResponse(result))
  //           this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  private _OC_getListFuncModule() {
    this._permissionService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModule = result.data;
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
}
