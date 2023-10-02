import { Component, OnInit } from '@angular/core';
import {Router} from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {ApiReturnModel} from '@shared/models/global.model';
import {AuthService} from '@core/services/auth/auth.service';
import {ToastrService} from 'ngx-toastr';
import {TranslateService} from '@ngx-translate/core';
import { Validator } from '@core/lib/validator';
import { Basic } from '@core/lib/basic';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  //form register
  //registerForm: RegisterModel;
  registerFormGroup: FormGroup;
  registerData: any;

  isShowPassword: boolean = false;
  token: string;

  displayModal: boolean = false;
  modalType: number;
  modalHeader: string;

  constructor(public authService: AuthService, public toast: ToastrService, public routerService: Router, public translate: TranslateService) { }

  ngOnInit() {
    // window.localStorage.clear();
    this.checkLoginUser();
    this.registerFormGroup = new FormGroup({
      username: new FormControl('', [Validators.required, Validator.Username]),
      password: new FormControl('', [Validators.required, Validator.Password]),
      firstName: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),
      lastName: new FormControl('', [Validators.required, Validators.maxLength(50), Validator.TextValidator]),
      email: new FormControl('', [Validators.required, Validator.EmailValidator]),
      phone: new FormControl('', [Validator.PhoneValidator]),
      address: new FormControl('', [Validators.maxLength(500), Validator.TextValidator]),
      isAgree: new FormControl(false, [Validators.required, Validators.requiredTrue]),
    });
  }

  get username(){
    return this.registerFormGroup.get('username');
  }
  get password(){
    return this.registerFormGroup.get('password');
  }
  get firstName(){
    return this.registerFormGroup.get('firstName');
  }
  get lastName(){
    return this.registerFormGroup.get('lastName');
  }
  get email(){
    return this.registerFormGroup.get('email');
  }
  get phone(){
    return this.registerFormGroup.get('phone');
  }
  get address(){
    return this.registerFormGroup.get('address');
  }
  get isAgree(){
    return this.registerFormGroup.get('isAgree');
  }
 //register new acc
  onSubmit(){
    const form = this.registerFormGroup.value;
    let registerData = {
      username: form.username.toLowerCase(),
      password: this.authService.encryptedPassword(form.password),
      firstName: Basic.trimAndRemoveDoubleSpace(form.firstName),
      lastName: Basic.trimAndRemoveDoubleSpace(form.lastName),
      email: form.email.toLowerCase(),
      address: form.address ? Basic.trimAndRemoveDoubleSpace(form.address) : null,
      phone: form.phone ? form.phone : null,             
      role: {
        code: "ENTERPRISE"
      },
      status: {
        code: "1"
      }
    }
    this.submitRegister(registerData);
  }

  submitRegister(registerData){
    this.authService.registerUser(registerData).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('auth_register-success'));
        this.routerService.navigate([SystemRoutingEnum.AUTH], {queryParams: {}});
      } else {
        this.toast.error(result.message);
      }
    }, error => {
        this.toast.error(error.message);
    })
  }

  togglePassword(){
    this.isShowPassword = !this.isShowPassword;
  }

  checkLoginUser(){
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    if (this.token) {
      let role = this.authService.getCurrentRole();
      let redirectTo = SystemRoutingEnum.HOME; 
      if (role == "ENTERPRISE") redirectTo = SystemRoutingEnum.ENT_ROLE_HOME;
      this.routerService.navigate([redirectTo], {}).then(() => {
        window.location.reload();
      });
    }
  }

  handleModal($event) {
    this.displayModal = true;
    this.modalType = $event as number;
    if (this.modalType === 0) {
      this.modalHeader = 'Điều khoản sử dụng';
      return;
    }

    if (this.modalType === 1) {
      this.modalHeader = 'Chính sách bảo mật';
      return;
    }
  }
}
