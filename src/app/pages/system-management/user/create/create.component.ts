import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Validator } from '@core/lib/validator';
import { UserModel } from '../../shared/models/user.model';
import { UserService } from '../../shared/services/user.service';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  userDetail: UserModel;
  userId: number;
  //show/hide pass
  isShowPassword: boolean = false;
  //check url
  activeUrl: string = "";
  isCreatePage: boolean;
  //form
  actionFormGroup: FormGroup;

  constructor(public toast: ToastrService, public translate: TranslateService, private userService: UserService,
    private routerService: Router, public activatedRoute: ActivatedRoute) { 
    this.activatedRoute.params.subscribe(params => {
      this.userId = parseInt(params.id) 
    })
    this.routerService.events.subscribe((val) => {
      if(val instanceof NavigationEnd){
        this.activeUrl = val.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
      }
    })
  }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required]),
      username: new FormControl('', [Validators.required, Validator.Username]),
      password: new FormControl('', [Validators.required, Validator.Password]),
      mail: new FormControl('', [Validators.required, Validator.EmailValidator]),
      phone: new FormControl('', [Validators.required, Validator.PhoneValidator]),
      img_url: new FormControl('', [Validators.required]),
      organization: new FormControl('', [Validators.required]),
      authorize: new FormControl('', [Validators.required])
    });
    this.checkUrl();
    if (!this.isCreatePage && this.userId){
      this.loadData();
    }
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get username() {
    return this.actionFormGroup.get('username');
  }
  get password() {
    return this.actionFormGroup.get('password');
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
  get organization() {
    return this.actionFormGroup.get('organization');
  }
  get authorize() {
    return this.actionFormGroup.get('authorize');
  }

  checkUrl(){
    this.activeUrl = this.routerService.url;
    if (this.activeUrl.includes("/create")) this.isCreatePage = true;
    else this.isCreatePage = false;
  }

  loadData(){
    this.userDetail = this.userService.getUserDetail(this.userId);
    this.actionFormGroup.setValue({
      "name":this.userDetail.name,
      "username":this.userDetail.username,
      "password":this.userDetail.password,
      "mail":this.userDetail.mail,
      "phone":this.userDetail.phone,
      "img_url":this.userDetail.img_url,
      "organization":this.userDetail.organization,
      "authorize":this.userDetail.authorize
    });
  }

  back(){
    this.routerService.navigate(['system-management/user'], {queryParams: {}});
  }

  submit(){
    const form = this.actionFormGroup.value;
    console.log(form);
    if (this.isCreatePage){
      console.log("Tạo mới");
    } else {
      console.log("Cập nhật");
    }
  }

  togglePassword(){
    this.isShowPassword = !this.isShowPassword;
  }

}
