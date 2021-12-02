import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';
import { Basic } from '@core/lib/basic';
import { Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { UserBPPermissionModel } from '@shared/models/user-permission.model';

@Component({
  selector: 'config-modal',
  templateUrl: './config-modal.component.html',
  styleUrls: ['./config-modal.component.scss']
})
export class ConfigModalComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;
  selectedBaseStep: BaseStepModel = new BaseStepModel;

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('userBPPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  page: number = 1;
  pageSize: number = 5;
  searchKey: string = "";

  groupPermissionId: string;

  allUsers: UsersModel[] = [];
  permUsers: UsersModel[] = [];
  showingUsers: UsersModel[] = [];
  selectionUsers: UsersModel[] = [];

  constructor(public authService: AuthService, private userService: UserService, public toast: ToastrService, 
    public translate: TranslateService, private modalService: NgbModal, private userPermissionService: UserPermissionService) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
  }

  clickLink(){
    this.onClick.emit(this.selectionUsers);
  }

  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

  open(baseStep: BaseStepModel) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.page = 1;
    this.selectedBaseStep = baseStep;
    this.selectionUsers = [];
    this.searchKey = "";
    this.loadData(this.searchKey);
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

  loadData(searchKey: string){
    try {
      this.userService.getListUsers(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allUsers = result.data;
          this.getUserBPPermission(this.selectedBaseStep.id);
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

  getUserBPPermission(baseStepId: string){
    try {
      this.userPermissionService.getUserPBPermissionByBaseStepId(baseStepId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.permUsers = [];
          for (let item of result.data as UserBPPermissionModel[]){
            this.permUsers.push(item.user)
          }
          this.showingUsers = Basic.diffArray(this.allUsers, this.permUsers);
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

  onCheck(user: UsersModel, isChecked: boolean){
    if (isChecked) {
      this.selectionUsers.push(user)
    } else {
      this.selectionUsers = Basic.removeData(this.selectionUsers, user);
    }
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey);
  }

  checkBox(user: UsersModel){
    return this.selectionUsers.some(function(el) {
      return el.id === user.id;
    }); 
  }
}
