import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import {
  ApiReturnModel,
  ListPagingModel,
  ChangeURLModel,
} from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PlanService } from '../../shared/services/plan.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel, ObjTypeModel } from '@app/shared/models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { BPService } from '@app/pages/system-management/business-process-config/shared/services/bp.service';
import { AdmstrProcedSectorModel } from '@app/pages/system-management/business-process-config/shared/models/bp.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import '../../../../core/extensions/string-extension';
import { forkJoin } from 'rxjs';
import { InspectionType } from '@app/shared/enums/inspection-type.enum';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnInit {
  //#region Input, Output

  @ViewChild('selectboxInspectionField')
  _selectboxInspectionField: SelectboxWSearchComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  readonly PERMISSION_VIEW_TYPE: PermissionType = PermissionType.view;
  readonly PERMISSION_UPDATE_TYPE: PermissionType = PermissionType.update;
  readonly PERMISSION_CREATE_TYPE: PermissionType = PermissionType.create;
  readonly PERMISSION_DELETE_TYPE: PermissionType = PermissionType.delete;
  readonly INSPECTION_TYPE_SPECIALIZATION: InspectionType =
    InspectionType.SPECIALIZATION;
  readonly INSPECTION_TYPE_ADMINISTRATIVE: InspectionType =
    InspectionType.ADMINISTRATIVE;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  planCode: string = '';
  code: string = 'InspectionV2';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  objTypes: ObjTypeModel[] = [];
  hiddenObjFields: string[] = [
    'Id',
    'InspectionPlan',
    'Code',
    'InspectionType',
    'ImplementAgency',
    'CoordinateAgency',
    'Note',
    'CreatedAt',
    'UpdatedAt',
    'Status',
    'StatusUpdAt',
    'SpecializationTargets',
    'AdministrativeTargets',
  ];

  showingData: any[] = [];
  totalData: number = null;
  isShowLoading: boolean = false;

  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'desc';
  sortBy: string = 'start';

  //delete modal
  title: string;
  subTitle: string;
  modalType: string;

  selectedField: any = {};
  selectedType: any = {};
  tabCode: string;
  fieldsList: AdmstrProcedSectorModel[] = [];
  inspectionFieldList: any[] = [];

  currentObjClass: ObjClassModel = new ObjClassModel();

  //#endregion

  //#region Constructor

  constructor(
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _translateService: TranslateService,
    private _userPermService: UserPermissionService,
    private _basicService: BasicService,
    private _planService: PlanService,
    private _mainService: MainService,
    private _bpService: BPService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'start';
      this.selectedField = {
        code: data.objClassCode ? data.objClassCode : '',
      };
      this.tabCode = data.tabCode ? data.tabCode : '';
    });
    this._activatedRoute.params.subscribe((params) => {
      this.planCode = params.code;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    forkJoin(
      this._mainService.getObjClassByCodeAndSubCode(this.code, this.subCode),

      this._planService.getListInspectionFieldV2('name', 'asc', '', ''),

      this._bpService.listAdmstrProcedSectors(''),
      this._mainService.getListObjFields(this.code, this.subCode, ''),
      this._mainService.getListObjTypesByObjClass('InspectionTypeV2', '')
    ).subscribe(
      (responses) => {
        const objClass = responses[0];
        this._loadObjClassData(objClass);

        const inspectionFieldList = responses[1];
        this._loadInspectionFieldListData(inspectionFieldList);

        const field = responses[2];
        this._loadFields(field);

        const objField = responses[3];
        this._loadObjFields(objField);

        const objType = responses[4];
        this._loadObjTypes(objType);

        this._loadData();
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Data

  private _loadObjClassData(rs) {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.currentObjClass = result.data[0] as ObjClassModel;
    } else {
      if (!this._authService.checkInvalidResponse(result))
        this._toastService.error(result.message);
    }
  }

  private _loadInspectionFieldListData(rs) {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.inspectionFieldList = result.data;
      const allItem = {
        code: '',
        codeOnDb: '',
        funcModuleCode: '',
        hasPerm: 1,
        hasShape: 0,
        iconUrl: '',
        id: '',
        layerUrl: '',
        name: 'Tất cả lĩnh vực',
        nameEn: '',
        subCode: '',
      };
      this.inspectionFieldList.unshift(allItem);
      this.selectedField =
        this.inspectionFieldList.find(
          (inspectionField) => inspectionField.code === this.selectedField?.code
        ) ?? allItem;
    } else {
      if (!this._authService.checkInvalidResponse(result))
        this._toastService.error(result.message);
    }
  }

  private _loadData() {
    let extendUrl = '';
    if (this.planCode) extendUrl += `&inspectionPlanCode=${this.planCode}`;
    if (this.selectedType.code) {
      extendUrl += `&inspectionTypeCode=${this.selectedType.code}`;
      if (
        this.selectedType.code === this.INSPECTION_TYPE_SPECIALIZATION &&
        this.selectedField.code
      ) {
        extendUrl += `&fieldsCode=${this.selectedField.code}`;
      }
    }

    this.isShowLoading = true;
    this._planService
      .getListPagingInspectionV2(
        this.page,
        this.pageSize,
        this.sort,
        this.sortBy,
        this.searchKey,
        extendUrl
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.changeUrl();
            const data = result.data as ListPagingModel;
            this.totalData = data.totalElements;
            this.showingData = data.content;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this._toastService.error(error.message);
        }
      );
  }

  private _loadObjFields(rs) {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.objFields = result.data;
      this.objFields = this.objFields.filter(
        (objField) => !this.hiddenObjFields.includes(objField.code)
      );
    } else {
      if (!this._authService.checkInvalidResponse(result))
        this._toastService.error(result.message);
    }
  }

  private _loadObjTypes(rs) {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.objTypes = result.data;
      this.selectedType =
        result.data.find((element) => element.code === this.tabCode) ??
        result.data[0];
    } else {
      if (!this._authService.checkInvalidResponse(result))
        this._toastService.error(result.message);
    }
  }

  private _loadFields(rs) {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.fieldsList = result.data;
      let data = {
        code: '',
        name: this._translateService.instant(
          'inspection-plan-selectbox_field_title'
        ),
        lgspId: '',
        syncStatus: '',
        syncDate: '',
        id: '',
      } as AdmstrProcedSectorModel;
      this.fieldsList.unshift(data);
    } else {
      if (!this._authService.checkInvalidResponse(result))
        this._toastService.error(result.message);
    }
  }

  private _submitDelete(id) {
    this._planService.deleteInspectionV2(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-list-delete-success')
          );
          this._loadData();
          this._deleteModal.close();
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

  //#region Event

  handleChangeTab($event) {
    const tabCode = $event.nextId;
    if (!tabCode) return;
    this.page = 1;
    this.selectedType = this.objTypes.find(
      (objType) => objType.code === tabCode
    );
    this._loadData();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = decodeURIComponent($event.search_string);
    this._loadData();
  }

  handleGoToCreatePage() {
    this._routerService.navigate(
      [`inspection-v2/plan/list/${this.planCode}/create`],
      {
        queryParams: {
          inspectionType: this.selectedType.code,
        },
      }
    );
  }

  handleGoToObjectPage(data: any) {
    this._routerService.navigate(
      [`inspection-v2/plan/list/${this.planCode}/object`, data.id],
      {
        queryParams: {
          inspectionType: data.inspectionType?.code,
        },
      }
    );
  }

  handleGoToDetailPage(data: any) {
    this._routerService.navigate(
      [`inspection-v2/plan/list/${this.planCode}/detail`, data.id],
      {
        queryParams: {},
      }
    );
  }

  handleGoToEditPage(data: any) {
    this._routerService.navigate(
      [`inspection-v2/plan/list/${this.planCode}/update`, data.id],
      {
        queryParams: {},
      }
    );
  }

  handleOpenDeleteModal(data: any) {
    this.title = 'inspection-list-delete_title';
    this.subTitle = 'inspection-list-delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(data.id);
  }

  handleSubmitDelete($event) {
    const id = $event;
    if (!id) return;
    this._submitDelete(id);
  }

  handleSelectField($event) {
    this.selectedField = $event.data;
    this._loadData();
  }

  handleBack() {
    this._basicService.backToPreviousPage(`inspection-v2/plan`);
  }

  //#endregion

  //#region Method

  filterColumnByInspectionType(
    objFields: ObjectFieldModel[],
    inspectionType: string
  ) {
    if (inspectionType !== this.INSPECTION_TYPE_SPECIALIZATION) {
      const result = objFields.filter((objField) => objField.code !== 'Fields');
      return result;
    }
    return objFields;
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [
      {
        key: 'page',
        value: this.page,
      },
      {
        key: 'sort',
        value: this.sort,
      },
      {
        key: 'sortBy',
        value: this.sortBy,
      },
      {
        key: 'searchKey',
        value: this.searchKey,
      },
      {
        key: 'objClassCode',
        value: this.selectedField?.code ?? '',
      },
      {
        key: 'tabCode',
        value: this.selectedType?.code ?? '',
      },
    ] as ChangeURLModel[];
    this._basicService.replaceUrlParamsV2(currentUrl, data);
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  renderDisplayValue(data: any, type: string) {
    if (type === 'DateTime') {
      return Basic.formatDateTime(data);
    }
    if (type === 'Date') {
      return Basic.formatDate(data);
    }
    if (['ObjClass', 'ObjType', 'InspectionField'].includes(type)) {
      return data?.name;
    }
    return data;
  }

  //#endregion
}
