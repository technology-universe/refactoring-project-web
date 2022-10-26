import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Validator } from '@core/lib/validator';
import { UserService } from '../../shared/services/user.service';
import { UsersModel, CreateUserModel, UpdateUserModel } from '../../shared/models/user.model';
import { RoleModel } from "@shared/models/auth.model";
import { ChangeAvatarModalComponent } from '@reused/change-avatar-modal/change-avatar-modal.component';
import { RoleInfoModalComponent } from '@reused/role-info-modal/role-info-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Constant } from '@app/core/constant/AnyConstant';
import { BasicService } from '@core/services/basic/basic.service';

@Component({
  selector: 'app-create-token-user',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  userDetail: any;
  userId: string;
  //show/hide pass
  isShowPassword: boolean = false;
  //check url
  activeUrl: string = "";
  isCreatePage: boolean;
  //form
  actionFormGroup: FormGroup;
  //list group
  listRoles: RoleModel[] = [];
  listPositions: RoleModel[] = [];
  listDepartments: RoleModel[] = [];
  //date to check birthday
  today: Date = new Date();
   //change avt modal
   @ViewChild(ChangeAvatarModalComponent) changeAvtModal;
   //role infor modal
   @ViewChild(RoleInfoModalComponent) roleInforModal;

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, private userService: UserService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService) { 
    this.activatedRoute.params.subscribe(params => {
      this.userId = params.id
    })
    this.routerService.events.subscribe((val) => {
      if(val instanceof NavigationEnd){
        this.activeUrl = val.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
      }
    })
  }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      firstName: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),
      lastName: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),
      email: new FormControl('', [Validators.required, Validator.EmailValidator]),
      phone: new FormControl('', [Validator.PhoneValidator]),
      status: new FormControl(true, []),
      note: new FormControl('', [])
    });
    this.checkUrl();
    if (!this.isCreatePage && this.userId){
      this.loadData();
    }
  }

  get firstName() {
    return this.actionFormGroup.get('firstName');
  }
  get lastName() {
    return this.actionFormGroup.get('lastName');
  }
  get email() {
    return this.actionFormGroup.get('email');
  }
  get phone() {
    return this.actionFormGroup.get('phone');
  }
  get status() {
    return this.actionFormGroup.get('status');
  }
  get note() {
    return this.actionFormGroup.get('note');
  }

  disabledCreateButton(){
    if (
      this.firstName.valid && this.lastName.valid && this.email.valid
      && (!this.phone.value || (this.phone.value && this.phone.valid))
    ) return false;
    else return true;
  }

  disabledEditButton(){
    if (
      this.firstName.valid && this.lastName.valid && this.email.valid
      && (!this.phone.value || (this.phone.value && this.phone.valid))
    ) return false;
    else return true;
  }

  checkUrl(){
    this.activeUrl = this.routerService.url;
    if (this.activeUrl.includes("/create")) this.isCreatePage = true;
    else this.isCreatePage = false;
  }

  onChangeStatus($event) {
    this.actionFormGroup.get('status').setValue($event.target.checked);
  }

  loadData(){
    this.userService.getTokenUserById(this.userId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.userDetail = result.data;
        this.actionFormGroup.setValue({
          "firstName": this.userDetail.firstName ? this.userDetail.firstName : "",
          "lastName": this.userDetail.lastName ? this.userDetail.lastName : "",
          "phone": this.userDetail.phone ? this.userDetail.phone : "",
          "email": this.userDetail.email ? this.userDetail.email : "",
          "note": this.userDetail.note ? this.userDetail.note : "",
          "status": parseInt(this.userDetail.status) ? true : false,
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  back(){
    this.basicService.backToPreviousPage('system-management/token');
  }

  submit(){
    const form = this.actionFormGroup.value;
    if (this.isCreatePage){
      let data = {
        firstName: Basic.trimAndRemoveDoubleSpace(form.firstName),
        lastName: Basic.trimAndRemoveDoubleSpace(form.lastName),
        email: form.email.toLowerCase(),
        phone: form.phone ? form.phone : null,
        not: form.note ? form.note : null,
        status: form.status ? "1" : "0"
      };
      this.createUser(data);
    } else {
      let data = {
        id: this.userId,
        firstName: Basic.trimAndRemoveDoubleSpace(form.firstName),
        lastName: Basic.trimAndRemoveDoubleSpace(form.lastName),
        email: form.email.toLowerCase(),
        phone: form.phone ? form.phone : null,   
        not: form.note ? form.note : null,     
        status: form.status ? "1" : "0"
      };
      this.updateUser(this.userId, data);
    }
  }

  //create user
  createUser(data: any){
    this.userService.createTokenUser(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("user-create-success"));
        this.routerService.navigate(['system-management/token'], {queryParams: {}});
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //update user
  updateUser(id:string, data: any){
    this.userService.updateTokenUser(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("user-edit-success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}