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
import { InspectionPlanModel } from '../../../shared/models/plan.model';
import { PlanService } from '../../../shared/services/plan.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { InspectionType } from '@app/shared/enums/inspection-type.enum';

@Component({
  selector: 'list-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class ListCreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  code: string = 'InspectionV2';
  subCode: string = '';
  inspectionType: string = '';
  objClassData: any = {
    code: '',
    subCode: '',
  };
  objFields: ObjectFieldModel[] = [];

  selectboxFieldTitle: string = 'global_selectbox-title';
  selectboxMultiTargetTitle: string = 'inspection-plan-placeholder_target';

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  _notShowingEditorFields: string[] = [
    'inspectionplan',
    'createdat',
    'updatedat',
    'id',
    'status',
    'statusupdat',
    'code',
  ];

  dataId: string = '';
  planCode: string = '';
  showingData: InspectionPlanModel = new InspectionPlanModel();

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
      this.planCode = params.code;
    });
    this._activatedRoute.queryParams.subscribe((params) => {
      this.objClassData.code = params.objClassCode;
      this.objClassData.subCode = params.objClassSubCode;
      this.inspectionType = params.inspectionType;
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
            this.showingData = new InspectionPlanModel();
            this.filterNotInputFields();
          } else {
            this._loadData(this.dataId);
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
    this._planService.getDetailInspectionV2(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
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
    this._planService.createInspectionV2(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-list-create-success')
          );
          this.handleBack();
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
    this._planService.updateInspectionV2(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('inspection-list-update-success')
          );
          this.handleBack();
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
    this._basicService.backToPreviousPage(
      `inspection-v2/plan/list/${this.planCode}`
    );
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
      data['InspectionPlan'] = { code: this.planCode };
      if (this.isCreatePage) this._create(data);
      else this._update(this.dataId, data);
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastService,
        this._translateService
      );
    }
  }

  //#endregion

  //#region Method

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
    } else {
      this.isCreatePage = true;
    }
    this._loadObjFields();
  }

  filterNotInputFields() {
    if ((this.inspectionType && this.isCreatePage) || !this.isCreatePage) {
      const objField = this.objFields.find(
        (objField) => objField.code === 'InspectionType'
      );
      if (objField) objField.preventEdit = 1;
    }

    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      this._notShowingEditorFields
    );

    if (this.isCreatePage) {
      this._returnData['InspectionType'].value = this.inspectionType;
    }
  }

  filterNotInputFieldsByInspectionType() {
    if (
      this._returnData['InspectionType']?.value !==
        InspectionType.SPECIALIZATION &&
      this._returnData['Fields']
    ) {
      const filtered = Object.keys(this._returnData)
        .filter((key) => !key.includes('Fields'))
        .reduce((obj, key) => {
          obj[key] = this._returnData[key];
          return obj;
        }, {});
      return filtered;
    }

    if (
      this._returnData['InspectionType']?.value ===
        InspectionType.SPECIALIZATION &&
      !this._returnData['Fields']
    ) {
      const returnData = AutoFormProcess.FormatToShowing(
        this.showingData,
        this.isCreatePage,
        this.objFields,
        this._notShowingEditorFields
      );
      this._returnData['Fields'] = returnData['Fields'];
      return this._returnData;
    }

    return this._returnData;
  }

  //#endregion
}
