import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@core/services/main/main.service';
import { animate, style, transition, trigger } from '@angular/animations';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { FilterLicenseHistoryModel } from '@app/pages/major-handling/shared/models/certificate.model';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';

@Component({
  selector: 'filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
  animations: [
    trigger('slideRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(200px)' }),
        animate(
          '500ms ease-in',
          style({ opacity: 1, transform: 'translateX(0)' })
        ),
      ]),
      transition(':leave', [
        animate(
          '500ms ease-in',
          style({ opacity: 0, transform: 'translateX(200px)' })
        ),
      ]),
    ]),
  ],
})
export class FilterComponent implements OnInit {
  //#region Input, Output

  @Output() onFilter = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  code: string = 'PBCertLog';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  filterObjFields: ObjectFieldModel[] = [];

  filterData: FilterLicenseHistoryModel = {
    business: '',
    department: '',
    objClass: '',
    actType: '',
    admstrProced: '',
    certTypeCode: ''
  };
  _returnData: object = {};

  isHidden: boolean = true;

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private mainService: MainService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadObjFields();
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleSubmit($event) {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    Object.entries(data).forEach(([k, v]) => {
      const key = k.toLowerFirstLetter();
      this.filterData[key] = v?.['code'];
    });
    this.onFilter.emit(this.filterData);
  }

  handleResetFilter() {
    this.filterData = {
      business: '',
      department: '',
      objClass: '',
      actType: '',
      admstrProced: '',
      certTypeCode: ''
    };
    this.setValue(this.filterData);
    this.checkActionType();
    this.onFilter.emit(this.filterData);
  }

  //#endregion

  //#region Data

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data.filter(
            (item) => item?.[ObjectFieldShowType.List]
          );
          this.filterObjFields = [];
          for (let objField of this.objFields) {
            if (
              objField.componentUI === 'Combobox(SingleChoice)' &&
              objField.code.toLowerCase() != 'active'
            ) {
              if (objField.extra) {
                const extra = JSON.parse(objField.extra);
                this.filterObjFields.push({ ...objField, ...extra });
                continue;
              }
              this.filterObjFields.push(objField);
            }
          }
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  checkActionType() {
    const data = Object.entries(this.filterData).reduce(
      (accumulator, [k, v]) => ({
        ...accumulator,
        [k]: {
          code: v,
        },
      }),
      {}
    );
    this._returnData = this.filterNotInputFields(
      data,
      this.getFilterObjFields()
    );
  }

  filterNotInputFields(data, objFields) {
    const result = AutoFormProcess.FormatToShowing(data, false, objFields, []);

    return result;
  }

  getFilterObjFields() {
    return this.objFields.filter(
      (objField) =>
        objField.componentUI === 'Combobox(SingleChoice)' &&
        objField.code.toLowerCase() != 'active'
    );
  }

  setValue(data: FilterLicenseHistoryModel) {
    for (let item of this.filterObjFields) {
      for (const [key, value] of Object.entries(data)) {
        if (item.code.toLowerCase() === key.toLowerCase())
          item.value = value ? value : '';
      }
    }
  }

  show(filterData: FilterLicenseHistoryModel) {
    this.filterData = filterData;
    this.setValue(this.filterData);
    this.isHidden = false;
    this.checkActionType();
  }

  hide() {
    this.isHidden = true;
  }

  checkShowingResetBtn() {
    if (this.filterData.business) return true;
    if (this.filterData.department) return true;
    if (this.filterData.objClass) return true;
    if (this.filterData.actType) return true;
    if (this.filterData.admstrProced) return true;
    if (this.filterData.certTypeCode) return true;
    return false;
  }

  //#endregion
}
