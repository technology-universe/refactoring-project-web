import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core/services/auth/auth.service';
import { ResetPassModel } from '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { Validator } from '@core/lib/validator';
import { CacheAll } from '@core/lib/cache';
import { CacheConst, TTL } from '@app/core/constant/AnyConstant';
import { environment } from '@env/environment';
import { NotifyModalComponent } from './notify-modal/notify-modal.component';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-forget-password',
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss'],
})
export class ForgetPasswordComponent implements OnInit {
  readonly INFORMATION = environment.INFORMATION;
  //form
  forgetPassFormGroup: FormGroup;
  resetData: ResetPassModel;
  //notify modal
  @ViewChild(NotifyModalComponent) notifyModal;
  title: string = 'auth_forget-pass-notify-title';
  content: string = 'auth_forget-pass-notify-content';
  isLoading = false;

  constructor(private authService: AuthService, private toast: ToastrService, private _cookieService: CookieService) {}

  ngOnInit() {
    this.forgetPassFormGroup = new FormGroup({
      forget_pass_mail: new FormControl('', [
        Validators.required,
        Validator.EmailValidator,
      ]),
    });
  }

  get forget_pass_mail() {
    return this.forgetPassFormGroup.get('forget_pass_mail');
  }

  submit() {
    const form = this.forgetPassFormGroup.value;
    this._cookieService.set(
      CacheConst.RESETPASS_MAIL,
      form.forget_pass_mail,
      TTL.TOKEN
    );
    this.resetData = {
      email: form.forget_pass_mail,
      secretCode: null,
      newPassword: null,
    };
    this.isLoading = true;
    this.authService.resetPassword(this.resetData).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.notifyModal.open();
        } else {
          this.toast.error(result.message);
        }
      },
      (error) => {
        this.isLoading = false;
        this.toast.error(error.message);
      },
      () => {
        this.isLoading = false;
      }
    );
  }
}
