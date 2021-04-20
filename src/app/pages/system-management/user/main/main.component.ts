import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { UserDataModel } from '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { UsersModel } from '../../shared/models/user.model';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  listUsers: UsersModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  //confirm reset modal
  @ViewChild(ConfirmModalComponent) resetPassModal;
  title: string;
  subTitle: string;
  modalType: string;
  
  constructor(public userService: UserService, private routerService: Router, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    try {
      this.userService.getListUsers().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listUsers = result.data;
          console.log(this.listUsers)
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

  detail(id: string){
    this.routerService.navigate(['system-management/user/detail', id], {queryParams: {}});
  }

  create(){
    this.routerService.navigate(['system-management/user/create'], {queryParams: {}});
  }

  edit(id: string){
    this.routerService.navigate(['system-management/user/update', id], {queryParams: {}});
  }

  delete(id: string){
    this.title = "user-confirmdelete_title";
    this.subTitle = "user-confirmdelete_subtitle";
    this.modalType = "delete";
    let data = {
      type: "delete",
      id: id
    }
    this.deleteModal.open(data);
  }

  toogleActiveUser(bool: boolean, id: string){
    try {
      this.userService.changeStatusUser(id, bool).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.loadData();
          if (bool) this.toast.success(this.translate.instant("user-unlock_success"))
          else this.toast.success(this.translate.instant("user-lock_success"))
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

  resetPassword(id: string){
    this.title = "user-confirm_resetpass_title";
    this.subTitle = "user-confirm_resetpass_subtitle";
    this.modalType = "normal";
    let data = {
      type: "reset-password",
      id: id
    }
    this.resetPassModal.open(data);
  }

  submit($event){
    if ($event.type === "delete"){
      this.deleteModal.close();
      this._deleteUser($event.id);
    } else if ($event.type === "reset-password") {
      this.resetPassModal.close();
      this._resetPassUser($event.id);
    }
  }

  checkAvatarUrl(str: string){
    if (str) return str;
    else return "assets/images/icons/unknown_user.jpg";
  }

  //delete and reset pass
  _deleteUser(id: string){
    try {
      this.userService.deleteUser(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-delete-success'));
          this.loadData();
          this.page = 1;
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
  _resetPassUser(id:string){
    try {
      this.userService.resetPassUser(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-reset_password-success'));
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

}
