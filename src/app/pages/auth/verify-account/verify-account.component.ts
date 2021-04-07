import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Cache } from '@core/lib/cache';

@Component({
  selector: 'app-verify-account',
  templateUrl: './verify-account.component.html',
  styleUrls: ['./verify-account.component.scss']
})
export class VerifyAccountComponent implements OnInit {
  digitOne: string;
  digitTwo: string;
  digitThree: string;
  digitFour: string;
  digitFive: string;
  digitSix: string;
  otp: string;

  constructor(public authService: AuthService, public toast: ToastrService, public routerService: Router, public translate: TranslateService) { }

  ngOnInit(): void {
    setTimeout(function () {
      document.addEventListener('deviceready', this.onDeviceReady, false);
    }, 1000);
  }

  moveToNext(current, id) {  
    let nextFieldID = "digit" + id + "-input";
    if (current.value) {
      switch (id) {
        case 2:
          this.digitOne = current.value;
          break;
        case 3:
          this.digitTwo = current.value;
          break;
        case 4:
          this.digitThree = current.value;
          break;
        case 5:
          this.digitFour = current.value;
          break;
        case 6:
          this.digitFive = current.value;
          break;
        default:
          break;
      }
      if (this.digitOne && this.digitTwo && this.digitThree && this.digitFour && this.digitFive && this.digitSix){
        this.checkOTP();
      }
      if (current.value.length >= current.maxLength) {  
        document.getElementById(nextFieldID).focus();  
      }
    }
  } 

  lastInput(current){
    this.digitSix = current.value;
    if (this.digitOne && this.digitTwo && this.digitThree && this.digitFour && this.digitFive && this.digitSix){
      this.checkOTP();
    }
  }

  checkOTP(){
    this.otp = this.digitOne + this.digitTwo + this.digitThree + this.digitFour + this.digitFive + this.digitSix;
    console.log(this.otp)
    this.routerService.navigate(['system-management/user']);
  }

  resendOTP(){
    console.log("resend");
  }

  onDeviceReady(device){
    console.log(device)
  }
}
