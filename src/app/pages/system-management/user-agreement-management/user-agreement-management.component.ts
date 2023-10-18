import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { UsersModel } from '../shared/models/user.model';
import { BasicService } from '@app/core/services/basic/basic.service';
import { TermsUserLogsService } from '@app/core/services/terms-privacy-policy/terms-user-logs.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { getFullYear } from 'ngx-bootstrap/chronos';

@Component({
  selector: 'app-user-agreement-management',
  templateUrl: './user-agreement-management.component.html',
  styleUrls: ['./user-agreement-management.component.scss'],
})
export class UserAgreementManagementComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _notShowingFields: string[] =
    PopupConfig.notShowingTermsAndPrivacyPolicyFields;

  selectedUser: UsersModel;

  listTermsObjField: ObjectFieldModel[];
  listPrivacyPolicyObjField: ObjectFieldModel[];
  listUser: UsersModel[];

  termsOfUserConfig: any;
  privacyPolicyConfig: any;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const today = new Date();
    const fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const toDate = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
      23,
      59,
      59,
      999
    );
    this.termsOfUserConfig = {
      pageIndex: 1,
      pageSize: 10,
      searchKey: '',
      sortBy: 'createdAt',
      sort: 'desc',
      fromDate: {
        year: fromDate.getFullYear(),
        month: fromDate.getMonth() + 1,
        day: fromDate.getDate(),
      },
      toDate: {
        year: toDate.getFullYear(),
        month: toDate.getMonth() + 1,
        day: toDate.getDate(),
      },
    };
    this.privacyPolicyConfig = {
      pageIndex: 1,
      pageSize: 10,
      searchKey: '',
      sortBy: 'createdAt',
      sort: 'desc',
      fromDate: {
        year: fromDate.getFullYear(),
        month: fromDate.getMonth() + 1,
        day: fromDate.getDate(),
      },
      toDate: {
        year: toDate.getFullYear(),
        month: toDate.getMonth() + 1,
        day: toDate.getDate(),
      },
    };
    this._loadListTermsUserLogsObjField();
    // this._loadListTermsObjField();
    // this._loadListPrivacyPolicyObjField();
  }

  //#endregion

  //#region Event

  handleSelectUser($event) {
    const user = $event as UsersModel;
    if (!user) return;
    this.selectedUser = user;
  }

  handleChangeTab($event) {}

  //#endregion

  //#region Data

  private _loadListTermsUserLogsObjField() {
    this._layerListService.getLayerFields('TermsUserLogs', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data as ObjectFieldModel[];
          this.listTermsObjField = data.filter(
            (objField) =>
              !['id', 'privacypolicyversion'].includes(
                objField?.code?.toLowerCase()
              )
          );
          this.listPrivacyPolicyObjField = data.filter(
            (objField) =>
              !['id', 'termsversion'].includes(objField?.code?.toLowerCase())
          );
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

  private _loadListTermsObjField() {
    this._layerListService.getLayerFields('Terms', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listTermsObjField = result.data as ObjectFieldModel[];
          this.listTermsObjField = this.listTermsObjField.filter(
            (objField) =>
              !this._notShowingFields?.includes(objField?.code?.toLowerCase())
          );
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

  private _loadListPrivacyPolicyObjField() {
    this._layerListService.getLayerFields('PrivacyPolicy', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPrivacyPolicyObjField = result.data as ObjectFieldModel[];
          this.listPrivacyPolicyObjField =
            this.listPrivacyPolicyObjField.filter(
              (objField) =>
                !this._notShowingFields?.includes(objField?.code?.toLowerCase())
            );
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

  //#endregion
}
