import { Component, OnInit, ViewChild } from '@angular/core';
import { GoogleKeyService } from '../shared/google-key.service';
import { AuthService } from '../../../core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import {DomainManagementModel} from '../shared/google-key.model';
import {ActivatedRoute, Router} from '@angular/router';
import { ConfirmModalComponent } from '../../../reused/confirm-modal/confirm-modal.component';


@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //detail
  domainDetail: DomainManagementModel;
  id: string;

  constructor(private gkService: GoogleKeyService, public authService: AuthService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute) { 
    this.authService.checkToken();
    this.activatedRoute.queryParams.subscribe(data => {
      this.id = data.ids;
    })
  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData(){
    this.domainDetail = this.gkService.getDomainDetail(this.id);
  }

  edit(){
    this.routerService.navigate(['domain-management/update'], {queryParams: {ids: this.id}});
  }

  delete(){
    this.title = "domain-management-confirmdelete_title";
    this.subTitle = "domain-management-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.id);
  }

  submitDelete($event){
    console.log($event)
  }

}
