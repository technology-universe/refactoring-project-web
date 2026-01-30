import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { LoginModel, LoginSuccessDataModel } from '@shared/models/auth.model';
import { AuthService } from '@core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CacheAll } from '@core/lib/cache';
import { TTL, CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@core/lib/encode';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { Location } from '@angular/common';
@Component({
  selector: 'app-verify-account',
  templateUrl: './verify-account.component.html',
  styleUrls: ['./verify-account.component.scss'],
})
export class VerifyAccountComponent implements OnInit {
  loginData: LoginModel;
  digitOne: string;
  digitTwo: string;
  digitThree: string;
  digitFour: string;
  digitFive: string;
  digitSix: string;
  otp: string;
  isResendDisabled: boolean = false;
  countdown: number = 90; // 90 giây
  private countdownInterval: any;
  redirectUrl: string = '';

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public routerService: Router,
    private location: Location,
    public translate: TranslateService,
    public activatedRoute: ActivatedRoute
  ) {
    if (this.authService.loginData) this.loginData = this.authService.loginData;
    else this.routerService.navigate([SystemRoutingEnum.AUTH]);

    this.activatedRoute.queryParams.subscribe((params) => {
      this.redirectUrl = params.redirectUrl;
    });
  }

  ngOnInit(): void {
    if (!this.redirectUrl) this.redirectUrl = SystemRoutingEnum.HOME;
    // Bắt đầu countdown khi vào trang (vì đã gửi OTP lần đầu)
    this.startCountdown();
  }
  ngOnDestroy(): void {
    // Clear interval khi component bị destroy
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }
  moveToNext(current, id) {
    let nextFieldID = 'digit' + id + '-input';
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
      if (
        this.digitOne &&
        this.digitTwo &&
        this.digitThree &&
        this.digitFour &&
        this.digitFive &&
        this.digitSix
      ) {
        this.checkOTP();
      }
      if (current.value.length >= current.maxLength) {
        document.getElementById(nextFieldID).focus();
      }
    }
  }

  lastInput(current) {
    this.digitSix = current.value;
    if (
      this.digitOne &&
      this.digitTwo &&
      this.digitThree &&
      this.digitFour &&
      this.digitFive &&
      this.digitSix
    ) {
      this.checkOTP();
    }
  }

  checkOTP() {
    this.otp =
      this.digitOne +
      this.digitTwo +
      this.digitThree +
      this.digitFour +
      this.digitFive +
      this.digitSix;
    this.loginData.otpCode = this.otp;
    this.authService.login(this.loginData).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        // redirect to user if deviceid
        if (result.code === 0 && result.data) {
          let data = result.data as LoginSuccessDataModel;
          let userId = data.user.id;
          let loginSession = new Date().getTime();
          CacheAll.setCookie(CacheConst.USER_ID, userId, TTL.TOKEN);
          CacheAll.setCookie(
            CacheConst.USER_TOKEN,
            data.accessToken,
            TTL.TOKEN
          );
          CacheAll.setCookie(
            CacheConst.USER_SESSION,
            loginSession + '',
            TTL.SESSION
          );
          CacheAll.setCookie(
            CacheConst.USER_IMAGE,
            data.user.avatarUrl,
            TTL.TOKEN
          );
          CacheAll.setCookie(
            CacheConst.USER_DETAIL,
            Base64.encode(JSON.stringify(data.user)),
            TTL.TOKEN
          );
          //notify and redirect
          this.toast.success(this.translate.instant('auth_login-success'));
          if (
            data.user &&
            data.user.role &&
            data.user.role.code === 'ENTERPRISE'
          )
            this.redirectUrl = SystemRoutingEnum.ENT_ROLE_HOME;
          this.routerService.navigate([this.redirectUrl]).then(() => {
            window.location.reload();
          });
        } else if (result.code === 2) {
          this.routerService.navigate([SystemRoutingEnum.AUTH]);
          this.toast.error(result.message);
        } else {
          this.toast.error(this.translate.instant('auth_incorrect-otp'));
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  resendOTP() {
    if (this.isResendDisabled) {
      return; // Ngăn không cho gọi nếu đang trong thời gian chờ
    }
    this.loginData.otpCode = null;
    this.authService.login(this.loginData).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant('auth_otp-resend-success'));
          // Bắt đầu countdown sau khi resend thành công
          this.startCountdown();
        } else {
          this.toast.error(this.translate.instant('auth_otp-resend-fail'));
          this.routerService.navigate([SystemRoutingEnum.AUTH]);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  refreshOTP() {
    this.otp = null;
    this.digitOne = null;
    this.digitTwo = null;
    this.digitThree = null;
    this.digitFour = null;
    this.digitFive = null;
    this.digitSix = null;
    let dig1 = document.getElementById('digit1-input') as HTMLInputElement;
    let dig2 = document.getElementById('digit2-input') as HTMLInputElement;
    let dig3 = document.getElementById('digit3-input') as HTMLInputElement;
    let dig4 = document.getElementById('digit4-input') as HTMLInputElement;
    let dig5 = document.getElementById('digit5-input') as HTMLInputElement;
    let dig6 = document.getElementById('digit6-input') as HTMLInputElement;
    dig1.value = null;
    dig2.value = null;
    dig3.value = null;
    dig4.value = null;
    dig5.value = null;
    dig6.value = null;
  }

  onPaste($event: ClipboardEvent) {
    let clipboardData = $event.clipboardData;
    let OTP = clipboardData.getData('text');
    if (isNaN(parseInt(OTP))) {
      this.toast.error(this.translate.instant('auth_incorrect-otp'));
    } else {
      this.setValueForOTP(OTP);
    }
  }

  setValueForOTP(value: string) {
    let dig1 = document.getElementById('digit1-input') as HTMLInputElement;
    let dig2 = document.getElementById('digit2-input') as HTMLInputElement;
    let dig3 = document.getElementById('digit3-input') as HTMLInputElement;
    let dig4 = document.getElementById('digit4-input') as HTMLInputElement;
    let dig5 = document.getElementById('digit5-input') as HTMLInputElement;
    let dig6 = document.getElementById('digit6-input') as HTMLInputElement;
    dig1.value = value.charAt(0);
    dig2.value = value.charAt(1);
    dig3.value = value.charAt(2);
    dig4.value = value.charAt(3);
    dig5.value = value.charAt(4);
    dig6.value = value.charAt(5);
    setTimeout(() => {
      this.digitOne = value.charAt(0);
      this.digitTwo = value.charAt(1);
      this.digitThree = value.charAt(2);
      this.digitFour = value.charAt(3);
      this.digitFive = value.charAt(4);
      this.digitSix = value.charAt(5);
      this.checkOTP();
    }, 1000);
  }
  goBack(): void {
    this.location.back();
  }
  private startCountdown(): void {
    this.isResendDisabled = true;

    // Clear interval cũ nếu có
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }

    this.countdownInterval = setInterval(() => {
      this.countdown--;
      
      if (this.countdown <= 0) {
        this.isResendDisabled = false;
        clearInterval(this.countdownInterval);
      }
    }, 1000);
  }
}
