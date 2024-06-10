import { Component, Input, OnInit } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import { ApiReturnModel } from '@app/shared/models/global.model';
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

  @Input() selectedLetterId: string = '';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  objFields: any[] = [];
  _returnData: object = {};
  showingData: any;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _letterService: LetterService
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
    this._returnData = $event;
  }

  handleSave($event) {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = this.getFormData();
      this._update(data);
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

  private _update(data) {
    this._letterService.updatePBLetter(this.selectedLetterId, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);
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

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    return data;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      true,
      this.objFields,
      []
    );
  }

  //#endregion
}
