import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Validator } from '@core/lib/validator';
import { Basic } from '@core/lib/basic';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { PrivacyPolicyService } from '@app/core/services/terms-privacy-policy/privacy-policy.service';
import { TermsService } from '@app/core/services/terms-privacy-policy/terms.service';
import { environment } from '@env/environment';
import { EnvironmentType } from '@app/shared/enums/poc-environment-type.enum';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent implements OnInit {
  @ViewChild('contentContainer') contentContainer: ElementRef;

  readonly EnvironmentType = EnvironmentType;
  readonly INFORMATION = environment.INFORMATION;
  isPOCEnvironment: boolean = false;
  //form register
  //registerForm: RegisterModel;
  registerFormGroup: FormGroup;
  registerData: any;

  isShowPassword: boolean = false;
  token: string;

  displayModal: boolean = false;
  modalType: number;
  modalHeader: string;

  // terms: any;
  // privacyPolicy: any;
  // content: string;

  constructor(
    private authService: AuthService,
    private _toastrService: ToastrService,
    private routerService: Router,
    private translate: TranslateService,
    private _termsService: TermsService,
    private _privacyPolicyService: PrivacyPolicyService,
    private _cookieService: CookieService
  ) {}

  ngOnInit() {
    // window.localStorage.clear();
    this.checkLoginUser();
    this.registerFormGroup = new FormGroup({
      username: new FormControl('', [Validators.required, Validator.Username]),
      password: new FormControl('', [Validators.required, Validator.Password]),
      firstName: new FormControl('', [
        Validators.required,
        Validators.maxLength(50),
        Validator.TextValidator,
      ]),
      lastName: new FormControl('', [
        Validators.required,
        Validators.maxLength(50),
        Validator.TextValidator,
      ]),
      email: new FormControl('', [
        Validators.required,
        Validator.EmailValidator,
      ]),
      phone: new FormControl('', [Validator.PhoneValidator]),
      address: new FormControl('', [
        Validators.maxLength(500),
        Validator.TextValidator,
      ]),
    });

    // this.isPOCEnvironment =
    //   environment.ENVIRONMENT_TYPE === EnvironmentType.POC;
    // if (!this.isPOCEnvironment) {
    //   this.registerFormGroup.addControl(
    //     'isAgree',
    //     new FormControl(false, [Validators.required, Validators.requiredTrue])
    //   );
    //   this._getTermsNew();
    //   this._getPrivacyPolicyNew();
    // }
  }

  get username() {
    return this.registerFormGroup.get('username');
  }
  get password() {
    return this.registerFormGroup.get('password');
  }
  get firstName() {
    return this.registerFormGroup.get('firstName');
  }
  get lastName() {
    return this.registerFormGroup.get('lastName');
  }
  get email() {
    return this.registerFormGroup.get('email');
  }
  get phone() {
    return this.registerFormGroup.get('phone');
  }
  get address() {
    return this.registerFormGroup.get('address');
  }
  // get isAgree() {
  //   return this.registerFormGroup.get('isAgree');
  // }
  //register new acc
  onSubmit() {
    const form = this.registerFormGroup.value;

    if (this.isWeakPassword(form)) {
      this._toastrService.error(
        'Mật khẩu không hợp lệ. Mật khẩu không được chứa thông tin trùng với dữ liệu của các trường dữ liệu khác hoặc có chứa dãy số đi liền nhau'
      );
      return;
    }

    const domainId = this._cookieService.get(CacheConst.SYSTEM_DOMAIN_ID);

    const registerData = {
      username: form.username.toLowerCase(),
      password: this.authService.encryptedPassword(form.password),
      firstName: Basic.trimAndRemoveDoubleSpace(form.firstName),
      lastName: Basic.trimAndRemoveDoubleSpace(form.lastName),
      email: form.email.toLowerCase(),
      address: form.address
        ? Basic.trimAndRemoveDoubleSpace(form.address)
        : null,
      phone: form.phone ? form.phone : null,
      role: {
        code: 'ENTERPRISE',
      },
      status: {
        code: '1',
      },
      domainId
    };

    // if (!this.isPOCEnvironment) {
    //   const term = {
    //     id: this.terms?.id ?? '',
    //   };
    //   const privacyPolicy = {
    //     id: this.privacyPolicy?.id ?? '',
    //   };
    //   registerData['terms'] = term;
    //   registerData['privacyPolicy'] = privacyPolicy;
    // }

    this.submitRegister(registerData);
  }

  submitRegister(registerData) {
    this.authService.registerUser(registerData).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this.translate.instant('auth_register-success')
          );
          this.routerService.navigate([SystemRoutingEnum.AUTH], {
            queryParams: {},
          });
        } else {
          this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  togglePassword() {
    this.isShowPassword = !this.isShowPassword;
  }

  checkLoginUser() {
    this.token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    if (this.token) {
      let role = this.authService.getCurrentRole();
      let redirectTo = SystemRoutingEnum.HOME;
      if (role == 'ENTERPRISE') redirectTo = SystemRoutingEnum.ENT_ROLE_HOME;
      this.routerService.navigate([redirectTo], {}).then(() => {
        window.location.reload();
      });
    }
  }

  // handleModal($event) {
  //   this.displayModal = true;
  //   this.modalType = $event as number;

  //   if (this.contentContainer?.nativeElement) {
  //     const content =
  //       this.modalType === 0 ? this.terms.content : this.privacyPolicy.content;
  //     this.contentContainer.nativeElement.innerHTML = content;
  //   }

  //   this.modalHeader =
  //     this.modalType === 0 ? 'Điều khoản sử dụng' : 'Chính sách bảo mật';
  // }

  // private _getTermsNew() {
  //   this._termsService.getNew().subscribe(
  //     (rs) => {
  //       const result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.terms = result.data;
  //         if (this.terms?.content) {
  //           this.terms.content = decodeURIComponent(this.terms.content);
  //         }
  //       } else {
  //         this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  // private _getPrivacyPolicyNew() {
  //   this._privacyPolicyService.getNew().subscribe(
  //     (rs) => {
  //       const result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.privacyPolicy = result.data;
  //         if (this.privacyPolicy?.content) {
  //           this.privacyPolicy.content = decodeURIComponent(
  //             this.privacyPolicy.content
  //           );
  //         }
  //       } else {
  //         this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  isWeakPassword(value: any) {
    const password = value.password?.toLowerCase();
    const username = value.username?.toLowerCase();
    const firstName = value.firstName?.toLowerCase();
    const lastName = value.lastName?.toLowerCase();
    const email = value.email?.toLowerCase();
    const phone = value.phone?.toLowerCase();

    if (password) {
      const isInvalidPassword = [
        '012',
        '123',
        '234',
        '345',
        '456',
        '567',
        '678',
        '789',
        '987',
        '876',
        '765',
        '654',
        '543',
        '432',
        '321',
        '210',
      ].some((num) => password.includes(num));
      if (isInvalidPassword) {
        this.registerFormGroup.controls.password.setErrors({
          weakPassword: true,
        });
        return true;
      }

      const weakPassword =
        (username &&
          username.length > 2 &&
          (password.includes(username) || username.includes(password))) ||
        (firstName &&
          firstName.length > 2 &&
          (password.includes(firstName) || firstName.includes(password))) ||
        (lastName &&
          lastName.length > 2 &&
          (password.includes(lastName) || lastName.includes(password))) ||
        (email &&
          email.length > 2 &&
          (password.includes(email) || email.includes(password))) ||
        (phone &&
          phone.length > 2 &&
          (password.includes(phone) || phone.includes(password)));
      if (weakPassword) {
        this.registerFormGroup.controls.password.setErrors({
          weakPassword: weakPassword,
        });
        return true;
      }
    }
    return false;
  }
}
