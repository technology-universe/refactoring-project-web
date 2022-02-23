import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UserService } from '../../shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { RoleModel } from "@shared/models/auth.model";
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UsersModel } from '../../shared/models/user.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel, BaseEntModel } from '@app/shared/models/main.model';
import { EnterpriseDataModel, AcceptEnterpriseModel } from '../../shared/models/enterprise.model';
import { ConfirmInputModalComponent } from '@reused/confirm-input-modal/confirm-input-modal.component';

@Component({
  selector: 'approval-modal',
  templateUrl: './approval-modal.component.html',
  styleUrls: ['./approval-modal.component.scss']
})
export class ApprovalModalComponent implements OnInit {

  @Output() onSubmit = new EventEmitter<object>();
  @ViewChild('updateRoleModal') modal: any;

  listRoles: RoleModel[] = [];
  userId: string = "";
  userDetail: UsersModel = this.userService.userSample;
  //form
  actionFormGroup: FormGroup;
  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  baseEntData: BaseEntModel = new BaseEntModel;
  entData: EnterpriseDataModel = new EnterpriseDataModel;
  isUseEntData: boolean = false;

  //reject confirm modal
  title: string = "ent-management-reject_title";
  rejectContent: string = "ent-management-reject_content";
  type: string = "normal";
  message: string = "";
  @ViewChild(ConfirmInputModalComponent) _rejectModal: ConfirmInputModalComponent;

  constructor(public authService: AuthService, public userService: UserService, private modalService: NgbModal, 
    public toast: ToastrService, public translate: TranslateService, public mainService: MainService) { 

    }

  ngOnInit(): void {
    
  }

  clickLink(approval: string){
    if (approval == "1"){
      let acceptUserData = this.userDetail.enterprise as AcceptEnterpriseModel;
      acceptUserData['accept'] = approval;
      acceptUserData['userId'] = this.userId;
      this.onSubmit.emit(acceptUserData);
    } else {
      this.message = this.translate.instant("ent-management-reject_message");
      this._rejectModal.open(approval);
    }
    
  }

  submitReject($event) {
    if ($event.inputValue) {
      this._rejectModal.close();
      let acceptUserData = this.userDetail.enterprise as AcceptEnterpriseModel;
      acceptUserData['accept'] = "2";
      acceptUserData['userId'] = this.userId;
      acceptUserData['message'] = $event.inputValue;
      this.onSubmit.emit(acceptUserData);
    } else {
      this.toast.error(this.translate.instant("ent-management-reject_message_required"));
    }
    
  }

  open(userId: string) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      size: 'md'
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.userId = userId;
    this.getUserDetail(this.userId);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

  getUserDetail(userId: string) {
    this.userService.getUserDetail(userId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.userDetail = result.data;
        this.userDetail = result.data;
        if (this.userDetail.enterprise && this.userDetail.enterprise.parentCode && this.userDetail.enterprise.objClassCode == "IndustrialCluster") {
          this.isUseEntData = true;
          let childCode = "IndustrialClusterEnt";
          this.getChildDataByCode(childCode, this.userDetail.enterprise.parentCode);
        }
        if (this.userDetail.enterprise && !this.userDetail.enterprise.parentCode && this.userDetail.enterprise.code) {
          this.isUseEntData = false;
          this.getBaseEnt(this.userDetail.enterprise.code);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getBaseEnt(businessCode: string){
    this.mainService.getBaseEntByBusinessCode(businessCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.baseEntData = result.data as BaseEntModel;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getChildDataByCode(childCode: string, code: string){
    this.mainService.getChildDataByCode(childCode, code, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.entData = result.data.length > 0 ? result.data[0] : new EnterpriseDataModel;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}
