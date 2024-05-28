import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { MainService } from '@core/services/main/main.service';
import { PlanService } from '../../../../shared/services/plan.service';
import { BaseEntModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { InspectionType } from '@app/shared/enums/inspection-type.enum';

@Component({
  selector: 'object-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class ObjectCreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  readonly INSPECTION_TYPE = InspectionType;

  //#endregion

  //#region Variable

  code: string = 'InsSpecObject';
  subCode: string = '';
  inspectionField: any = {
    code: ''
  }
  objFields: ObjectFieldModel[] = [];

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  _notShowingEditorFields: string[] = [
    'objclass',
    'createdat',
    'updatedat',
    'id',
    'status',
    'statusupdat',
  ];

  dataId: string = '';
  objectId: string = '';
  planCode: string = '';
  inspectionType: string = '';
  showingData: any;

  baseEntDetail: BaseEntModel

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _planService: PlanService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
      this.objectId = params.objectId;
      this.planCode = params.code;
    });
    this._activatedRoute.queryParams.subscribe((params) => {
      this.inspectionType = params.inspectionType;
      this.inspectionField.code = params.inspectionFieldCode;
      this.code =
        params.inspectionType === InspectionType.ADMINISTRATIVE
          ? 'InspAdmObject'
          : 'InsSpecObject';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.checkPageType();
  }

  //#endregion

  //#region Data

  private _loadObjFields() {
    this._mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          if (this.isCreatePage) {
            this.filterNotInputFields();
          } else {
            this._loadData(this.objectId);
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

  private _loadData(id: string) {
    let service;
    if (this.inspectionType === InspectionType.SPECIALIZATION) {
      service = this._planService.getDetailInspectionSpecializationObjectV2(id);
    } else if (this.inspectionType === InspectionType.ADMINISTRATIVE) {
      service = this._planService.getDetailInspectionAdministrativeObjectV2(id);
    }
    service?.subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          console.log({showingData: this.showingData})
          this.filterNotInputFields();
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

  private _create(data) {
    let service;
    if (this.inspectionType === InspectionType.SPECIALIZATION) {
      service = this._planService.createInspectionSpecializationObjectV2(data);
    } else if (this.inspectionType === InspectionType.ADMINISTRATIVE) {
      service = this._planService.createInspectionAdministrativeObjectV2(data);
    }
    service?.subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-list-create-success')
          );
          this.back();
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

  private _update(id: string, data) {
    let service;
    if (this.inspectionType === InspectionType.SPECIALIZATION) {
      service = this._planService.updateInspectionSpecializationObjectV2(
        id,
        data
      );
    } else if (this.inspectionType === InspectionType.ADMINISTRATIVE) {
      service = this._planService.updateInspectionAdministrativeObjectV2(
        id,
        data
      );
    }
    service?.subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-list-update-success')
          );
          this.back();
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

  handleBack() {
    this.back();
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleSubmit() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      if (this.inspectionField?.code) {
        data['InspectionField'] = this.inspectionField;
      }
      if (this.isCreatePage) this._create(data);
      else this._update(this.objectId, data);
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  private _isNullOrEmpty = function(value) {
    return !(typeof value === "string" && value.length > 0);
  }

  handleSyncData() {
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    if (this._isNullOrEmpty(data['BusinessCode'])) {
      this._toastService.error(
        this._translateService
          .instant('inspection-object-sync-data-required')
      );
    } else {
      this._getBaseEntByBusinessCode(data['BusinessCode'])
    }
  }

  private _getBaseEntByBusinessCode(businessCode) {
    this._mainService.getBaseEntByBusinessCode(businessCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.baseEntDetail = result.data as BaseEntModel
          if (this.baseEntDetail.id) {
            this._syncData()
          } else {
            this._toastService.error(
              this._translateService.instant('global_not-found')
            );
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

  private _syncData() {
    let districtCode;
    for (const [key, value] of Object.entries(this._returnData)) { 
      Object.keys(this.baseEntDetail).forEach(function(keyObj, index) {
        if (key.toLowerCase() === keyObj.toLowerCase()) value.value = this.baseEntDetail[keyObj];
        if (key.toLowerCase() === keyObj.toLowerCase() && (keyObj.toLowerCase() === "district" || keyObj.toLowerCase() === "ward")) {
          value.value = this.baseEntDetail[keyObj].code;
        }
      }.bind(this));
    }
    this._toastService.success(this._translateService.instant("popup-editor-sync_enterprise_DPI_success"));
  }
  //#endregion

  //#region Method

  back() {
    this._basicService.backToPreviousPage(
      `/inspection-v2/plan/list/${this.planCode}/object/${this.dataId}?inspectionType=${this.inspectionType}`
    );
  }

  checkPageType() {
    if (this.objectId) {
      this.isCreatePage = false;
    } else {
      this.isCreatePage = true;
    }
    this._loadObjFields();
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      this._notShowingEditorFields
    );
  }

  //#endregion
}
