import { Component, OnInit } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import { BaseEntModel } from '../../../shared/models/extended-data.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  private readonly NOT_SHOWING_EDITOR_FIELDS: string[] =
    PopupConfig.notShowingExtendedFieldsPromotionNotification;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  _returnData: object = {};

  _codeFieldName: string = '';
  _codeFieldValue: string = '';
  _selectedCodeForCreate: string = '';
  _selectedNameForCreate: string = '';

  dataId: string = '';
  showingData: any;
  currentObjFields: LayerFieldsModel[] = [];
  allBaseEntData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _extendedManagementService: ExtendedManagementService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.checkPageType();
    this.getListBaseEntByCode();
  }

  //#endregion

  //#region Data

  loadObjFieldsData() {
    this._extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjFields = result.data;
            for (let item of this.currentObjFields) {
              if (item?.code?.toLowerCase() === 'taxcode') {
                this._codeFieldName = item.name;
                break;
              }
            }
            if (this.isCreatePage) {
              this.filterNotInputFields();
            } else {
              this.loadData(this.extendedCode, this.dataId);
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

  loadData(layerCode: string, id: string) {
    this._extendedDataService.getDetailById(layerCode, id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this._codeFieldValue = this.showingData.taxCode;
          this.filterNotInputFields();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this.isShowLoading = false;
        this._toastService.error(error.message);
      }
    );
  }

  getListBaseEntByCode() {
    this._extendedManagementService.getBaseEntSelectbox().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allBaseEntData = result.data;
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

  create(data) {
    this._extendedDataService.createData(this.extendedCode, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('global_create_success')
          );
          this.back();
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

  update(id: string, data) {
    this._extendedDataService.updateData(this.extendedCode, id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('global_update_success')
          );
          this.back();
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
    this.back();
  }

  handleSubmit() {
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['status'] = {
      code: '1',
    };
    data['taxcode'] = this.isCreatePage
      ? this._selectedCodeForCreate
      : this._codeFieldValue;

    if (!data['taxcode']) {
      const messageError = this._translateService.instant(
        'extended-management-promotion_notification-title-tax_code-incorrect'
      );
      this._toastService.error(messageError);
      return;
    }

    if (!data['code']) {
      const messageError = this._translateService.instant(
        'extended-management-promotion_notification-title-code-incorrect'
      );
      this._toastService.error(messageError);
      return;
    }

    if (this.isCreatePage) {
      data['name'] = this._selectedNameForCreate;
      this.create(data);
    } else this.update(this.dataId, data);
  }

  handleSelectionCode($event) {
    this._selectedCodeForCreate = $event.data.businessCode
      ? $event.data.businessCode
      : $event.data.code;
    this._selectedNameForCreate = $event.data.name;
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  //#endregion

  //#region Method

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = this.currentMenuRoute
        .replace('/data-management/extended/', '')
        .replace('/update/' + this.dataId, '');
    } else {
      this.isCreatePage = true;
      this.extendedCode = this.currentMenuRoute
        .replace('/data-management/extended/', '')
        .replace('/create', '');
    }
    this.loadObjFieldsData();
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.currentObjFields,
      this.NOT_SHOWING_EDITOR_FIELDS
    );
  }

  back() {
    this._basicService.backToPreviousPage(
      `data-management/extended/${this.extendedCode}`
    );
  }

  //#endregion
}
