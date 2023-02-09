import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';
import { LgspService } from '@app/pages/system-management/shared/services/lgsp.service';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { CreateModalComponent } from './create-modal/create-modal.component';
import { DetailModalComponent } from './detail-modal/detail-modal.component'
import { ClipboardService } from 'ngx-clipboard';
@Component({ 
  selector: 'app-lgsp-connect-token',
  templateUrl: './lgsp-connect-token.component.html',
  styleUrls: ['./lgsp-connect-token.component.scss']
})
export class LgspConnectTokenComponent implements OnInit {

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShowLoading: boolean = false;

  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  page: number = 1;
  pageSize: number = 10;
  totalMenu: number = 0;
  
  //search
  searchKey: string = '';

  @ViewChild(CreateModalComponent) createTokenModal;
  @ViewChild(DetailModalComponent) detailTokenModal;
  @Input() lgspID: string;

  token_detail:string;
  listTokens: any = [];

  @ViewChild("deleteConfirmModal") deleteModal: ConfirmModalComponent;
  @ViewChild("sendMailConfirmModal") sendMailModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;


  constructor(public translate: TranslateService,
     public userService: UserService, 
     public authService: AuthService, 
     public toast: ToastrService,
     private lgspService: LgspService,
     private clipboardService: ClipboardService) { }

  ngOnInit(): void {
    this.loadTokens(this.searchKey);
  }

  formatDate(date: string){
    return Basic.formatDate(date);
  }
  
  searchToken($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadTokens(this.searchKey);
  }

  loadTokens(search:string) {
    this.isShowLoading = true;
    this.lgspService.getListTokenByLgspId(this.lgspID, search).subscribe(rs => {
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
    this.searchKey='';
    this.loadTokens(this.searchKey);
  }

  createToken() {
    this.createTokenModal.open(true, this.lgspID, null);
  }

  editToken(tokenId: string) {
    this.createTokenModal.open(false, this.lgspID, tokenId);
  }

  detailToken(tokenId:string){
    this.token_detail = tokenId;
    this.detailTokenModal.open(this.token_detail);
  }
  
  lock_unlock_Token(tokenId:string){
    this.lgspService.getTokenById(tokenId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        result.data.status.code = result.data.status.code == '0' ? '1' : '0';
        this.lgspService.updateToken(tokenId, result.data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.loadTokens(this.searchKey);
            if(result.data.status.code == '0'){
              this.toast.success(this.translate.instant('lgsp-token_unlock-success'));
            }else{
              this.toast.success(this.translate.instant('lgsp-token_lock-success'));
            }
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.message);
        })
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  // sendEmail(tokenId: string) {
  //   this.title = "user-token-confirmsendmail_title";
  //   this.subTitle = "user-token-confirmsendmail_subtitle";
  //   this.modalType = "sendmail";
  //   let data = {
  //     type: "sendmail",
  //     id: tokenId
  //   }
  //   this.deleteModal.open(data);
  // }

  copyToken(tokenId:string){
    this.lgspService.getTokenById(tokenId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.clipboardService.copy(result.data.token);
        this.toast.success(this.translate.instant('lgsp-token_copy-success'));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  deleteToken(tokenId: string) {
    this.title = "user-token-confirmdelete_title";
    this.subTitle = "user-token-confirmdelete_subtitle";
    this.modalType = "delete";
    let data = {
      type: "delete",
      id: tokenId
    }
    this.deleteModal.open(data);
  }

  submitConfirm($event) {
    if ($event.type === "delete") {
      this.deleteModal.close();
      this.lgspService.deleteToken($event.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('lgsp-token-confirmdelete_success'));
          this.loadTokens(this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }

    // else if ($event.type === "sendmail") {
    //   this.deleteModal.close();
    //   this.userService.sendTokenToMail($event.id).subscribe(rs => {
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
  }
}
