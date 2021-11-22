import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ChangePasswordMailModel } from '../../shared/models/mail.model';
import { MailService } from '../../shared/services/mail.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { MustMatch } from '@core/lib/validator';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AES } from '@core/lib/crypto';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss']
})
export class ChangePasswordComponent implements OnInit {
  mailId: string;
  //show/hide pass
  isShowNewPassword: boolean = false;
  isShowConfirmPassword: boolean = false;
  //form
  actionFormGroup: FormGroup;

  constructor(public authService: AuthService, private mailService: MailService, private routerService: Router, 
    public toast: ToastrService, public translate: TranslateService, private activatedRoute: ActivatedRoute, private formBuilder: FormBuilder) { 
      this.activatedRoute.params.subscribe(params => {
        this.mailId = params.id;
      })
    }

  ngOnInit(): void {
    this.actionFormGroup = this.formBuilder.group({
      newPassword: ['', [Validators.required]],
      confirmPassword: ['', [Validators.required]],
    },{
      validator: MustMatch('newPassword', 'confirmPassword')
    });
  }

  get f() { return this.actionFormGroup.controls; }

  back() {
    this.routerService.navigate(['system-management/mail'], {queryParams: {}});
  }

  submit() {
    const form = this.actionFormGroup.value;
    let data = {
      password: AES.encode(form.newPassword),
    } as ChangePasswordMailModel;
    
    try {
      this.mailService.changePasswordMail(this.mailId, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("mail-change_pass_success"));
          this.back();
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

  toggleNewPassword(){
    this.isShowNewPassword = !this.isShowNewPassword;
  }

  toggleConfirmPassword(){
    this.isShowConfirmPassword = !this.isShowConfirmPassword;
  }

}
