import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MainService } from '@app/core/services/main/main.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import {
  ObjClassV2Model,
  ObjFieldDynModel,
} from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { FuncModuleModel } from '../../shared/models/permission.model';
import { tap } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { AutoFormProcessDynamic } from '@app/core/lib/auto-form-process-dynamic';
import { ObjField } from '@app/pages/report-form/shared/models/bp.model';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  readonly PARENT_MENU = '/system-management/dynamic-config';

  //#endregion

  //#region Variable

  private _notShowingEditorFields: string[] =
    PopupConfig.notShowingEditorDynamicFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  showingData: any;
  _returnData: object = {};
  dataId: string;
  listObjField: ObjFieldDynModel[] = [];

  // format lớp + doanh nghiệp được chọn
  funcModule: FuncModuleModel;
  objClass: ObjClassV2Model;

  searchKey: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _dynamicService: DynamicService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
    this._activatedRoute.queryParams.subscribe((data) => {
      if (data?.funcModuleCode) {
        this.funcModule = {
          code: data?.funcModuleCode,
        } as FuncModuleModel;
      }

      if (data?.objClassCode) {
        this.objClass = {
          code: data?.objClassCode,
          subCode: data?.objSubClassCode ?? '',
        } as ObjClassV2Model;
      }
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit() {
    this._loadFullData();
  }

  //#endregion

  //#region Event

  handleBack() {
    this.back();
  }

  handleSubmit() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = this.getFormData();
      if (!this.dataId) this._create(data);
      else this._update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  //#endregion

  //#region Data

  private _loadFullData() {
    const loadListObjField$ = this._loadListObjField();
    const loadData$ = this._loadData();
    const listLoadFullData$ = [loadListObjField$, loadData$].filter(Boolean);
    combineLatest(listLoadFullData$).subscribe(
      (rs) => {
        this.formatObjectData();
        this.filterNotInputFields();
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _loadListObjField() {
    if (!this.objClass?.code || !this.funcModule?.code) return;

    return this._dynamicService
      .getListObjectField(
        'seqNum',
        'asc',
        this.objClass?.code,
        this.objClass?.subCode ?? '',
        this.funcModule?.code
      )
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjField = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadData() {
    if (!this.dataId || !this.objClass?.code || !this.funcModule?.code) return;

    return this._dynamicService
      .getObjectById(
        this.dataId,
        this.objClass?.code,
        this.objClass?.subCode ?? '',
        this.funcModule?.code
      )
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.showingData = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _create(data) {
    if (!this.objClass?.code || !this.funcModule?.code || !data) return;

    this._dynamicService
      .createObject(
        this.objClass?.code,
        this.objClass?.subCode ?? '',
        this.funcModule?.code,
        data
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(
              this._translateService.instant('global_create_success')
            );
            this.back();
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

  private _update(id, data) {
    if (!id || !this.objClass?.code || !this.funcModule?.code || !data) return;

    this._dynamicService
      .updateObject(
        id,
        this.objClass?.code,
        this.objClass?.subCode ?? '',
        this.funcModule?.code,
        data
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(
              this._translateService.instant('global_update_success')
            );
            this.back();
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

  back() {
    this._basicService.backToPreviousPage(this.PARENT_MENU);
  }

  formatObjectData() {
    if (!this.showingData) return;

    this.listObjField.forEach((objField) => {
      const extra = objField.extra;
      if (!extra) return;

      const extraObj = JSON.parse(extra);
      const code = objField.code;
      const value = {
        code: this.showingData?.[extraObj?.code],
        name: this.showingData?.[extraObj?.name],
      };
      this.showingData[code] = value;
    });
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcessDynamic.FormatToShowing(
      this.showingData,
      !this.dataId,
      this.listObjField,
      this._notShowingEditorFields,
      true
    );
  }

  getFormData() {
    const data = AutoFormProcessDynamic.ProcessingDataToObjectDynamic(
      this._returnData
    );
    return data;
  }

  //#endregion
}
