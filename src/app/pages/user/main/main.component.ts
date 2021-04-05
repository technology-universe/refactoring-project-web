import { Component, OnInit } from '@angular/core';
import { UserService } from '../shared/services/user.service';
import { UserModel } from '../shared/models/user.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  userDetail: UserModel;

  constructor(public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.userDetail = this.userService.getUserDetail();
    console.log(this.userDetail);
  }

  changePassword(){
    this.routerService.navigate(['/user/change-password'], {});
  }

  updateInfor(){
    this.routerService.navigate(['/user/update-information'], {});
  }
}
