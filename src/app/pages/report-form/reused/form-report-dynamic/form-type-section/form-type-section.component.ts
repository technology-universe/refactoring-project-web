import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-form-type-section',
  templateUrl: './form-type-section.component.html',
  styleUrls: ['./form-type-section.component.scss'],
})
export class FormTypeSectionComponent implements OnInit {
  //#region Input, Output

  @Input() disabled: boolean = true;
  @Input() businessCode: string = '';
  @Input() reportFormTemplateId: string = '';
  @Input() reportFormTemplateCode: string = '';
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

  //#endregion

  //#region Variable

  private _objClass: ObjClassModel;

  _notShowingEditorFields: string[] = [
    'code',
    'name',
    'businesscode',
    'reporttype',
    'periodcode',
  ];

  objFields: ObjectFieldModel[];

  showingData;
  _returnData: any = {};

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _reportFormService: ReportFormService,
    private _translateService: TranslateService,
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
          this.objFields = result.data as ObjectFieldModel[];
          this._loadReportForm(objClassCode, this.businessCode);
          if (!this.businessCode) this.filterNotInputFields();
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

  private _loadReportForm(objClassCode, businessCode) {
    this._reportFormService
      .getReportFormData(objClassCode, businessCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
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
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    return data;
  }

  checkDataRequirement() {
    const result = AutoFormProcess.checkDataRequirement(this._returnData);
    return result;
  }

  getData() {
    const requirementData = this.checkDataRequirement();
    let data;
    if (requirementData.isValid) {
      data = this.getFormData();

      data['Code'] = this.reportFormTemplateCode;
      data['BusinessCode'] = this.businessCode;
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
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      !this.businessCode,
      this.objFields,
      this._notShowingEditorFields,
      true
    );
  }

  //#endregion
}
