import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import {
  LayerGroupModel,
  LayerListModel,
} from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { FormControl, FormGroup } from '@angular/forms';
import { BaseEntModel } from '@app/shared/models/main.model';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { Basic } from '@app/core/lib/basic';
import { BusinessEntityService } from '@app/core/services/main/business-entity.service';
import { DatePipe } from '@angular/common';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApproveStatusEnum } from '@app/shared/enums/approve-status.enum';
import { DetailComponent } from './detail/detail.component';
import { ConfirmModalComponent } from './confirm-modal/confirm-modal.component';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'app-approving',
  templateUrl: './approving.component.html',
  styleUrls: ['./approving.component.scss'],
})
export class ApprovingComponent implements OnInit {
  //#region Binding

  @ViewChild(DetailComponent) detailModal: DetailComponent;
  @ViewChild('modal')
  confirmModalComponent: ConfirmModalComponent;
  @ViewChild('modalAll')
  confirmModalAllComponent: ConfirmModalComponent;

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  readonly ApproveStatusEnum = ApproveStatusEnum;
  readonly ListFuncModuleCode = [
    {
      name: 'Phân hệ quản trị quy hoạch Công thương',
      code: FuncModuleCode.FMITDP,
    },
    {
      name: 'Phân hệ quản trị dữ liệu Công Thương',
      code: FuncModuleCode.FMITDA,
    },
    { name: 'Phân hệ bản đồ điện', code: FuncModuleCode.FMELM },
    { name: 'Phân hệ quản trị dữ liệu liên kết', code: FuncModuleCode.FMITDL },
  ];

  //#endregion

  //#region Forms

  today = new Date();
  defaultFromDate = new Date(
    this.today.setFullYear(this.today.getFullYear() - 1)
  );

  filterFormGroup = new FormGroup({
    funcModuleCodes: new FormControl(null),
    layerGroupCodes: new FormControl({ value: null, disabled: true }),
    objClassId: new FormControl(null),
    searchKey: new FormControl(null),
    fromDate: new FormControl(
      new Date(
        this.defaultFromDate.getFullYear(),
        this.defaultFromDate.getMonth() + 1,
        this.defaultFromDate.getDate()
      )
    ),
    toDate: new FormControl(null),
  });

  get funcModuleCodes() {
    return this.filterFormGroup.get('funcModuleCodes');
  }

  get layerGroupCodes() {
    return this.filterFormGroup.get('layerGroupCodes');
  }

  get objClassId() {
    return this.filterFormGroup.get('objClassId');
  }

  get searchKey() {
    return this.filterFormGroup.get('searchKey');
  }

  get fromDate() {
    return this.filterFormGroup.get('fromDate');
  }

  get toDate() {
    return this.filterFormGroup.get('toDate');
  }

  //#endregion

  //#region Variables

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  collapsed: boolean = false;
  layerGroups: LayerGroupModel[] = [];
  layers: LayerListModel[] = [];
  listBaseEnt: BaseEntModel[] = [];
  totalBaseEnt: number = 0;
  baseEntFields: any[] = [];
  pageIndex: number = 1;
  pageSize: number = 10;
  sortOrder: string = 'desc';
  sortBy: string = 'createdAt';
  tabIndex: number = 0;
  customParams: any;
  approveStatusCodes: number = ApproveStatusEnum.Pending;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _documentService: DocumentService,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _dynamicByAreaService: DynamicByAreaService,
    private _businessEntityService: BusinessEntityService,
    private _mainService: MainService,
    private _datePipe: DatePipe
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.pageIndex = data.page ? parseInt(data.page) : 1;
      this.searchKey.setValue(data.searchKey ? data.searchKey : '');
      this.sortOrder = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this._loadLayerGroups();
    this._loadBaseEntFields('DataVariation');
  }

  //#endregion

  //#region Events

  handleChangeTab($event) {
    this.approveStatusCodes =
      $event === 0 ? ApproveStatusEnum.Pending : ApproveStatusEnum.Approved;
    this._loadBaseEnt();
  }

  handleChangeFuncModuleCode() {
    this.objClassId.setValue(null);
    this.layerGroupCodes.setValue(null);
    if (this.funcModuleCodes.value === FuncModuleCode.FMITDA) {
      this.layerGroupCodes.enable();
    } else {
      this._loadLayers();
      this.layerGroupCodes.disable();
    }
  }

  handleChangeLayerGroupCode() {
    this.objClassId.setValue(null);
    this.layers =
      this.layerGroups?.find(
        (layerGroup) =>
          layerGroup.code === this.filterFormGroup.get('layerGroupCodes').value
      )?.children || [];
  }

  handleClearFilter() {
    this.filterFormGroup.reset();
    this.customParams = undefined;
    this._loadBaseEnt();
  }

  handleFilter() {
    this.pageIndex = 1;

    this.customParams = {
      funcModuleCodes: this.funcModuleCodes,
      ...this.filterFormGroup.value,
      fromDate: this.fromDate.value
        ? this._datePipe.transform(this.fromDate.value, 'yyyy-MM-dd')
        : undefined,
      toDate: this.toDate.value
        ? this._datePipe.transform(this.toDate.value, 'yyyy-MM-dd')
        : undefined,
    };

    this._loadBaseEnt();
  }

  handleChangePage($event: number) {
    this._loadBaseEnt();
  }

  handleViewDetail(baseEnt: BaseEntModel) {
    const viewOnly = this.approveStatusCodes === ApproveStatusEnum.Approved;
    this.detailModal?.open(baseEnt, this.baseEntFields, viewOnly);
  }

  handleSubmit($event) {
    this._updateStatus($event);
  }

  handleSubmitAll($event) {
    this._updateStatusAll($event);
  }

  handleOpenConfirmModal(
    baseEnt: BaseEntModel,
    approveStatusCode: ApproveStatusEnum
  ) {
    this.confirmModalComponent.open(baseEnt, approveStatusCode);
  }

  handleOpenConfirmModalAll(approveStatusCode: ApproveStatusEnum) {
    this.confirmModalAllComponent.open(undefined, approveStatusCode);
  }

  //#endregion

  //#region Remote

  private _loadLayerGroups() {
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
        FuncModuleCode.FMITDA,
        modelType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.layerGroups = result.data.map((item: LayerGroupModel) => ({
              ...item,
              code: item.code ?? Basic.uuidGenerator(),
            }));
          } else if (!this._authService.checkInvalidResponse(result)) {
            this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadLayers() {
    const sortBy = 'name';
    const sortOrder = 'asc';

    this._mainService
      .getListObjClass(this.funcModuleCodes.value, sortBy, sortOrder, '')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.layers = result.data;
          } else if (!this._authService.checkInvalidResponse(result)) {
            this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadBaseEntFields(objClassCode) {
    this._documentService.getLayerFields(objClassCode, '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.baseEntFields = result.data.filter(
            (item) => item?.[ObjectFieldShowType.List]
          );

          this.customParams = {
            fromDate: this.fromDate.value
              ? this._datePipe.transform(this.fromDate.value, 'yyyy-MM-dd')
              : undefined,
          };

          this._loadBaseEnt();
        } else if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _loadBaseEnt() {
    this._businessEntityService
      .getListPagingDataVariation(
        this.pageIndex,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        { ...this.customParams, approveStatusCodes: this.approveStatusCodes }
      )
      .subscribe(
        (data) => {
          const result = data as ApiReturnModel;
          if (result.code === 0) {
            this.listBaseEnt = result.data.content;
            this.totalBaseEnt = result.data.totalElements;
          } else if (!this._authService.checkInvalidResponse(result)) {
            this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.changeUrl();
        }
      );
  }

  private _updateStatus(data: any) {
    this._businessEntityService
      .updateBaseEntApproveDataVariationData(data)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(result.message);
            this._loadBaseEnt();
          } else if (!this._authService.checkInvalidResponse(result)) {
            this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _updateStatusAll(data: any) {
    const queryParams = {
      objClassId: this.customParams?.objClassId,
    };
    this._businessEntityService
      .updateBaseEntApproveDataVariationDataAll(data, queryParams)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(result.message);
            this._loadBaseEnt();
          } else if (!this._authService.checkInvalidResponse(result)) {
            this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Operators

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.pageIndex,
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey.value ?? '',
    });
  }

  //#endregion
}
