import { Component, OnInit } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { UserModel } from '../shared/models/user.model';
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
  userDetail: UserModel;
  _userDetail: UserDataModel =  {
    address: "",
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    role: {
        code: "",
        name: "",
        id: ""
    },
    updatedAt: "",
    status: 1,
    statusUpdAt: "",
    id: "",
    createdAt: "",
    unit: {
      code: "",
      name: "",
      id: ""
    },
    position: {
      code: "",
      name: "",
      id: ""
    }, 
    avatarUrl: "",
    secondPhone: ""
  }
  userId: string = CacheAll.getCookie("user_id");
  imgUrl: string;

  constructor(public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.userDetail = this.userService.getUserDetail();
    try {
      this.userService._getUserDetail(this.userId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._userDetail = result.data;
          this.imgUrl = this._userDetail.avatarUrl ? this._userDetail.avatarUrl : Constant.UNKNOWN_IMG_URL;
          console.log(this._userDetail);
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
