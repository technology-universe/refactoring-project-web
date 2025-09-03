import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { UserService } from '../../shared/services/user.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { UpdateRoleModalComponent } from '../update-role-modal/update-role-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { UsersModel } from '../../shared/models/user.model';
import { CacheConst, Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';
import { CacheAll } from '@app/core/lib/cache';
import { RestrictStatusType } from '@app/shared/enums/restrict-status-type.enum';
import { environment } from '@env/environment';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  defaultRoles: string[] = Constant.DEFAULT_ROLES;
  listUsers: UsersModel[] = [];
  totalUsers: number = 0;
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";
  //confirm reset modal
  @ViewChild(UpdateRoleModalComponent) updateRoleModal;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  //confirm reset modal
  @ViewChild(ConfirmModalComponent) resetPassModal;
  //confirm active/deactive modal
  @ViewChild(ConfirmModalComponent) activeModal;
  @ViewChild(ConfirmModalComponent) deactiveModal;
  title: string;
  subTitle: string;
  modalType: string;
  environment = environment;

  isPOCEnvironment: boolean = false;
  totalRowOfTable: number = 0;
  
  constructor(public authService: AuthService, public userService: UserService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService, private _cookieService: CookieService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "desc";
      this.sortBy = data.sortBy ? data.sortBy : "createdAt";
    })
  }

  ngOnInit(): void {
    this.isPOCEnvironment = this.basicService.isPOCEnvironment();
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changeUrl(){
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // },{
    //   key: "sort",
    //   value: this.sort
    // },{
    //   key: "sortBy",
    //   value: this.sortBy
    // },{
    //   key: "searchKey",
    //   value: this.searchKey
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);
    
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey
    });
      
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

  checkType(value){
    return typeof value;
  }

  toggleSort(){

  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string){
    this.isShowLoading = true;
    this.userService.getListPagingUsers(page, sort, sortBy, searchKey).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.changeUrl();
        let data = result.data as ListPagingModel;
        this.totalUsers = data.totalElements;
        this.totalRowOfTable = data.totalElements;
        this.listUsers = data.content as UsersModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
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

  toogleActiveUser(bool: boolean, id: string, userName: string){
    if (bool) {
      this.title = this.translate.instant("user-confirm_active_title").replace('{userName}', userName);
      this.subTitle = this.translate.instant("user-confirm_active_subtitle").replace('{userName}', userName);
      this.modalType = "active";
      let data = {
        type: "active",
        id: id
      }
      this.activeModal.open(data);
    } else {
      this.title = this.translate.instant("user-confirm_deactive_title").replace('{userName}', userName);
      this.subTitle = this.translate.instant("user-confirm_deactive_subtitle").replace('{userName}', userName);
      this.modalType = "deactive";
      let data = {
        type: "deactive",
        id: id
      }
      this.deactiveModal.open(data);
    }
  }

  submitActiveUser(bool: boolean, id: string) {    
    this.userService.changeStatusUser(id, bool).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
        if (bool) this.toast.success(this.translate.instant("user-unlock_success"))
        else this.toast.success(this.translate.instant("user-lock_success"))
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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

  openUpdateRoleModal(userId: string){
    this.updateRoleModal.open(userId);
  }

  updateRole(data: any){
    this.userService.updateUserRole(data.userId, data.role).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.updateRoleModal.close();
        this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
        this.toast.success(this.translate.instant("user-update_role-success"));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  submit($event){
    if ($event.type === "delete"){
      this.deleteModal.close();
      this._deleteUser($event.id);
    } else if ($event.type === "reset-password") {
      this.resetPassModal.close();
      this._resetPassUser($event.id);
    } else if ($event.type === 'active') {
      this.activeModal.close();
      this.submitActiveUser(true, $event.id);
    } else if ($event.type === 'deactive') {
      this.deactiveModal.close();
      this.submitActiveUser(false, $event.id);
    }
  }

  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

  //delete and reset pass
  _deleteUser(id: string){
    this.userService.deleteUser(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('user-delete-success'));
        this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
        this.page = 1;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  _resetPassUser(id:string){
    this.userService.resetPassUser(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('user-reset_password-success'));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  isOwnerAccount(account) {
    const accountId = account.id;
    const userId = this._cookieService.get(CacheConst.USER_ID);
    const result = accountId === userId;
    return result;
  }

  isLockInformationUser(user: UsersModel): boolean {
    return !this.isPOCEnvironment && user?.restrictStatus?.code === RestrictStatusType.Limit;
  }
}