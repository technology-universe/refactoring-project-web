import { Component, OnInit } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { UserDataModel } from  '@shared/models/auth.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { CacheAll } from '@core/lib/cache';
import { Constant } from '@core/constant/AnyConstant';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  userDetail: UserDataModel = this.userService.userSample;
  imgUrl: string;

  constructor(public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    try {
      this.userService.getUserDetail().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.userDetail = result.data;
          this.imgUrl = this.userDetail.avatarUrl ? this.userDetail.avatarUrl : Constant.UNKNOWN_IMG_URL;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  changePassword(){
    this.routerService.navigate(['/user/change-password'], {});
  }

  updateInfor(){
    this.routerService.navigate(['/user/update-information'], {});
  }
}
