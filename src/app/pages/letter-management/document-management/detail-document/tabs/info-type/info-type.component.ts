import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-info-type',
  templateUrl: './info-type.component.html',
  styleUrls: ['./info-type.component.scss'],
  providers: [FormatDatePipe],
})
export class InfoTypeComponent implements OnInit {
  //#region Input, Output

  @Input() letter: any;

  @Output() onSave = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isCreatePage: boolean = false;
  objFields: any[] = [];
  _returnData: object = {};

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _translateService: TranslateService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.objFields = [
      {
        code: 'LetterProcessingCondition',
        name: 'Điều kiện xử lý đơn thư',
        dataType: 'ObjType',
        apiURL: '{MainApiURL}/ObjType/byObjClass/LetterProcessingCondition',
        componentUI: 'Combobox(SingleChoice)',
        required: 1,
        seqNum: 1,
      },
      {
        code: 'LetterType',
        name: 'Danh sách loại đơn thư',
        dataType: 'ObjType',
        apiURL: '{MainApiURL}/ObjType/byObjClass/LetterType',
        componentUI: 'Combobox(SingleChoice)',
        parentCode: 'LetterProcessingCondition',
        parentCondition: JSON.stringify(['YES']),
        seqNum: 2,
      },
      {
        code: 'LetterAuthority',
        name: 'Trạng thái thẩm quyền',
        dataType: 'ObjType',
        apiURL: '{MainApiURL}/ObjType/byObjClass/LetterAuthority',
        componentUI: 'Combobox(SingleChoice)',
        parentCode: 'LetterType',
        parentCondition: JSON.stringify([
          'OTHER_LETTER',
          'DENUNCIATION_LETTER',
          'COMPLAIN_LETTER',
          'PETITIONS_LETTER',
        ]),
        seqNum: 3,
      },
      {
        code: 'LetterOrganizationAuthority',
        name: 'Danh sách cơ quan có thẩm quyền giải quyết đơn thư',
        dataType: 'ObjType',
        apiURL: '{MainApiURL}/ObjType/byObjClass/LetterOrganizationAuthority',
        componentUI: 'Combobox(SingleChoice)',
        parentCode: 'LetterAuthority',
        parentCondition: JSON.stringify(['YES']),
        seqNum: 4,
      },
    ];
    this.filterNotInputFields();
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    const data = $event;
    Object.entries(data).forEach(([key, value]) => {
      const objField = this.objFields.find((objField) => objField.code === key);
      if (objField.parentCode) {
        data[key].value = !data[objField.parentCode].value
          ? null
          : value['value'];
      } else {
        data[key].value = value['value'];
      }
    });
  }

  handleSave($event) {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = this.getFormData();
      this.onSave.emit(data);
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  isDisabled() {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    return !requirementData.isValid;
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    return data;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.letter,
      this.isCreatePage,
      this.objFields,
      []
    );
  }

  //#endregion
}
