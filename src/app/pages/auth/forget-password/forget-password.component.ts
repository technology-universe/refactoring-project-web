import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import { Validator } from '@core/lib/validator';

@Component({
  selector: 'app-forget-password',
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss']
})
export class ForgetPasswordComponent implements OnInit {
  //form
  forgetPassFormGroup: FormGroup;

  constructor(public translate: TranslateService) { }

  ngOnInit() {
    this.forgetPassFormGroup = new FormGroup({
      forget_pass_username: new FormControl('', [Validators.required]),
      forget_pass_mail: new FormControl('', [Validators.required, Validator.EmailValidator]),
    });
  }

  get forget_pass_username(){
    return this.forgetPassFormGroup.get('forget_pass_username');
  }

  get forget_pass_mail(){
    return this.forgetPassFormGroup.get('forget_pass_mail');
  }

}
