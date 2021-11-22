import { Component, OnInit, ViewChild,  } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { MailService } from '../../shared/services/mail.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { MailModel } from '../../shared/models/mail.model';
import { BasicService } from '@core/services/basic/basic.service';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  listMails: MailModel[] = [];
  allMails: MailModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(NotifyModalComponent) notifyModal;
  title: string;
  subTitle: string;
  modalType: string;
  constructor(public authService: AuthService, private mailService: MailService, private router: Router, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    },{
      key: "sort",
      value: this.sort
    },{
      key: "sortBy",
      value: this.sortBy
    },{
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }

  getListMails(searchKey){
    try {
      this.mailService.getListMails(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allMails = result.data;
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

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  toggleSort(){

  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string){
    try {
      this.mailService.getListPagingMails(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.changeUrl();
          this.getListMails(searchKey);
          if (result.data.content) this.listMails = result.data.content as MailModel[];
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
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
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
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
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

  changePass(mailId: string){
    this.routerService.navigate(['system-management/mail/change-password', mailId], {queryParams: {}});
  }
}
