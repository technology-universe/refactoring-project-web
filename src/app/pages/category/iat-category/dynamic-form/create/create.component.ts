import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormProcessDynamic } from '@app/core/lib/auto-form-process-dynamic';
import { BasicService } from '@app/core/services/basic/basic.service';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { MainService } from '@app/core/services/main/main.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  // private readonly _PARENT_MENU = 'category-dynamic/industry-and-trade/dyn';
  private readonly _PARENT_MENU = 'category/industry-and-trade/dyn';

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
  funcModuleCode: string = FuncModuleCode.FMITCA;
  objClassCode: string;
  objClassSubCode: string = '';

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
      this.objClassCode = params.code;
      this.dataId = params.id;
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
    if (!this.objClassCode || !this.funcModuleCode) return;

    return this._dynamicService
      .getListObjectField(
        'seqNum',
        'asc',
        this.objClassCode,
        this.objClassSubCode,
        this.funcModuleCode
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
    if (!this.dataId || !this.objClassCode || !this.funcModuleCode) return;

    return this._dynamicService
      .getObjectById(
        this.dataId,
        this.objClassCode,
        this.objClassSubCode,
        this.funcModuleCode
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
    if (!this.objClassCode || !this.funcModuleCode || !data) return;

    this._dynamicService
      .createObject(
        this.objClassCode,
        this.objClassSubCode,
        this.funcModuleCode,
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
    if (!id || !this.objClassCode || !this.funcModuleCode || !data) return;

    this._dynamicService
      .updateObject(
        id,
        this.objClassCode,
        this.objClassSubCode,
        this.funcModuleCode,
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
    this._basicService.backToPreviousPage(
      this._PARENT_MENU + '/' + this.objClassCode
    );
  }

  formatObjectData() {
    if (this._basicService.isActiveForDynamic() && !this.showingData) return;
    this._basicService.convertViewDataToEditData(
      this.showingData,
      this.listObjField
    );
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
