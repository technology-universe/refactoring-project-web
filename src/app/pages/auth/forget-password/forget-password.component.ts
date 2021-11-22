import { Component, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core/services/auth/auth.service';
import { ResetPassModel } from '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { Validator } from '@core/lib/validator';
import { CacheAll } from '@core/lib/cache';
import { CacheConst, TTL } from '@app/core/constant/AnyConstant';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';

@Component({
  selector: 'app-forget-password',
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss']
})
export class ForgetPasswordComponent implements OnInit {
  //form
  forgetPassFormGroup: FormGroup;
  resetData: ResetPassModel;
  //notify modal
  @ViewChild(NotifyModalComponent) notifyModal;
  type: string = "success";
  title: string = "auth_forget-pass-notify-title";
  content: string = "auth_forget-pass-notify-content";

  constructor(public authService: AuthService, public translate: TranslateService, private routerService: Router, public toast: ToastrService) { }

  ngOnInit() {
    this.forgetPassFormGroup = new FormGroup({
      forget_pass_mail: new FormControl('', [Validators.required, Validator.EmailValidator]),
    });
  }

  get forget_pass_mail(){
    return this.forgetPassFormGroup.get('forget_pass_mail');
  }

  submit(){
    const form = this.forgetPassFormGroup.value;
    CacheAll.setCookie(CacheConst.RESETPASS_MAIL, form.forget_pass_mail, TTL.TOKEN);
    this.resetData = {
      email: form.forget_pass_mail,
      secretCode: null,
      newPassword: null
    }
    try {
      this.authService.resetPassword(this.resetData).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.notifyModal.open();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}
