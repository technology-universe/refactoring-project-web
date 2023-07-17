import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import {
  ApiReturnModel,
  ChangeURLModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { EditDigitizedRecordsComponent } from './edit-digitized-records/edit-digitized-records.component';
import { ViewRecordComponent } from './reused/view-record/view-record.component';
import { DataOld, department } from './share/modal/model';
import { ServiceDigitizedRecordsService } from './share/service/service-digitized-records.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { LayerListModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { Basic } from '@app/core/lib/basic';
import { MainService } from '@app/core/services/main/main.service';
import '../../core/extensions/string-extension';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import {
  BaseEntModel,
  ObjClassModel,
  ObjectFieldModel,
} from '@app/shared/models/main.model';

@Component({
  selector: 'app-digitized-records',
  templateUrl: './digitized-records.component.html',
  styleUrls: ['./digitized-records.component.scss'],
})
export class DigitizedRecordsComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViewRecordComponent) modal: ViewRecordComponent;
  @ViewChild(EditDigitizedRecordsComponent)
  modalEdit: EditDigitizedRecordsComponent;
  @ViewChild(ConfirmModalComponent) confirmModal: ConfirmModalComponent;
  // @ViewChild('departmentSelectboxId') _selectboxDepartment: SelectboxWSearchComponent;
  // @ViewChild('fieldSelectboxId') _selectboxField: SelectboxWSearchComponent;

  //#endregion

  //#region Constant

  private readonly ALL_OBJECT_CLASS: LayerListModel = {
    code: '',
    name: 'Tất cả lĩnh vực',
  } as LayerListModel;

  private readonly ALL_BASE_ENT: BaseEntModel = {
    code: '',
    name: 'Tất cả doanh nghiệp',
  } as BaseEntModel;

  //#endregion

  //#region Variable

  private _notShowingFields: string[] = PopupConfig.notShowingFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  type: string;
  department: department[] = [];
  admstrProcedSector: any[] = [];
  totalDocs: number = 0;
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  departmentID: string = '';
  departmentCode: string = '';
  queryParam: string;
  sort: string = 'asc';
  sortBy: string = 'id';
  typeCode: string = '';
  searchInput: string = '';
  admsProcedSectorCode: string = '';
  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';

  listData: DataOld[] = [];
  dataTableFilter: DataOld[] = [];
  dataTable: DataOld[] = [];
  _permissionViewType: PermissionType = PermissionType.view;

  get listLayers() {
    return [this.ALL_OBJECT_CLASS, ...this._listLayers];
  }
  set listLayers(value: ObjClassModel[]) {
    this._listLayers = value ?? [];
  }

  get listBaseEnt() {
    return [this.ALL_BASE_ENT, ...this._listBaseEnt];
  }
  set listBaseEnt(value: BaseEntModel[]) {
    this._listBaseEnt = value ?? [];
  }

  get objClass() {
    return this._objClass ?? this.ALL_OBJECT_CLASS;
  }
  set objClass(value: ObjClassModel) {
    this._objClass = value;
  }

  get baseEnt() {
    return this._baseEnt ?? this.ALL_BASE_ENT;
  }
  set baseEnt(value: BaseEntModel) {
    this._baseEnt = value;
  }

  _listLayers: ObjClassModel[] = [];
  _listBaseEnt: BaseEntModel[] = [];
  listObjField: ObjectFieldModel[] = [];

  layerId: string = '';
  _objClass: ObjClassModel;
  _baseEnt: BaseEntModel;

  //#endregion

  //#region Constructor

  constructor(
    private _userPermService: UserPermissionService,
    private _layerListService: LayerListService,
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _serviceDigitizedRecordsService: ServiceDigitizedRecordsService,
    private _translateService: TranslateService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _mainService: MainService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.docPage ? parseInt(data.docPage) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sortOrder ? data.sortOrder : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'id';

      this.objClass = new ObjClassModel();
      this.objClass.code = data?.objClassCode ?? '';
      this.objClass.subCode = data?.objSubClassCode ?? '';

      this.baseEnt = new BaseEntModel();
      this.baseEnt.code = data?.businessCode ?? '';

      this.changeUrl();
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData();
    this._loadLayerList();
    this._loadListObjField();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData();
  }

  handleChangeLayerSearchbox($event: any) {
    this.layerId = $event.id;
    this.objClass = $event?.data;
    this.baseEnt = null;

    this._loadData();
    this._loadListBaseEnt();
  }

  handleChangeBaseEntSearchbox($event) {
    this.baseEnt = $event?.data ?? '';

    this._loadData();
  }

  handleChangePage(e) {
    this.page = e as number;
    this._loadData();
  }

  handleViewFile(row) {
    this.modal.open(row);
  }

  handleGoToEditPage(row) {
    this._routerService.navigate(['/digitized-records/edit', row.id]);
  }

  handleOpenDeleteModal(row) {
    this.confirmModal.open(row.id);
  }

  handleSubmitDelete(id) {
    this._serviceDigitizedRecordsService.delete(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(result.message);
          this.confirmModal.close();
          this._loadData();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  handleGoToCreatePage() {
    this._routerService.navigate(['/digitized-records/create'], {
      queryParams: {
        departmentCode: this.departmentCode,
        admstrProcedSectorCode: this.admsProcedSectorCode,
      },
    });
  }

  handleSelectAllCompany() {
    let queryParamsExtends = {
      page: 1,
      docPage: this.page,
      searchKey: '',
      sortOrder: 'asc',
      sortBy: 'id',
      businessCode: '',
      typeCode: 'file',
      objClassCode: '',
      departmentID: this.departmentID,
      admsProcedSectorCode: this.admsProcedSectorCode,
      rowDepartmentCode: this.departmentCode ?? '',
      rowAdmstrProcedSectorCode: this.admsProcedSectorCode ?? '',
    };
    this._routerService.navigate(['/digitized-records/detail'], {
      queryParams: queryParamsExtends,
    });
  }

  handleSelectCompany(row) {
    let queryParamsExtends = {
      page: 1,
      docPage: this.page,
      searchKey: '',
      sortOrder: 'asc',
      sortBy: 'id',
      businessCode: row.businessCode.trim(),
      typeCode: 'file',
      objClassCode: row?.objClass?.code ? row.objClass.code : '',
      departmentID: this.departmentID,
      admsProcedSectorCode: this.admsProcedSectorCode,
      rowDepartmentCode: row?.department?.code ? row.department.code : '',
      rowAdmstrProcedSectorCode: row?.admstrProcedSector?.code
        ? row.admstrProcedSector.code
        : '',
    };
    if (row?.objClass?.subCode)
      queryParamsExtends['objClassSubCode'] = row.objClass.subCode;
    this._routerService.navigate(['/digitized-records/detail'], {
      queryParams: queryParamsExtends,
    });
  }

  //#endregion

  //#region Data

  private _loadLayerList() {
    this._layerListService
      .getListByFuncCode('FMITDA,FMITDAE', 'asc', 'name', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listLayers = result.data as LayerListModel[];
            for (let layer of this.listLayers) {
              if (!this.checkPermission(layer, this._permissionViewType))
                this.listLayers = Basic.removeData(this.listLayers, layer);
            }
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  private _loadListBaseEnt() {
    this._mainService
      .getListBaseEnt(this.objClass?.code ?? '', this.objClass?.subCode ?? '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listBaseEnt = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  private _loadListObjField() {
    this._layerListService.getLayerFields('PBOldDocFile', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
          this.listObjField = this.listObjField.filter(
            (objField) =>
              !this._notShowingFields?.includes(objField?.code?.toLowerCase())
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  private _loadData() {
    this._serviceDigitizedRecordsService
      .getDataV2(
        this.page,
        this.sortBy,
        this.sort,
        this.searchKey,
        this.objClass?.code ?? '',
        this.baseEnt?.code ?? ''
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.changeUrl();
            if (data.content) {
              this.listData = data.content as DataOld[];
            }
            this.totalDocs = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      docPage: this.page,
      sortOrder: this.sort,
      sortBy: this.sortBy,
      objClassCode: this.objClass?.code,
      objSubClassCode: this.objClass?.subCode,
      businessCode: this.baseEnt?.code,
    });
  }

  checkData(data) {
    let dataFilter = data.filter((res) => {
      if (res.businessCode && res.businessName) {
        return res;
      }
    });
    this.listData = dataFilter;
    this.totalDocs = this.listData.length;
    this.dataTableFilter = dataFilter;
  }

  renderDisplayValue(objField, data) {
    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return data?.name;
    }

    return this._basicService.renderDisplayValue(dataType, data);
  }

  //#endregion
}
