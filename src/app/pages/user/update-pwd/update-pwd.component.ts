import { Component, OnInit } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Basic } from '@core/lib/basic';
import { Validator, MustMatch } from '@core/lib/validator';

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

  constructor(public userService: UserService, public toast: ToastrService, public translate: TranslateService,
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

  checkPassword(){
    const form = this.actionFormGroup.value;
    console.log(form);
  }

  submit(){
    const form = this.actionFormGroup.value;
    console.log(form);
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
