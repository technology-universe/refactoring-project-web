import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PermissionService } from '../../shared/services/permission.service';
import { UserService } from '../../shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { UsersModel } from '../../shared/models/user.model';
import { Basic } from '@core/lib/basic';
import { Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'create-user-permission',
  templateUrl: './create-user-permission.component.html',
  styleUrls: ['./create-user-permission.component.scss']
})
export class CreateUserPermissionComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('userPermissionModal') modal: any;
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

  constructor(public authService: AuthService, private permService: PermissionService, private userService: UserService, public toast: ToastrService, 
    public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
  }

  clickLink(){
    let data = {
      groupPermissionId: this.groupPermissionId,
      selectionUsers: this.selectionUsers
    }
    this.onClick.emit(data);
  }

  open(groupPermissionId: string) {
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
    this.groupPermissionId = groupPermissionId;
    this.page = 1;
    this.selectionUsers = [];
    this.searchKey = "";
    this.loadData(this.searchKey, this.groupPermissionId);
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

  loadData(searchKey: string, groupPermissionId: string){
    this.getAllUser(searchKey);
    this.getUserPermission(groupPermissionId);
  }

  getAllUser(searchKey: string){
    try {
      this.userService.getListUsers(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allUsers = [];
          for (let user of result.data) {
            if (user.role.code != "ADMIN") this.allUsers.push(user);
          }
          this.getUserPermission(this.groupPermissionId);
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

  getUserPermission(groupPermissionId: string){
    try {
      this.permService.UP_getListByGroupPermission(groupPermissionId, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.permUsers = [];
          for (let item of result.data){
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
    this.loadData(this.searchKey, this.groupPermissionId);
  }

  checkBox(user: UsersModel){
    return this.selectionUsers.some(function(el) {
      return el.id === user.id;
    }); 
  }

  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }
}