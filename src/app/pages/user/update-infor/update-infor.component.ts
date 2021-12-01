import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { UpdateUserModel } from '../shared/models/user.model';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { CacheAll } from '@core/lib/cache';
import { Validator } from '@core/lib/validator';
import { UserDataModel } from  '@shared/models/auth.model';
import { CacheConst, Constant, TTL } from '@app/core/constant/AnyConstant';
import { ChangeAvatarModalComponent } from '@reused/change-avatar-modal/change-avatar-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'app-update-infor',
  templateUrl: './update-infor.component.html',
  styleUrls: ['./update-infor.component.scss']
})
export class UpdateInforComponent implements OnInit {
  userDetail: UserDataModel = this.userService.userSample;
  //date to check birthday
  today: Date = new Date();
  @ViewChild(ChangeAvatarModalComponent) changeAvtModal;
  //form
  actionFormGroup: FormGroup;

  constructor(public authService:AuthService, public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public pubSubService: PubSubService) {
      this.actionFormGroup = new FormGroup({
        firstName: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),
        lastName: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),
        email: new FormControl('', [Validators.required, Validator.EmailValidator]),
        phone: new FormControl('', [Validator.PhoneValidator]),
        secondPhone: new FormControl('', [Validator.PhoneValidator]),
        avatarUrl: new FormControl('', [Validators.maxLength(500), Validator.AvatarUrlValidator]),
        address: new FormControl('', [Validators.maxLength(500), Validator.TextValidator]),
        birthday: new FormControl('', []),
        gender: new FormControl('', []),
      });
    }

  ngOnInit(): void {
    this.loadData();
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
  get secondPhone() {
    return this.actionFormGroup.get('secondPhone');
  }
  get avatarUrl() {
    return this.actionFormGroup.get('avatarUrl');
  }
  get address() {
    return this.actionFormGroup.get('address');
  }
  get birthday() {
    return this.actionFormGroup.get('birthday');
  }
  get gender() {
    return this.actionFormGroup.get('gender');
  }

  loadData(){
    try {
      this.userService.getUserDetail().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.userDetail = result.data;
          this.actionFormGroup.setValue({
            "firstName":this.userDetail.firstName ? this.userDetail.firstName : "",
            "lastName":this.userDetail.lastName ? this.userDetail.lastName : "",
            "phone":this.userDetail.phone ? this.userDetail.phone : "",
            "secondPhone":this.userDetail.secondPhone ? this.userDetail.secondPhone : "",
            "email":this.userDetail.email ? this.userDetail.email : "",
            "avatarUrl":this.userDetail.avatarUrl ? this.userDetail.avatarUrl : "",
            "address":this.userDetail.address ? this.userDetail.address : "",
            "birthday":this.userDetail.birthday ? this.userDetail.birthday : "",
            "gender":this.userDetail.gender ? this.userDetail.gender.code : ""
          });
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

  back(){
    this.routerService.navigate(['/user'], {});
  }

  submit(){
    const form = this.actionFormGroup.value;
    let data = form as UpdateUserModel;
    data = this.checkAndReplaceNull(data);
    data.gender = {
      code: form.gender ? form.gender : null
    }
    data.firstName = Basic.trimAndRemoveDoubleSpace(data.firstName);
    data.lastName = Basic.trimAndRemoveDoubleSpace(data.lastName);
    data.address = Basic.trimAndRemoveDoubleSpace(data.address);
    data.email = data.email.toLowerCase();
    data.appliedFields = Constant.APPLIES_NULL_EDIT_USER_FIELDS;
    try {
      this.userService.updateUser(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("user-edit-success"));
          CacheAll.setCookie(CacheConst.USER_IMAGE, data.avatarUrl, TTL.TOKEN);
          //sync view with pub-sub service
          this.pubSubService.onChangeAvatar();
          this.routerService.navigate(['/user'], {});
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
  openChangeAvtModal(){
    this.changeAvtModal.open();
  }

  submitChangeAvt($event){
    if ($event) {
      this.actionFormGroup.controls.avatarUrl.setValue($event);
    }
    this.changeAvtModal.close();
  }

  disabledEditButton(){
    if (this.firstName.valid && this.lastName.valid && this.email.valid 
        && (!this.phone.value || (this.phone.value && this.phone.valid))
        && (!this.secondPhone.value || (this.secondPhone.value && this.secondPhone.valid))
        && (!this.avatarUrl.value || (this.avatarUrl.value && this.avatarUrl.valid))
        && (!this.address.value || (this.address.value && this.address.valid))
        && (!this.birthday.value || (this.birthday.value && !this.isSelectFutureDate(this.birthday.value)))
      ) return false;
    else return true;
  }

  checkAndReplaceNull(data: UpdateUserModel){
    for (const [key, value] of Object.entries(data)) { 
      if (value == "") data[key] = null 
    }
    return data;
  }
  
  isSelectFutureDate(date: string){
    const x = new Date(date);
    return x >= this.today;
  }
}
