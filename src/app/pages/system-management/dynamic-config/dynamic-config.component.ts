import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import {
  GroupObjClassModel,
  ObjClassV2Model,
  ObjFieldV2Model,
} from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import '../../../core/extensions/string-extension';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { Basic } from '@app/core/lib/basic';
import { MainService } from '@app/core/services/main/main.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FuncModuleModel } from '../shared/models/permission.model';
import { LazyLoadEvent } from 'primeng/api';

@Component({
  selector: 'app-dynamic-config',
  templateUrl: './dynamic-config.component.html',
  styleUrls: ['./dynamic-config.component.scss'],
  // encapsulation: ViewEncapsulation.None,
})
export class DynamicConfigComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) confirmModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  private readonly CURRENT_MENU = '/system-management/dynamic-config';

  private readonly ALL_GROUP_OBJ_CLASS: GroupObjClassModel = {
    id: '',
    code: '',
    name: '--- Tất cả ---',
  } as GroupObjClassModel;

  private readonly OTHER_GROUP_OBJ_CLASS: GroupObjClassModel = {
    id: 'other',
    code: 'other',
    name: 'Nhóm khác',
  } as GroupObjClassModel;

  readonly DEFAULT_PLACEHOLDER_FUNCMODULE_SELECTBOX = '--- Chọn phân hệ ---';

  readonly DEFAULT_PLACEHOLDER_OBJCLASS_SELECTBOX =
    '--- Chọn lớp đối tượng ---';

  // readonly FROZEN_COLUMNS = [
  //   { width: '40px', field: 'seq', header: 'global_order_num-min' },
  //   { width: '100px', field: 'action', header: 'global_action' },
  // ];

  //#endregion

  //#region Variable

  private _notShowingFields: string[] = PopupConfig.notShowingFields;
  private _listGroupObjClass: GroupObjClassModel[] = [];
  private _groupObjClass: GroupObjClassModel;

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  // loading: boolean = false;
  totalRecords: number = 0;
  pageIndex: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'asc';
  sortBy: string = 'name';
  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';

  listData: any[] = [];
  listSubData: any[] = [];
  _permissionViewType: PermissionType = PermissionType.view;

  get listGroupObjClass() {
    return [
      this.ALL_GROUP_OBJ_CLASS,
      this.OTHER_GROUP_OBJ_CLASS,
      ...this._listGroupObjClass,
    ];
  }
  set listGroupObjClass(value: GroupObjClassModel[]) {
    this._listGroupObjClass = value ?? [];
  }

  get groupObjClass() {
    return this._groupObjClass ?? this.ALL_GROUP_OBJ_CLASS;
  }
  set groupObjClass(value: GroupObjClassModel) {
    this._groupObjClass = value;
  }

  listFuncModule: FuncModuleModel[] = [];
  listObjClass: ObjClassV2Model[] = [];
  listObjField: ObjFieldV2Model[] = [];

  funcModule: FuncModuleModel;
  objClass: ObjClassV2Model;

  //#endregion

  //#region Constructor

  constructor(
    private _userPermService: UserPermissionService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _mainService: MainService,
    private _dynamicService: DynamicService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.pageIndex = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sortOrder ? data.sortOrder : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'id';

      if (data?.funcModuleCode) {
        this.funcModule = {
          code: data?.funcModuleCode,
        } as FuncModuleModel;
      }

      if (data?.groupObjClassCode) {
        this.groupObjClass = {
          code: data?.groupObjClassCode,
        } as GroupObjClassModel;
      }

      if (data?.objClassCode) {
        this.objClass = {
          code: data?.objClassCode,
          subCode: data?.objSubClassCode ?? '',
        } as ObjClassV2Model;
      }

      this._loadListObjField();
      this._loadData();
      this._changeUrl();
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadListFuncModule();
    this._loadListGroupObjClass();
    this._getListObjClass();
    this._loadListObjField();
    this._loadData();
  }

  //#endregion

  //#region Event

  handleLazyLoadData($event) {
    const data = $event as LazyLoadEvent;
    const pageIndex = data.first / data.rows + 1;
    if (!pageIndex) return;

    this.pageIndex = pageIndex;
    this.pageSize = data.rows;
    this._loadData();
    this._changeUrl();
  }

  handleSearch($event) {
    this.pageIndex = 1;
    this.searchKey = $event.search_string;
    this._loadData();
    this._changeUrl();
  }

  handleChangeObjClass($event: any) {
    this.pageIndex = 1;
    this.objClass = $event?.data;
    this._loadListObjField();
    this._loadData();
    this._changeUrl();
  }

  handleChangeFuncModule($event) {
    this.pageIndex = 1;
    this.funcModule = $event?.data;
    this._getListObjClass();
    this._changeUrl();
  }

  handleChangeGroupObjClass($event) {
    this.pageIndex = 1;
    this.groupObjClass = $event?.data;
    this._getListObjClass();
    this._changeUrl();
  }

  handleChangePage(e) {
    this.pageIndex = e as number;
    this._loadData();
    this._changeUrl();
  }

  handleGoToDetailPage(row) {
    if (!this.funcModule?.code) {
      this._toastrService.warning('Vui lòng chọn phân hệ');
      return;
    }

    if (!this.objClass?.code) {
      this._toastrService.warning('Vui lòng chọn lớp đối tượng');
      return;
    }

    this._routerService.navigate([`${this.CURRENT_MENU}/detail`, row.Id], {
      queryParams: {
        objClassCode: this.objClass?.code ?? '',
        objClassSubCode: this.objClass?.subCode ?? '',
        funcModuleCode: this.funcModule?.code ?? '',
      },
    });
  }

  handleGoToEditPage(row) {
    if (!this.funcModule?.code) {
      this._toastrService.warning('Vui lòng chọn phân hệ');
      return;
    }

    if (!this.objClass?.code) {
      this._toastrService.warning('Vui lòng chọn lớp đối tượng');
      return;
    }

    this._routerService.navigate([`${this.CURRENT_MENU}/update`, row.Id], {
      queryParams: {
        objClassCode: this.objClass?.code ?? '',
        objClassSubCode: this.objClass?.subCode ?? '',
        funcModuleCode: this.funcModule?.code ?? '',
      },
    });
  }

  handleOpenDeleteModal(row) {
    this.confirmModal.open(row.id);
  }

  handleSubmitDelete(id) {
    if (!id) return;
    this._delete(id);
  }

  handleGoToCreatePage() {
    if (!this.funcModule?.code) {
      this._toastrService.warning('Vui lòng chọn phân hệ');
      return;
    }

    if (!this.objClass?.code) {
      this._toastrService.warning('Vui lòng chọn lớp đối tượng');
      return;
    }

    this._routerService.navigate([`${this.CURRENT_MENU}/create`], {
      queryParams: {
        objClassCode: this.objClass?.code ?? '',
        objClassSubCode: this.objClass?.subCode ?? '',
        funcModuleCode: this.funcModule?.code ?? '',
      },
    });
  }

  //#endregion

  //#region Data

  private _loadListFuncModule() {
    this._mainService.getListFuncModule().subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModule = result.data;
          this.funcModule = this.listFuncModule.find(
            (element) => element.code === this.funcModule?.code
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

  private _loadListGroupObjClass() {
    this._mainService.getListGroupObjClassV2('asc', 'name').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listGroupObjClass = result.data as GroupObjClassModel[];

          this.groupObjClass = this.listGroupObjClass.find(
            (groupObjClass) => groupObjClass.code === this.groupObjClass?.code
          );

          this._loadData();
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

  private _loadListObjClass() {
    if (!this.funcModule?.code) return;

    this._mainService
      .getListObjClassV2(
        this.groupObjClass?.id ?? '',
        this.funcModule?.code,
        'asc',
        'name',
        '',
        '1,2,3'
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjClass = result.data as ObjClassV2Model[];
            for (const layer of this.listObjClass) {
              if (!this._checkPermission(layer, this._permissionViewType))
                this.listObjClass = Basic.removeData(this.listObjClass, layer);
            }

            this.objClass = this.listObjClass.find(
              (objClass) =>
                (objClass.code === this.objClass?.code &&
                  objClass.subCode === this.objClass?.subCode) ||
                objClass.code === this.objClass?.code
            );

            this._loadData();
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

  private _loadListObjClassByOtherGroup() {
    if (!this.funcModule?.code) return;

    this._mainService
      .getListObjClassV2ByOtherGroup(
        this.funcModule?.code,
        'name',
        'asc',
        '',
        '1,2,3'
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjClass = result.data as ObjClassV2Model[];
            for (const layer of this.listObjClass) {
              if (!this._checkPermission(layer, this._permissionViewType))
                this.listObjClass = Basic.removeData(this.listObjClass, layer);
            }

            this.objClass = this.listObjClass.find(
              (objClass) =>
                (objClass.code === this.objClass?.code &&
                  objClass.subCode === this.objClass?.subCode) ||
                objClass.code === this.objClass?.code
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

  private _loadListObjField() {
    if (!this.objClass?.code) return;

    this._mainService
      .getListObjFieldDynView('seqNum', 'asc', this.objClass?.code, 'true')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjField = result.data;
            this.listObjField = this.listObjField.filter(
              (objField) =>
                !this._notShowingFields?.includes(objField?.code?.toLowerCase())
            );
            // this.listObjField = this.listObjField.map((objField) => ({
            //   width: '250px',
            //   field: objField.code,
            //   header: objField.name,
            //   ...objField,
            // }));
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

  private _loadData() {
    if (!this.funcModule?.code || !this.objClass?.code) return;
    this.listData = [];
    this.totalRecords = 0;
    // this.loading = true;

    this._dynamicService
      .getListPagingObjClass(
        this.pageIndex,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.objClass?.code,
        this.objClass?.subCode ?? '',
        this.funcModule?.code,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            if (data.content) {
              this.listData = data.content;
              // this.listData = this.listData.map((item) => {
              //   for (const key in item) {
              //     const lowerFirstLetter = key.toLowerFirstLetter();
              //     if (lowerFirstLetter !== key) {
              //       item[lowerFirstLetter] = item[key];
              //       delete item[key];
              //     }
              //   }
              //   return item;
              // });
            }
            this.totalRecords = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
        // () => {
        //   this.loading = false;
        // }
      );
  }

  private _delete(id) {
    if (!this.funcModule?.code || !this.objClass?.code) return;

    this._dynamicService
      .deleteObjClass(
        id,
        this.objClass?.code,
        this.objClass?.subCode ?? '',
        this.funcModule?.code
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
            this.confirmModal.close();
            this._loadData();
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

  //#region Method

  private _getListObjClass() {
    if (this.groupObjClass?.code === 'other') {
      this._loadListObjClassByOtherGroup();
    } else {
      this._loadListObjClass();
    }
  }

  private _checkPermission(objClass: ObjClassV2Model, type: PermissionType) {
    return this._userPermService.checkPermission(objClass as any, type);
  }

  private _changeUrl() {
    this._basicService.setParamsURL({
      page: this.pageIndex,
      sortOrder: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
      funcModuleCode: this.funcModule?.code ?? '',
      groupObjClassCode: this.groupObjClass?.code ?? '',
      objClassCode: this.objClass?.code ?? '',
      objSubClassCode: this.objClass?.subCode ?? '',
    });
  }

  renderDisplayValue(objField, rowData) {
    const dataType = objField.dataType;
    const data = rowData?.[objField?.code];

    if (!data) return;

    if (typeof data === 'object' || dataType.toLowerCase() === 'objtype') {
      return data?.name;
    }

    return this._basicService.renderDisplayValue(dataType, data);
  }

  calculateColumnWidth(objField) {
    const defaultLength = 10;
    const objFieldLength = objField?.name?.length ?? defaultLength;
    let dataMaxLength = 0;
    for (const item of this.listData) {
      const dataLength =
        item?.[objField?.code?.toLowerFirstLetter()]?.length ?? defaultLength;
      dataMaxLength = Math.max(dataMaxLength, dataLength);
    }
    return Math.max(dataMaxLength, objFieldLength);
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.pageIndex - 1) + (index + 1);
  }

  //#endregion
}
