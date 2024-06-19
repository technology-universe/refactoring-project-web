import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';
import { EntManagementService } from '../shared/services/ent-management.service';
import { UserService } from '../shared/services/user.service';
import { UsersModel } from '../shared/models/user.model';
import { EnterpriseStatusEnum } from '@shared/enums/ent-status.enum';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { EnterpriseModel } from '../shared/models/enterprise.model';
import { ApprovalModalComponent } from './approval-modal/approval-modal.component';
import { RestrictStatusType } from '@app/shared/enums/restrict-status-type.enum';
import { environment } from '@env/environment';

@Component({
  selector: 'app-ent-management',
  templateUrl: './ent-management.component.html',
  styleUrls: ['./ent-management.component.scss']
})
export class EntManagementComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  //pagination & search & sort
  page: number;
  pageSize: number = 10;
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";

  isShowLoading: boolean = false;

  listUsers: UsersModel[] = [];
  totalUsers: number = 0;
  totalRowOfTable: number = 0;

  listObjClasses: ObjClassModel[] = [];

  //approval modal
  @ViewChild(ApprovalModalComponent) approvalModal: ApprovalModalComponent;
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

  entStatus = EnterpriseStatusEnum;
  environment = environment;

  constructor(private entService: EntManagementService, public userService: UserService, public authService: AuthService, private routerService: Router, 
    public activatedRoute: ActivatedRoute, public toast: ToastrService, public translate: TranslateService, public basicService: BasicService,
    public mainService: MainService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadObjClass();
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
  
  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string){
    this.isShowLoading = true;
    this.entService.getListPagingEnterpriseUsers(page, sort, sortBy, searchKey).subscribe(rs => {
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

  loadObjClass(){
    this.mainService.getListObjClass("FMITDA", this.sort, this.sortBy, "", 1).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listObjClasses = result.data as ObjClassModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getObjClassNameByEnterprise(enterprise: EnterpriseModel) {
    let objClass = new ObjClassModel;
    for (let oc of this.listObjClasses) {
      if (!enterprise.objClassSubCode) {
        if (oc.code === enterprise.objClassCode) {
          objClass = oc;
          if (oc.code === "IndustrialCluster") objClass.name = this.translate.instant("ent-management-ent_of_industrial_cluster");
          break;
        }
      } else {
        if (oc.code === enterprise.objClassCode && oc.subCode === enterprise.objClassSubCode) {
          objClass = oc;
          break;
        }
      }
    }
    return objClass.name;
  }

  openApprovalModal(id: string){
    this.approvalModal.open(id);
  }

  onApproval($event){
    let isApproval = $event.accept == "1" ? true : false;
    this.approvalModal.close();
    this.entService.acceptEnterpriseUser($event).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
        if (isApproval) this.toast.success(this.translate.instant("ent-management-approval_success"));
        else this.toast.success(this.translate.instant("ent-management-reject_success"));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  detail(id: string){
    this.routerService.navigate(['system-management/enterprise/detail', id], {queryParams: {}});
  }

  create(){
    this.routerService.navigate(['system-management/enterprise/create'], {queryParams: {}});
  }

  edit(id: string){
    this.routerService.navigate(['system-management/enterprise/update', id], {queryParams: {}});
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

  checkAcceptedUser(user: UsersModel) :EnterpriseStatusEnum{
    let acceptStt = EnterpriseStatusEnum.NOT_REGISTER;
    if (user.enterprise) {
      if (user.enterprise.accept && user.enterprise.accept == "1") {
        acceptStt = EnterpriseStatusEnum.ACCEPTED;
      }
      if (user.enterprise.accept && user.enterprise.accept == "2") {
        acceptStt = EnterpriseStatusEnum.UNACCEPTED;
      }
      if (!user.enterprise.accept || (user.enterprise.accept && user.enterprise.accept == "0")) {
        acceptStt = EnterpriseStatusEnum.WAITING;
      }
    } else {
      acceptStt = EnterpriseStatusEnum.NOT_REGISTER;
    }
    return acceptStt;
  }

  isLockInformationUser(user: UsersModel): boolean {
    const isPOCEnvironment = this.basicService.isPOCEnvironment();
    return !isPOCEnvironment && user?.restrictStatus?.code === RestrictStatusType.Limit;
  }

}
