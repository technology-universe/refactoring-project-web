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
import { PlanService } from '../../../shared/services/plan.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel, ObjTypeModel } from '@app/shared/models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import '../../../../../core/extensions/string-extension';
import { forkJoin } from 'rxjs';
import { InspectionType } from '@app/shared/enums/inspection-type.enum';
import { CriteriaConfigService } from '@app/pages/system-management/shared/services/criteria-config.service';

@Component({
  selector: 'app-object',
  templateUrl: './object.component.html',
  styleUrls: ['./object.component.scss'],
})
export class ObjectComponent implements OnInit {
  //#region Input, Output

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
  dataId: string = '';
  planCode: string = '';
  code: string = '';
  subCode: string = '';
  objClassCode: string = '';
  objClassSubCode: string = '';
  objFields: ObjectFieldModel[] = [];
  hiddenObjFields: string[] = ['Id', 'CreatedAt', 'UpdatedAt', 'ObjClass'];

  detailInspection: any;
  inspectionType: string;
  showingData: any[] = [];
  selectedData: any[] = [];
  totalData: number = null;
  isChanged: boolean = false;
  isShowLoading: boolean = false;
  isSaving: boolean = false;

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

  currentObjClass: ObjClassModel = new ObjClassModel();

  criteriasList: any[] = []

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
    private _criteriaConfigService: CriteriaConfigService
  ) {
    this._activatedRoute.queryParams.subscribe((params) => {
      this.page = params.page ? parseInt(params.page) : 1;
      this.searchKey = params.searchKey ? params.searchKey : '';
      this.sort = params.sort ? params.sort : 'desc';
      this.sortBy = params.sortBy ? params.sortBy : 'start';
      this.inspectionType = params.inspectionType ? params.inspectionType : '';
      this.code =
        params.inspectionType === InspectionType.ADMINISTRATIVE
          ? 'InspAdmObject'
          : 'InsSpecObject';
    });
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
      this.planCode = params.code;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    
    forkJoin(
      this._mainService.getObjClassByCodeAndSubCode(this.code, this.subCode),
      this._mainService.getListObjFields(this.code, this.subCode, ''),
      this._planService.getDetailInspectionV2(this.dataId)
    ).subscribe(
      (responses) => {
        this._loadCriterias();

        const objClass = responses[0];
        this._loadObjClassData(objClass);

        const objField = responses[1];
        this._loadObjFields(objField);

        const detailInspectionObject = responses[2];
        this._loadDetailInspection(detailInspectionObject);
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

  private _loadDetailInspection(rs) {
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.detailInspection = result.data;
      console.log({detailInspection: this.detailInspection})
      if (this.inspectionType === InspectionType.SPECIALIZATION) {
        this.selectedData = this.detailInspection.specializationTargets;
      } else if (this.inspectionType === InspectionType.ADMINISTRATIVE) {
        this.selectedData = this.detailInspection.administrativeTargets;
      }
    } else {
      if (!this._authService.checkInvalidResponse(result))
        this._toastService.error(result.message);
    }
  }

  private _loadData() {
    let extendUrl = '';
    if (this.detailInspection?.fields) {
      extendUrl += `&fieldsCode=${this.detailInspection.fields.code}`;
    }

    this.isShowLoading = true;

    let apiService;

    if (this.inspectionType === InspectionType.SPECIALIZATION) {
      apiService =
        this._planService.getListPagingInspectionSpecializationObjectV2(
          this.page,
          this.pageSize,
          this.sort,
          this.sortBy,
          this.searchKey,
          extendUrl
        );
    } else if (this.inspectionType === InspectionType.ADMINISTRATIVE) {
      apiService =
        this._planService.getListPagingInspectionAdministrativeObjectV2(
          this.page,
          this.pageSize,
          this.sort,
          this.sortBy,
          this.searchKey,
          extendUrl
        );
    }

    apiService?.subscribe(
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

  private _loadCriterias () {
      this._criteriaConfigService.getListObjTypeByCriteria('InspectionCriteria', '', 'asc', 'name')
      .subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.criteriasList = result.data;
          this.criteriasList.unshift({ id: 0, name: 'Tất cả tiêu chí' })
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

  private _submitUpdate(id, data) {
    this._planService.updateInspectionV2(id, data).subscribe(
      (rs) => {
        this.isSaving = false;
        this.isChanged = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-object-update-success')
          );
          this._planService
            .getDetailInspectionV2(this.dataId)
            .subscribe((rs) => {
              this._loadDetailInspection(rs);
              this._loadData();
            });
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

  private _submitDelete(id) {
    let apiService;

    if (this.inspectionType === InspectionType.SPECIALIZATION) {
      apiService = this._planService.deleteInspectionSpecializationObjectV2(id);
    } else if (this.inspectionType === InspectionType.ADMINISTRATIVE) {
      apiService = this._planService.deleteInspectionAdministrativeObjectV2(id);
    }

    apiService?.subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-object-delete-success')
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

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = decodeURIComponent($event.search_string);
    this._loadData();
  }

  handleSave($event) {
    this.isSaving = true;
    if (this.inspectionType === InspectionType.SPECIALIZATION) {
      this.detailInspection.specializationTargets = this.selectedData;
    } else if (this.inspectionType === InspectionType.ADMINISTRATIVE) {
      this.detailInspection.administrativeTargets = this.selectedData;
    }
    this._submitUpdate(this.dataId, this.detailInspection);
  }

  handleGoToCreatePage() {
    this._routerService.navigate(
      [`inspection-v2/plan/list/${this.planCode}/object/${this.dataId}/create`],
      {
        queryParams: {
          inspectionType: this.inspectionType,
          inspectionFieldCode: this.detailInspection?.fields?.code ?? '',
        },
      }
    );
  }

  handleGoToDetailPage(data) {
    this._routerService.navigate(
      [
        `inspection-v2/plan/list/${this.planCode}/object/${this.dataId}/detail`,
        data.id,
      ],
      {
        queryParams: {
          inspectionType: this.inspectionType,
          objClassCode: this.detailInspection?.fields?.code ?? '',
          objClassSubCode: this.detailInspection?.fields?.subCode ?? '',
        },
      }
    );
  }

  handleGoToEditPage(data) {
    this._routerService.navigate(
      [
        `inspection-v2/plan/list/${this.planCode}/object/${this.dataId}/update`,
        data.id,
      ],
      {
        queryParams: {
          inspectionType: this.inspectionType,
          objClassCode: this.detailInspection?.fields?.code ?? '',
          objClassSubCode: this.detailInspection?.fields?.subCode ?? '',
        },
      }
    );
  }

  handleOpenDeleteModal(data) {
    this.title = 'inspection-object-delete_title';
    this.subTitle = 'inspection-object-delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(data.id);
  }

  handleSubmitDelete($event) {
    const id = $event;
    if (!id) return;
    this._submitDelete(id);
  }

  handleBack() {
    this._basicService.backToPreviousPage(
      `inspection-v2/plan/list/${this.planCode}`
    );
  }

  handleCheck(data, isChecked) {
    this.isChanged = true;
    if (isChecked) {
      this.selectedData.push(data);
    } else {
      this.selectedData = this.selectedData.filter(
        (selectedItem) => selectedItem.id !== data.id
      );
    }
  }

  handleCheckAll(isChecked) {
    this.isChanged = true;
    if (isChecked) {
      this.selectedData = this.showingData;
    } else {
      this.selectedData = [];
    }
  }


  handleChangeCriteria($event) {
    if ($event.id == 0) this._loadData();
    else {
      let extendUrl = '';
      if (this.detailInspection?.fields) {
        extendUrl += `&fieldsCode=${this.detailInspection.fields.code}&year=${this.detailInspection?.inspectionPlan?.year?.code}&criteriaCode=${$event.data.code}`;
      }
  
      this.isShowLoading = true;
      this._planService.getListPagingInspectionSpecializationObjectV2(
        this.page,
        this.pageSize,
        this.sort,
        this.sortBy,
        this.searchKey,
        extendUrl
      ).subscribe(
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
    
  }
  //#endregion

  //#region Method

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  isCheckedAll() {
    const result =
      this.selectedData?.length > 0 &&
      this.showingData.every((showingItem) =>
        this.selectedData.some(
          (selectedItem) => showingItem.code === selectedItem.code
        )
      );
    return result;
  }

  isChecked(data) {
    const id = data.id;
    if (!id) return;

    return this.selectedData.find((element) => element.id === id);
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
        key: 'inspectionType',
        value: this.inspectionType,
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
    if (['ObjClass', 'ObjType', 'District', 'Ward'].includes(type)) {
      return data?.name;
    }
    return data;
  }

  //#endregion
}
