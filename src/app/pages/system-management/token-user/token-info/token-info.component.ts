import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../../shared/services/user.service';
import { CreateModalComponent } from './create-modal/create-modal.component';

@Component({
  selector: 'app-token-info',
  templateUrl: './token-info.component.html',
  styleUrls: ['./token-info.component.scss']
})
export class TokenInfoComponent implements OnInit {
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

  loadTokens() {
    this.userService.getListTokenByUserId(this.userID).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listTokens = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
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
