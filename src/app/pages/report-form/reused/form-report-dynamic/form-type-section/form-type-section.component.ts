import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import {
  ObjClassModel,
  ObjFieldDynModel,
} from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { TranslateService } from '@ngx-translate/core';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { AutoFormProcessDynamic } from '@app/core/lib/auto-form-process-dynamic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-form-type-section',
  templateUrl: './form-type-section.component.html',
  styleUrls: ['./form-type-section.component.scss'],
})
export class FormTypeSectionComponent implements OnInit {
  //#region Input, Output

  @Input() disabled: boolean = true;
  @Input() reportForm;
  @Input() reportTemplate;
  @Input() set objClass(value: ObjClassModel) {
    this._objClass = value;
    if (value?.code) this._loadObjFields(value?.code);
  }
  get objClass() {
    return this._objClass;
  }

  @Output() onFormChange = new EventEmitter();

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = '';

  //#endregion

  //#region Variable

  private _objClass: ObjClassModel;

  _notShowingEditorFields: string[] = [
    'code',
    'businesscode',
    'reporttype',
    'periodcode',
    'reporttemplatecode',
    'objclassitdcode',
    'reportformtypecode',
  ];

  objFields: ObjFieldDynModel[];

  showingData;
  dataId: string;
  dataCode: string;
  _returnData: any = {};

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _translateService: TranslateService,
    private _dynamicService: DynamicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
    this.onFormChange.emit($event);
  }

  //#endregion

  //#region Data

  private _loadObjFields(objClassCode) {
    this._layerListService.getLayerFields(objClassCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data as ObjFieldDynModel[];
          this.objFields = this.objFields.filter(objField => objField?.[ObjectFieldShowType.Update]);
          this._loadData();
          if (!this.reportForm?.businessCode) this.filterNotInputFields();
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

  private _loadData() {
    if (!this.objClass?.code || !this.reportForm?.businessCode) return;

    this._dynamicService
      .getListObject(
        'createdAt',
        'asc',
        this.objClass?.code,
        '',
        this._FUNC_MODULE_CODE,
        '',
        {
          businessCode: this.reportForm?.businessCode,
          reportTemplateCode: this.reportTemplate?.code,
        }
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result?.data?.[0];
            this.dataId = this.showingData?.Id;
            this.dataCode = this.showingData?.Code;
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.filterNotInputFields();
        }
      );
  }

  //#endregion

  //#region Method

  getFormData() {
    const data = AutoFormProcessDynamic.ProcessingDataToObjectDynamic(
      this._returnData
    );
    return data;
  }

  checkDataRequirement() {
    const result = AutoFormProcessDynamic.checkDataRequirement(
      this._returnData
    );
    return result;
  }

  getData() {
    const requirementData = this.checkDataRequirement();
    let data;
    if (requirementData.isValid) {
      data = this.getFormData();

      data.Id = this.dataId;
      data.Code = this.dataCode;
      data.BusinessCode = this.reportForm?.businessCode;
      data.ObjclassITDCode = this.reportForm?.objClassITD?.code;
      data.ReportTemplateCode = this.reportTemplate?.code;
      data.ReportFormTypeCode = this.reportTemplate?.reportFormType?.code;
    } else {
      const fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }

    return {
      objClass: this.objClass,
      data: data,
    };
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcessDynamic.FormatToShowing(
      this.showingData,
      !this.reportForm?.businessCode,
      this.objFields,
      this._notShowingEditorFields,
      true
    );
  }

  //#endregion
}
