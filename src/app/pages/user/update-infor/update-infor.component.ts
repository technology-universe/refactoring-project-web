import { Component, OnInit } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { UserModel } from '../shared/models/user.model';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { Validator } from '@core/lib/validator';


@Component({
  selector: 'app-update-infor',
  templateUrl: './update-infor.component.html',
  styleUrls: ['./update-infor.component.scss']
})
export class UpdateInforComponent implements OnInit {
  userDetail: UserModel;
  //form
  actionFormGroup: FormGroup;

  constructor(public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute) {
      this.actionFormGroup = new FormGroup({
        name: new FormControl('', [Validators.required]),
        mail: new FormControl('', [Validators.required, Validator.EmailValidator]),
        phone: new FormControl('', [Validators.required, Validator.PhoneValidator]),
        img_url: new FormControl('', [Validators.required]),
      });
    }

  ngOnInit(): void {
    this.loadData();
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get phone() {
    return this.actionFormGroup.get('phone');
  }
  get mail() {
    return this.actionFormGroup.get('mail');
  }
  get img_url() {
    return this.actionFormGroup.get('img_url');
  }

  loadData(){
    this.userDetail = this.userService.getUserDetail();
    this.actionFormGroup.setValue({
      "name":this.userDetail.name,
      "mail":this.userDetail.mail,
      "phone":this.userDetail.phone,
      "img_url":this.userDetail.img_url
    });
  }

  back(){
    this.routerService.navigate(['/user'], {});
  }

  submit(){
    const form = this.actionFormGroup.value;
    console.log(form);
  }
}
