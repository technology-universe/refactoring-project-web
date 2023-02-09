import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UserService } from '../../../../shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { RoleModel } from "@shared/models/auth.model";
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UsersModel } from '../../../../shared/models/user.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { NavigationEnd, Router } from '@angular/router';
import { LgspService } from '@app/pages/system-management/shared/services/lgsp.service';
import { Token } from '@angular/compiler';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-detail-modal',
  templateUrl: './detail-modal.component.html',
  styleUrls: ['./detail-modal.component.scss']
})
export class DetailModalComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @ViewChild('detailTokenModal') modal: any;

  token:any;
  modalTitle: string = "";

  modalReference:NgbModalRef;

  constructor(public authService: AuthService, 
    private modalService: NgbModal, 
    public toast: ToastrService, 
    private routerService: Router,
    public translate: TranslateService,
    private lgspService: LgspService) { }

  ngOnInit(): void {
    this.token = '';
  }
  
  formatDate(date: string){
    return Basic.formatDate(date);
  }
  
  open(tokenId:string) {
    this.modalTitle = "lgsp-token-modal_title_detail";
    this.getTokenDetail(tokenId);
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      size: 'md'
    });
  }

  close(){
    this.modalReference.close();
  }

  getTokenDetail(tokenId: string) {
    this.lgspService.getTokenById(tokenId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.token = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }



}
