import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Validator, MustMatch } from '@core/lib/validator';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ResetPassModel } from '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AES, Crypto } from '@core/lib/crypto';
import { environment } from '@env/environment';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent implements OnInit {
  readonly INFORMATION = environment.INFORMATION;

  securedId: string;
  email: string;
  resetData: ResetPassModel;
  //show/hide pass
  isShowNewPassword: boolean = false;
  isShowConfirmPassword: boolean = false;
  //form
  resetPassFormGroup: FormGroup;

  constructor(
    private authService: AuthService,
    private translate: TranslateService,
    private toast: ToastrService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    private formBuilder: FormBuilder
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.securedId = params.id;
      this.email = params.email;
    });
    let key =
      'Y6XrqcqSNQy83eeAgZ6ABECPm4i1UfRyxuY9p4ZjWS[i]U1[i]j[i]G[i]tH0C3PsXkOVd60XLUHWmOSVYzAbA8Zrn598uAxcFcp5O8zSQbly2C0pzXYXXGWSslSt8gKEMOesqK+';
    Crypto.decodeUrl(key);

    if (!this.email || !this.securedId) {
      this.toast.error(this.translate.instant('auth_forget-pass-notify-url'));
      this.routerService.navigate(['auth/forget-password'], {
        queryParams: {},
      });
    }
  }

  ngOnInit() {
    this.resetPassFormGroup = this.formBuilder.group(
      {
        newPassword: ['', [Validators.required, Validator.Password]],
        confirmPassword: ['', [Validators.required]],
      },
      {
        validator: MustMatch('newPassword', 'confirmPassword'),
      }
    );
  }

  get f() {
    return this.resetPassFormGroup.controls;
  }

  toggleNewPassword() {
    this.isShowNewPassword = !this.isShowNewPassword;
  }

  toggleConfirmPassword() {
    this.isShowConfirmPassword = !this.isShowConfirmPassword;
  }

  submit() {
    const form = this.resetPassFormGroup.value;

    this.resetData = {
      email: this.email,
      secretCode: this.securedId,
      newPassword: AES.encode(form.newPassword),
      // newPassword: this.authService.encryptedPassword(form.newPassword),
    };
    const api = this.securedId
      ? this.authService.resetPasswordV2(this.resetData)
      : this.authService.resetPassword(this.resetData);

    api.subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant('auth_reset-pass-success'));
          this.routerService.navigate(['auth'], { queryParams: {} });
        } else {
          this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
}
