import { Component, OnInit } from '@angular/core';
import {Router} from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {RegisterModel} from '@shared/models/auth.model';
import {ApiReturnModel} from '@shared/models/global.model';
import {AuthService} from '@core/services/auth/auth.service';
import {ToastrService} from 'ngx-toastr';
import {TranslateService} from '@ngx-translate/core';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  //form register
  registerForm: RegisterModel;
  registerFormGroup: FormGroup;
  registerData: RegisterModel;

  constructor(public authService: AuthService, public toast: ToastrService, public routerService: Router, public translate: TranslateService) { }

  ngOnInit() {
    window.localStorage.clear();
    this.registerForm = new RegisterModel;
    this.registerFormGroup = new FormGroup({
      'Reg_Username': new FormControl(this.registerForm.user_name, [Validators.required, Validators.minLength(6), Validators.maxLength(12), Validators.pattern('^[A-Za-z][A-Za-z0-9_-]*')]),
      'Reg_Password': new FormControl(this.registerForm.password, [Validators.required, Validators.pattern('(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[$@$!%*?&]).{8,}')]),
      'Reg_Fullname': new FormControl(this.registerForm.full_name, [Validators.required]),
      'Reg_Dateofbirth': new FormControl(this.registerForm.dateofbirth, [Validators.required]),
      'Reg_Phone': new FormControl(this.registerForm.phone, [Validators.pattern('^((\\+84-?)|0)?[0-9]{10}$'), Validators.required]),
      'Reg_Email': new FormControl(this.registerForm.email, [Validators.required, Validators.pattern('[A-Za-z0-9\-]+[\@]+[A-Za-z0-9]+[\.]+[A-Za-z]{1,}$')]),
      'Reg_Orgid': new FormControl(this.registerForm.org_id),
    });
    //this.checkLang();
  }

  get Reg_Username(){
    return this.registerFormGroup.get('Reg_Username');
  }
  get Reg_Password(){
    return this.registerFormGroup.get('Reg_Password');
  }
  get Reg_Fullname(){
    return this.registerFormGroup.get('Reg_Fullname');
  }
  get Reg_Dateofbirth(){
    return this.registerFormGroup.get('Reg_Dateofbirth');
  }
  get Reg_Phone(){
    return this.registerFormGroup.get('Reg_Phone');
  }
  get Reg_Email(){
    return this.registerFormGroup.get('Reg_Email');
  }
  get Reg_Orgid(){
    return this.registerFormGroup.get('Reg_Orgid');
  }
 //register new acc
  submitRegister(){
    const form = this.registerFormGroup.value;
    let org_id;
    if (form.Reg_Orgid) {
      org_id = form.Reg_Orgid;
    } else {
      org_id = "";
    }
    console.log(form)
    this.registerData = {
      user_name: form.Reg_Username,
      password: form.Reg_Password,
      full_name: form.Reg_Fullname,
      dateofbirth: form.Reg_Dateofbirth,
      email: form.Reg_Email,
      phone: form.Reg_Phone,
      org_id: org_id
    }

  try {
    // this.authService.userRegister(this.registerData).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   console.log(result)
    //   if (result.status){
    //     this.toast.success(this.translate.instant('auth_register-success'));
    //     this.routerService.navigate(['auth/login'], {})
    //   } else {
    //     this.toast.error(result.msg);
    //   }
    // }, error => {
    //     this.toast.error(error);
    // })
  } catch (error) {
    throw new Error(error);
  }

}

  //change language
  changeLanguage(){
    let currentLang = document.getElementById("languageToggle") as HTMLAnchorElement;
    if (currentLang.innerHTML.includes("england.png")){
      currentLang.innerHTML = '<img src="../../../assets/images/flags/vietnam.png" alt="VI" width="29" height="17">';
      this.translate.use("vi");
      localStorage.setItem("webLang","vi");
    } else {
      currentLang.innerHTML = '<img src="../../../assets/images/flags/england.png" alt="EN" width="29" height="17">';
      this.translate.use("en");
      localStorage.setItem("webLang","en");
    }
  }

  checkLang(){
    let langCode = localStorage.getItem("webLang");
    let currentLang = document.getElementById("languageToggle") as HTMLAnchorElement;
    if (langCode === "vi"){
      currentLang.innerHTML = '<img src="../../../assets/images/flags/vietnam.png" alt="VI" width="29" height="17">';
      this.translate.use("vi");
    } else {
      currentLang.innerHTML = '<img src="../../../assets/images/flags/england.png" alt="EN" width="29" height="17">';
      this.translate.use("en");
      localStorage.setItem("webLang","en");
    }
  }



}
