import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@shared/models/global.model';
import { UsersModel } from '../../shared/models/user.model';
import { Constant } from '@core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel, BaseEntModel } from '@app/shared/models/main.model';
import { EnterpriseDataModel } from '../../shared/models/enterprise.model';
import { EnterpriseStatusEnum } from '@shared/enums/ent-status.enum';
import { RestrictStatusType } from '@app/shared/enums/restrict-status-type.enum';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;
  userId: string;
  userDetail: UsersModel = this.userService.userSample;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  listObjClasses: ObjClassModel[] = [];
  baseEntData: BaseEntModel = new BaseEntModel;
  entData: EnterpriseDataModel = new EnterpriseDataModel;
  isUseEntData: boolean = false;

  entStatus = EnterpriseStatusEnum;

  constructor(public authService: AuthService, public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService, public mainService: MainService) { 
      this.activatedRoute.params.subscribe(params => {
        this.userId = params.id;
      })
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.userService.getUserDetail(this.userId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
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

  edit(){
    this.routerService.navigate(['system-management/enterprise/update', this.userId], {queryParams: {}});
  }

  delete(){
    this.title = "user-confirmdelete_title";
    this.subTitle = "user-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.userId);
  }

  back(){
    this.basicService.backToPreviousPage('system-management/enterprise');
  }

  submit($event){
    this.deleteModal.close();
    this._deleteUser($event);
  }

  _deleteUser(id: string){
    this.userService.deleteUser(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('user-delete-success'));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  formatDate(date: string){
    return Basic.formatDate(date);
  }
  
  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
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

  isLockInformationUser(user: UsersModel): boolean {
    const isPOCEnvironment = this.basicService.isPOCEnvironment();
    return !isPOCEnvironment && user?.restrictStatus?.code === RestrictStatusType.Limit;
  }
}
