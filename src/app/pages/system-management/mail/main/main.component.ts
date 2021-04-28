import { Component, OnInit, ViewChild,  } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';
import { Router } from '@angular/router';
import { MailService } from '../../shared/services/mail.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { MailModel } from '../../shared/models/mail.model';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  listMails: MailModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(NotifyModalComponent) notifyModal;
  title: string;
  subTitle: string;
  modalType: string;
  constructor(private mailService: MailService, private router: Router, private routerService: Router, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    try {
      this.mailService.getListMails().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listMails = result.data;
          console.log(this.listMails)
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  detail(id: string): void {
    this.router.navigate(['system-management/mail/detail', id], {queryParams: {}});
  }

  create(): void {
    this.router.navigate(['system-management/mail/create'], {queryParams: {}});
  }

  update(id: string): void {
    this.router.navigate(['system-management/mail/update', id], {queryParams: {}});
  }

  delete(mail: MailModel): void {
    if (mail.status === 1) {
      this.title = "mail-notedelete_title";
      this.subTitle = "mail-notedelete_subtitle";
      this.modalType = "warning";
      this.notifyModal.open();
    } else {
      this.title = "mail-confirmdelete_title";
      this.subTitle = "mail-confirmdelete_subtitle";
      this.modalType = "delete";
      this.deleteModal.open(mail.id);
    }
  }

  submit(event) {
    this.deleteModal.close();
    try {
      this.mailService.deleteMail(event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('mail-delete_success'));
          this.loadData();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  checkMailProtocol(host: string){
    return this.mailService.checkMailProtocol(host);
  }

  renameHost(host: string){
    return this.mailService.renameHost(host);
  }

  activateMail(mailId: string){
    try {
      this.mailService.activateMail(mailId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("mail-active_config_success"));
          this.loadData();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  changePass(mailId: string){
    this.routerService.navigate(['system-management/mail/change-password', mailId], {queryParams: {}});
  }
}
