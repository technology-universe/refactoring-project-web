import { Component, OnInit, ViewChild } from '@angular/core';
import { GoogleKeyService } from '../shared/google-key.service';
import { AuthService } from '../../../core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { DomainManagementModel } from '../shared/google-key.model';
import { Router } from '@angular/router';
import { ConfirmModalComponent } from '../../../reused/confirm-modal/confirm-modal.component';
import {Credentials} from '../../../core/Constant';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  //pagination
  page: number = 1;
  pageSize: number = 10;
  items = [];
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  //table data
  domainToShow:  DomainManagementModel[] = [];
  allDomains: DomainManagementModel[] = [];
  activeDomains: DomainManagementModel[] = [];
  inactiveDomains: DomainManagementModel[] = [];
  type: number;
  isCollapsedStatus = false;

  constructor(private gkService: GoogleKeyService, public authService: AuthService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router) { 
    this.authService.checkToken();
  }

  ngOnInit(): void {
    this.type = 2;
    this.loadData(this.type);
  }

  loadData(type: number){
    this.allDomains = this.gkService.getAllDomains();
    this.domainToShow = [];
    this.activeDomains = [];
    this.inactiveDomains = [];
    for (let key of this.allDomains){
      if (key.status == 1) this.activeDomains.push(key);
      else if (key.status == 0)  this.inactiveDomains.push(key);
    }

    switch (type) {
      case Credentials.ALL:
        this.domainToShow = this.allDomains;
        break;
      case Credentials.ACTIVE:
        this.domainToShow = this.activeDomains;
        break;
      case Credentials.INACTIVE:
        this.domainToShow = this.inactiveDomains;
        break;
      default:
        this.domainToShow = this.allDomains;
        break;
    }
  }

  rowClicked(type: number){ //0: inactive, 1: active, 2: all
    this.type = type;
    this.loadData(this.type);
  }

  toggleStatus(){
    this.isCollapsedStatus = !this.isCollapsedStatus;
  }

  detail(ids: string){
    this.routerService.navigate(['domain-management/detail'], {queryParams: {ids: ids}});
  }

  update(ids: string){
    this.routerService.navigate(['domain-management/update'], {queryParams: {ids: ids}});
  }

  create() {
    this.routerService.navigate(['domain-management/create'], {queryParams: {}});
  }

  delete(ids: string){
    this.title = "domain-management-confirmdelete_title";
    this.subTitle = "domain-management-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(ids);
  }

  //delete modal
  submit($event){
    console.log($event)
  }
}
