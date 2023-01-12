import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { CreateModalComponent } from '@app/pages/system-management/token-user/token-info/create-modal/create-modal.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-lgsp-connect-token',
  templateUrl: './lgsp-connect-token.component.html',
  styleUrls: ['./lgsp-connect-token.component.scss']
})
export class LgspConnectTokenComponent implements OnInit {

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShowLoading: boolean = false;
  //search
  searchKey: string = '';

  @ViewChild(CreateModalComponent) _createTokenModal;
  @Input() userID: string;

  listTokens: any = [];

  @ViewChild("deleteConfirmModal") _deleteModal: ConfirmModalComponent;
  @ViewChild("sendMailConfirmModal") _sendMailModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;


  constructor(public translate: TranslateService, public userService: UserService, public authService: AuthService, public toast: ToastrService) { }

  ngOnInit(): void {
    this.loadTokens();
  }

  searchToken($event){

  }
  loadTokens() {
    this.isShowLoading = true;
    this.userService.getListTokenByUserId(this.userID).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listTokens = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  submitFormCreateModal($event) {
    this.loadTokens();
  }

  createToken() {
    this._createTokenModal.open(true, this.userID, null);
  }

  editToken(tokenId: string) {
    this._createTokenModal.open(false, this.userID, tokenId);
  }

  sendEmail(tokenId: string) {
    this.title = "user-token-confirmsendmail_title";
    this.subTitle = "user-token-confirmsendmail_subtitle";
    this.modalType = "sendmail";
    let data = {
      type: "sendmail",
      id: tokenId
    }
    this._deleteModal.open(data);
  }

  // sendEmailConfirm(tokenId: string) {
  //   this.userService.sendTokenToMail(tokenId).subscribe(rs => {
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       this.toast.success(this.translate.instant('user-token-send_email'));
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.toast.error(error.message);
  //   })
  // }

  deleteToken(tokenId: string) {
    this.title = "user-token-confirmdelete_title";
    this.subTitle = "user-token-confirmdelete_subtitle";
    this.modalType = "delete";
    let data = {
      type: "delete",
      id: tokenId
    }
    this._deleteModal.open(data);
  }

  submitConfirm($event) {
    if ($event.type === "delete") {
      this._deleteModal.close();
      this.userService.deleteToken($event.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-token-confirmdelete_success'));
          this.loadTokens();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }

    else if ($event.type === "sendmail") {
      this._deleteModal.close();
      this.userService.sendTokenToMail($event.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-token-send_email'));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  }
}
