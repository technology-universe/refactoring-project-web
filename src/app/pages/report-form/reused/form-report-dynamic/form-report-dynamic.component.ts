import { Component, Input, OnInit, ViewChildren } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { FormType } from '@app/shared/enums/form-type.enum';
import { combineLatest } from 'rxjs';
import { TableTypeSectionComponent } from './table-type-section/table-type-section.component';
import { FormTypeSectionComponent } from './form-type-section/form-type-section.component';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { TranslateService } from '@ngx-translate/core';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'app-form-report-dynamic',
  templateUrl: './form-report-dynamic.component.html',
  styleUrls: ['./form-report-dynamic.component.scss'],
})
export class FormReportDynamicComponent implements OnInit {
  //#region Input, Output

  @ViewChildren(FormTypeSectionComponent)
  formTypeSectionComponents: FormTypeSectionComponent[];

  @Input() isView: boolean = true;
  @Input() disabled: boolean = true;
  @Input() reportForm;
  @Input() set reportTemplate(value) {
    this._reportTemplate = value;

    const objClassCodes = value?.reportFormType?.objclassITDCode?.split(';');
    const loadObjClassApis = objClassCodes?.map((objClassCode) =>
      this._loadObjClass(objClassCode)
    );
    if (!loadObjClassApis?.length) return;

    combineLatest(loadObjClassApis).subscribe(
      (responses) => {
        this.objClasses = responses
          .filter((response) => {
            const result = response as ApiReturnModel;
            if (result.code == 0) {
              return result.data?.[0] as ObjClassModel;
            }
            return false;
          })
          .map((response) => {
            const result = response as ApiReturnModel;
            return result.data?.[0] as ObjClassModel;
          });
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }
  get reportTemplate() {
    return this._reportTemplate;
  }

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = '';
  readonly FORM_TYPE = FormType;

  //#endregion

  //#region Variable

  private _reportTemplate;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClasses: ObjClassModel[];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _layerListService: LayerListService,
    private _dynamicService: DynamicService,
    private _translateService: TranslateService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleCreateTableData($event, objClass, htmlElement) {
    const data = $event;
    this._create(data, objClass.code, htmlElement);
  }

  handleUpdateTableData($event, objClass, htmlElement) {
    const data = $event;
    this._update(data.Id, data, objClass.code, htmlElement);
  }

  handleDeleteTableData($event, objClass, htmlElement) {
    const data = $event;
    this._delete(data.Id, objClass.code, htmlElement);
  }

  //#endregion

  //#region Data

  private _loadObjClass(objClassCode) {
    return this._layerListService.getObjClassByCodeAndSubCode(objClassCode, '');
  }

  private _create(data, objClassCode, htmlElement) {
    if (!objClassCode || !data) return;

    this._dynamicService
      .createObject(objClassCode, '', this._FUNC_MODULE_CODE, data)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(
              this._translateService.instant('global_create_success')
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          htmlElement?.refreshData();
        }
      );
  }

  private _update(id, data, objClassCode, htmlElement) {
    if (!id || !objClassCode || !data) return;
    if (id) delete data.Id;

    this._dynamicService
      .updateObject(id, objClassCode, '', this._FUNC_MODULE_CODE, data)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(
              this._translateService.instant('global_update_success')
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          htmlElement?.refreshData();
        }
      );
  }

  private _delete(id, objClassCode, htmlElement) {
    if (!id || !objClassCode) return;

    this._dynamicService
      .deleteObject(id, objClassCode, '', this._FUNC_MODULE_CODE)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_delete_success')
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          htmlElement?.refreshData();
        }
      );
  }

  //#endregion

  //#region Method

  createData() {
    const formsData = this.formTypeSectionComponents?.map(
      (formTypeSectionComponent) => formTypeSectionComponent.getData()
    );

    const apis = formsData
      ?.filter((formData) => formData?.data)
      ?.map((formData) => {
        const dataId = formData?.data?.Id;
        if (dataId) delete formData.data.Id;
        const api = !dataId
          ? this._dynamicService
              .createObject(
                formData.objClass.code,
                '',
                this._FUNC_MODULE_CODE,
                formData.data
              )
              .toPromise()
          : this._dynamicService
              .updateObject(
                dataId,
                formData.objClass.code,
                '',
                this._FUNC_MODULE_CODE,
                formData.data
              )
              .toPromise();
        return api;
      });

    return apis;
  }

  back() {
    this._basicService.backToPreviousPage(`report-form/management`);
  }

  //#endregion
}
