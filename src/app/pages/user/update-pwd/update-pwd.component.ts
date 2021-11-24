import { Component, OnInit } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Basic } from '@core/lib/basic';
import { Validator, MustMatch } from '@core/lib/validator';
import { ApiReturnModel } from '@shared/models/global.model';
import { ChangePassUserModel } from '../shared/models/user.model';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'app-update-pwd',
  templateUrl: './update-pwd.component.html',
  styleUrls: ['./update-pwd.component.scss']
})

export class UpdatePwdComponent implements OnInit {
  //show/hide pass
  isShowOldPassword: boolean = false;
  isShowNewPassword: boolean = false;
  isShowConfirmPassword: boolean = false;
  //form
  actionFormGroup: FormGroup;

  constructor(public authService:AuthService, public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, private formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.actionFormGroup = this.formBuilder.group({
      oldPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validator.Password]],
      confirmPassword: ['', [Validators.required]],
    },{
      validator: MustMatch('newPassword', 'confirmPassword')
    });
  }
  
  get f() { return this.actionFormGroup.controls; }

  back(){
    this.routerService.navigate(['/user'], {});
  }

  submit(){
    const form = this.actionFormGroup.value;
    let data = {
      password: this.authService.encryptedPassword(form.oldPassword),
      newPassword: this.authService.encryptedPassword(form.newPassword)
    } as ChangePassUserModel;
    try {
      this.userService.changePassUser(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("user-change-pass-success"));
          this.routerService.navigate(['/user'], {})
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

  toggleOldPassword(){
    this.isShowOldPassword = !this.isShowOldPassword;
  }

  toggleNewPassword(){
    this.isShowNewPassword = !this.isShowNewPassword;
  }

  toggleConfirmPassword(){
    this.isShowConfirmPassword = !this.isShowConfirmPassword;
  }
}
