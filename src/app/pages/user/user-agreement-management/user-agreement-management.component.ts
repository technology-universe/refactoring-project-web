import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { TermsUserService } from '@app/core/services/terms-privacy-policy/terms-user.service';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { AgreementType } from '@app/shared/enums/agreement-type.enum';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-user-agreement-management',
  templateUrl: './user-agreement-management.component.html',
  styleUrls: ['./user-agreement-management.component.scss'],
})
export class UserAgreementManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) cancelModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _notShowingFields: string[] =
    PopupConfig.notShowingTermsAndPrivacyPolicyFields;

  selectedUserId: string;

  listTermsObjField: ObjectFieldModel[];
  listPrivacyPolicyObjField: ObjectFieldModel[];

  termsOfUserConfig: any;
  privacyPolicyConfig: any;

  displayModal: boolean = false;
  modalType: number;
  modalHeader: string;

  termsAndPrivacyPolicy: any;
  isAgree: boolean = false;

  // Cancel Modal
  public cancelTitle: string =
    'Xác nhận rút lại sự đồng ý thông tin điều khoản';
  public cancelSubTitle: string =
    'Sau khi thực hiện thành công, quyền truy cập menu sẽ bị khóa cho đến khi tài khoản đồng ý thông tin điều khoản của hệ thống!';
  public cancelModalType: string = 'reject';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _cookieService: CookieService,
    private _layerListService: LayerListService,
    private _termsUser: TermsUserService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const isAgreeCookie = this._cookieService.get(CacheConst.IS_AGREE);
    this.isAgree = isAgreeCookie ? JSON.parse(isAgreeCookie) : false;
    this.selectedUserId = this._cookieService.get(CacheConst.USER_ID);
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
  }

  //#endregion

  //#region Event

  handleChangeTab($event) {}

  handleCancelAgreement($event) {
    const data = {
      user: {
        id: this.selectedUserId
      },
      status: {
        code: AgreementType.Reverse
      }
    }
    this.cancelModal.open(data);
  }

  handleSubmitCancelAgreement($event) {
    this.cancelModal.close();
    this._cancelAgreement(this.selectedUserId, $event);
  }

  handleViewModal($event) {
    this.displayModal = true;
    this.termsAndPrivacyPolicy = $event.data;
    this.modalType = $event.modalType as number;
    this.modalHeader = $event.modalHeader as string;
  }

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

  private _cancelAgreement(userId: string, data: any) {
    this._termsUser.update(userId, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const message = this._translateService.instant('update-success');
          this._toastrService.success(message);
          this.isAgree = false;
          this._cookieService.set(CacheConst.IS_AGREE, this.isAgree.toString(), 0);
          this._cookieService.set(CacheConst.IS_AGREE_NEW, this.isAgree.toString(), 0);
        } else {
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

  decodeTermsAndPrivacyPolicyContent(content: string) {
    return decodeURIComponent(content)
  }

  //#endregion
}
