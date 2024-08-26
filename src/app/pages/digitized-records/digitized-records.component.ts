import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import {
  ApiReturnModel,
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
import {
  LayerGroupModel,
  LayerListModel,
} from '@shared/models/layerlist.model';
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
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { StatusType } from '@app/shared/enums/status.type.enum';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { ProvinceCode } from '@app/shared/enums/province-code.enum';
import { environment } from '@env/environment';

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

  //#endregion

  //#region Constant

  private readonly ALL_OBJECT_CLASS: LayerListModel = {
    code: '',
    name: '--- Tất cả ---',
  } as LayerListModel;

  private readonly ALL_BASE_ENT: BaseEntModel = {
    code: '',
    name: '--- Tất cả ---',
  } as BaseEntModel;

  //#endregion

  //#region Variable

  private _notShowingFields: string[] =
    PopupConfig.notShowingDigitizedRecordFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  tabId: string = 'main';
  type: string;
  department: department[] = [];
  admstrProcedSector: any[] = [];
  totalDocs: number = 0;
  totalSubDocs: number = 0;
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  departmentID: string = '';
  departmentCode: string = '';
  queryParam: string;
  sort: string = 'desc';
  sortBy: string = 'issuedDate';
  typeCode: string = '';
  searchInput: string = '';
  admsProcedSectorCode: string = '';
  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';

  listData: DataOld[] = [];
  listSubData: DataOld[] = [];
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
  objClassCode: string;
  objSubClassCode: string;
  businessCode: string;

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
    private _mainService: MainService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.docPage ? parseInt(data.docPage) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sortOrder ? data.sortOrder : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'id';

      this.objClassCode = data?.objClassCode ?? '';
      this.objSubClassCode = data?.objSubClassCode ?? '';
      this.businessCode = data?.businessCode ?? '';

      this.changeUrl();
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadData();
    environment.PROVINCE_CODE === ProvinceCode.STG
      ? this._loadDataByGroup()
      : this._loadLayerList();
    this._loadListObjField();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData();
  }

  handleChangeLayerSearchbox($event: any) {
    this.page = 1;
    this.layerId = $event.id;
    this.objClass = $event?.data;
    this.objClassCode = $event?.data?.code;
    this.baseEnt = null;
    this.businessCode = null;
    this.loadData();
    this._loadListBaseEnt();
  }

  handleChangeBaseEntSearchbox($event) {
    this.page = 1;
    this.baseEnt = $event?.data ?? '';
    this.businessCode = $event?.data?.code;
    this.loadData();
  }

  handleChangePage(e) {
    this.page = e as number;
    this.loadData();
  }

  handleViewFile(row) {
    this.modal.open(row);
  }

  handleGoToDetailPage(row) {
    this._routerService.navigate(['/digitized-records/detail', row.id]);
  }

  handleGoToEditPage(row) {
    this._routerService.navigate(['/digitized-records/edit', row.id]);
  }

  handleOpenDeleteModal(row) {
    this.confirmModal.open(row.id);
  }

  handleSubmitDelete(id) {
    if (!id) return;
    this._delete(id);
  }

  handleGoToCreatePage() {
    this._routerService.navigate(['/digitized-records/create'], {
      queryParams: {
        objClassCode: this.objClassCode,
        businessCode: this.businessCode,
      },
    });
  }

  handleChangeTab($event) {
    this.tabId = $event.nextId;
    this.page = 1;
    this.loadData();
  }

  //#endregion

  //#region Data

  private _loadDataByGroup() {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const code = '';
    const subCode = '';
    const modelType = ModelType.Static;

    this._dynamicByAreaService
      .getListObjectClassByGroup(
        sortBy,
        sortOrder,
        code,
        subCode,
        'FMITDA,FMITDAE',
        modelType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            let layerGroupData = result.data as LayerGroupModel[];
            layerGroupData.sort((g1, g2) =>
              g1.seqNum > g2.seqNum ? 1 : g1.seqNum < g2.seqNum ? -1 : 0
            );
            layerGroupData = layerGroupData.filter(
              (layerGroup) =>
                layerGroup.show === undefined || layerGroup.show === '1'
            );
            for (const group of layerGroupData) {
              group.childrend = group.childrend.filter(
                (layer) => layer?.status?.code === StatusType.Show
              );
              group.childrend.sort((g1, g2) =>
                g1.seqNumInGroup > g2.seqNumInGroup
                  ? 1
                  : g1.seqNumInGroup < g2.seqNumInGroup
                  ? -1
                  : 0
              );
            }
            const layers = [].concat.apply(
              [],
              layerGroupData.map((group) => group.childrend)
            );

            this._listLayers = layers.filter(
              (layer) =>
                layer?.tableStatus?.code === TableStatus.CreatedAndUpdated &&
                layer?.status?.code === StatusType.Show
            );

            this.objClass = this._listLayers.find(
              (layer) =>
                (layer.code === this.objClassCode &&
                  layer.subCode === this.objSubClassCode) ||
                layer.code === this.objClassCode
            );

            if (this.objClass) {
              this._loadListBaseEnt();
            } else if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  private _loadLayerList() {
    this._layerListService
      .getListByFuncCode('FMITDA,FMITDAE', 'asc', 'name', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._listLayers = result.data as LayerListModel[];
            for (let layer of this._listLayers) {
              if (!this.checkPermission(layer, this._permissionViewType))
                this._listLayers = Basic.removeData(this._listLayers, layer);
            }

            this.objClass = this._listLayers.find(
              (layer) =>
                (layer.code === this.objClassCode &&
                  layer.subCode === this.objSubClassCode) ||
                layer.code === this.objClassCode
            );

            if (this.objClass) {
              this._loadListBaseEnt();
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
      .getListBaseEnt(this.objClassCode ?? '', this.objSubClassCode ?? '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listBaseEnt = result.data;

            this.baseEnt = this.listBaseEnt.find(
              (baseEnt) => baseEnt.code === this.businessCode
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
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey,
        this.objClassCode ?? '',
        this.businessCode ?? ''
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

  private _loadSubData() {
    const objClassCode =
      this.objClassCode === 'IndustrialCluster' && !this.businessCode
        ? 'IndustrialClusterEnt'
        : '';
    this._serviceDigitizedRecordsService
      .getSubDataV2(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey,
        objClassCode,
        this.baseEnt?.code ?? ''
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.changeUrl();
            if (data.content) {
              this.listSubData = data.content as DataOld[];
            }
            this.totalSubDocs = data.totalElements;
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

  private _delete(id) {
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

  //#endregion

  //#region Method

  loadData() {
    this.tabId =
      this.objClassCode !== 'IndustrialCluster' && this.tabId === 'sub'
        ? 'main'
        : this.tabId;

    if (this.tabId === 'main') {
      this._loadData();
      return;
    }

    if (this.tabId === 'sub') {
      this._loadSubData();
      return;
    }
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    return this._userPermService.checkPermissionForMap(objClass, type);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      docPage: this.page,
      sortOrder: this.sort,
      sortBy: this.sortBy,
      objClassCode: this.objClassCode,
      objSubClassCode: this.objSubClassCode,
      businessCode: this.businessCode,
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

  //#endregion
}
