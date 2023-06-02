import { Component, OnInit } from '@angular/core';
import {
  LayerFieldsModel,
  LayerListModel,
} from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { Basic } from '@app/core/lib/basic';
import { DecimalPipe } from '@angular/common';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
  providers: [DecimalPipe],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _parentUrl: string = '';

  dataId: string = '';
  promotionCode: string = '';
  showingData: any;
  currentObjFields: LayerFieldsModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = '';

  title: string;
  subTitle: string;
  modalType: string;

  isShowLoading: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _userPermService: UserPermissionService,
    private _decimalPipe: DecimalPipe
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
        .replace('/detail/' + this.dataId, '');
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadData(this.extendedCode, this.dataId);
  }

  //#endregion

  //#region Data

  loadData(layerCode: string, id: string) {
    this._extendedDataService.getDetailById(layerCode, id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.loadObjFieldsData();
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

  loadObjFieldsData() {
    this._extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjFields = result.data;
            this.setValue();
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
    this._basicService.backToPreviousPage(
      `${this._parentUrl}${this.extendedCode}`
    );
  }

  //#endregion

  //#region Method

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel();
    for (let field of this.currentObjFields) {
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  isShowData(key: string) {
    let notShowingData = [
      'Id',
      'Code',
      'Name',
      'Address',
      'PhoneNumber',
      'Email',
      'Website',
      'CreatedAt',
      'UpdatedAt',
      'Status',
      'StatusUpdAt',
    ];
    if (notShowingData.includes(key)) return false;
    else return true;
  }

  setValue() {
    for (let item of this.currentObjFields) {
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  checkType(data) {
    return typeof data;
  }

  returnDisplayValue(item, data) {
    const dataType = item.dataType;
    const value = this._basicService.renderDisplayValue(dataType, data);
    return value;
  }

  //#endregion
}
