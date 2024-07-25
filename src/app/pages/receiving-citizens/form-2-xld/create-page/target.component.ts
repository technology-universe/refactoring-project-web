import { Component, Input, OnInit } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ActivatedRoute } from '@angular/router';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ReceivingCitizensService } from '@app/core/services/receiving-citizens/receiving-citizens.service';

@Component({
  selector: 'app-target',
  templateUrl: './target.component.html',
  styleUrls: ['./target.component.scss'],
})
export class TargetComponent implements OnInit {
  //#region Input, Output

  @Input() centerPage: boolean;
  @Input() size: string = ModalSize.LG;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  isCreateModal: boolean = true;
  dataId: string = '';
  showingData: any;
  _returnData: object = {};
  objFields: any[] = [];
  objClassCode: string = 'ReceivingCitizens02XLDDoc';
  objClassSubCode: string = '';
  docCode: string;
  receivingCitizens02XLDData = [];
  searchKey: string = '';
  sort: string = 'asc';
  sortBy: string = 'code';

  //#endregion

  //#region Constructor

  constructor(
    private _basicService: BasicService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _receivingCitizensService: ReceivingCitizensService,
    private _layerListService: LayerListService
  ) {
    this._activatedRoute.params.subscribe((data) => {
      this.dataId = data.id;
      this.isCreateModal = !this.dataId;
      this._getObjField();
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
  }

  //#endregion

  //#region Event

  handleBack($event) {
    this.back();
  }

  handleSubmit($event) {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      if (this.isCreateModal) {
        data['receivingCitizens02XLDData'] =
          this.receivingCitizens02XLDData?.filter(
            (item) => !item.isDeleted && (item.isCreated || item.isUpdated)
          );
        this._create(data);
      } else {
        delete data['Code'];
        delete data['code'];
        this._update(this.dataId, data);
      }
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

  handleActionSuccess($event) {
    this._getListReceivingCitizens02XLDData();
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            if (this.dataId) this._getReceivingCitizens02XLDDoc(this.dataId);
            else this.filterNotInputFields();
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

  private _getReceivingCitizens02XLDDoc(id) {
    this._receivingCitizensService.getReceivingCitizens02XLDDoc(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          this.showingData = data;
          this.docCode = data.code;
          this._getListReceivingCitizens02XLDData();
          this.filterNotInputFields();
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

  private _getListReceivingCitizens02XLDData() {
    this._receivingCitizensService
      .getListReceivingCitizens02XLDData(
        this.sortBy,
        this.sort,
        this.searchKey,
        {
          docsCode: this.docCode,
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.receivingCitizens02XLDData = result.data;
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

  private _create(data) {
    this._receivingCitizensService
      .createReceivingCitizens02XLDDoc(data)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant(result.message)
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

  private _update(id: string, data) {
    this._receivingCitizensService
      .updateReceivingCitizens02XLDDoc(id, data)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(result.message);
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
    this._basicService.backToPreviousPage('form-2');
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      this.filterObjFields(),
      []
    );
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }

  filterObjFields() {
    return Basic.filterObjFields(
      this.objFields,
      this.isCreateModal
        ? ObjectFieldShowType.Create
        : ObjectFieldShowType.Update
    );
  }

  isDisabled() {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    return !requirementData.isValid;
  }

  //#endregion
}
