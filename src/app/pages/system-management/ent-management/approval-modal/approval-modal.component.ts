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

@Component({
  selector: 'approval-modal',
  templateUrl: './approval-modal.component.html',
  styleUrls: ['./approval-modal.component.scss']
})
export class ApprovalModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<string>();
  @ViewChild('updateRoleModal') modal: any;

  listRoles: RoleModel[] = [];
  userId: string = "";
  userDetail: UsersModel = this.userService.userSample;
  //form
  actionFormGroup: FormGroup;
  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  constructor(public authService: AuthService, public userService: UserService, private modalService: NgbModal, 
    public toast: ToastrService, public translate: TranslateService) { 

    }

  ngOnInit(): void {
    
  }

  clickLink(type: string){
    console.log(type)
    this.onClick.emit(type);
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
        console.log(this.userDetail)
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}
