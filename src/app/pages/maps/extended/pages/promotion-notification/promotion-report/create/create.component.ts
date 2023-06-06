import { Component, OnInit } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';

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
    PopupConfig.notShowingExtendedFieldsPromotionReport;

  //#endregion

  //#region Variable

  private _parentUrl: string = '';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;

  dataId: string = '';
  promotionCode: string = '';
  showingData: any;
  returnData: object = {};
  currentObjFields: LayerFieldsModel[] = [];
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
    private _translateService: TranslateService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.promotionCode = params.code;
      this.dataId = params.id;
      this._parentUrl =
        '/data-management/extended/PromotionNotification/' +
        this.promotionCode +
        '/';
      this.extendedCode = this.currentMenuRoute
        .replace(this._parentUrl, '')
        .replace('/create', '')
        .replace('/update/' + this.dataId, '');
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.checkPageType();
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
    let data = AutoFormProcess.ProcessingDataToObject(this.returnData);
    data['promotionCode'] = this.promotionCode;
    data['status'] = {
      code: '1',
    };

    if (this.isCreatePage) this.create(data);
    else this.update(this.dataId, data);
  }

  handleFormChange($event) {
    this.returnData = $event;
  }

  //#endregion

  //#region Method

  checkPageType() {
    this.isCreatePage = !this.dataId;
    this.loadObjFieldsData();
  }

  filterNotInputFields() {
    this.returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.currentObjFields,
      this.NOT_SHOWING_EDITOR_FIELDS
    );
  }

  back() {
    this._basicService.backToPreviousPage(
      `${this._parentUrl}${this.extendedCode}`
    );
  }

  //#endregion
}
