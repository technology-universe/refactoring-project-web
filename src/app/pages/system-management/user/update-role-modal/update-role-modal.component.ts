import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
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
  selector: 'update-role-modal',
  templateUrl: './update-role-modal.component.html',
  styleUrls: ['./update-role-modal.component.scss']
})
export class UpdateRoleModalComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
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
      this.actionFormGroup = new FormGroup({   
        role: new FormControl('', [Validators.required]),
      });
    }

  ngOnInit(): void {
    this.getListRoles();
  }
  get role() {
    return this.actionFormGroup.get('role');
  }

  getListRoles(){
    try {
      this.userService.getListRoles().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listRoles = result.data as RoleModel[];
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

  clickLink(){
    let form = this.actionFormGroup.value;
    let data = {
      userId: this.userId,
      role: form.role
    }
    this.onClick.emit(data);
  }

  open(userId) {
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
    try {
      this.userService.getUserDetail(userId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.userDetail = result.data;
          this.actionFormGroup.setValue({
            role: this.userDetail.role.code,
          })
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

}
