import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { MailModel } from '../../shared/models/mail.model';
import { MailService } from '../../shared/services/mail.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  mailId: string;
  mailDetail: MailModel = this.mailService.sampleMail;
  constructor(public authService: AuthService, private mailService: MailService, private routerService: Router, public toast: ToastrService, 
    public translate: TranslateService, private activatedRoute: ActivatedRoute, public basicService: BasicService) {
    this.activatedRoute.params.subscribe(params => {
      this.mailId = params.id;
    })
   }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.mailService.getMailDetail(this.mailId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.mailDetail = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  delete() {
    this.title = "mail-confirmdelete_title";
    this.subTitle = "mail-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.mailId);
  }

  edit() {
    this.routerService.navigate(['system-management/mail/update', this.mailId], {queryParams: {}});
  }

  submit(event) {
    this.deleteModal.close();
    try {
      this.mailService.deleteMail(event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('mail-delete_success'));
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  back() {
    this.basicService.backToPreviousPage('system-management/mail');
  }

  checkMailProtocol(host: string){
    return this.mailService.checkMailProtocol(host);
  }

  renameHost(host: string){
    return this.mailService.renameHost(host);
  }

  activateMail(){
    try {
      this.mailService.activateMail(this.mailId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("mail-active_config_success"));
          this.loadData();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  changePass(){
    this.routerService.navigate(['system-management/mail/change-password', this.mailId], {queryParams: {}});
  }

  formatDate(date: string){
    return Basic.formatDateTime(date);
  }
}
