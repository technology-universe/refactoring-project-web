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
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant
  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  _returnData: object = {};


  _selectedCodeForCreate: string = '';
  _selectedNameForCreate: string = '';

  dataId: string = '';
  showingData: any;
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
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    if (this.isCreatePage) {
      this.create(data);
    } else this.update(this.dataId, data);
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
      this.filterObjFields(),
      []
  );
  }
  filterObjFields() {
    return Basic.filterObjFields(
      this.currentObjFields,
      this.isCreatePage
        ? ObjectFieldShowType.Create
        : ObjectFieldShowType.Update
    );
  }

  back() {
    this._basicService.backToPreviousPage(
      `data-management/extended/${this.extendedCode}`
    );
  }

  //#endregion
}

