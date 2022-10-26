import { Component, OnInit } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';


@Component({
  selector: 'app-detail-token-user',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  userId: string;
  userDetail: any;

  constructor(public authService: AuthService, public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService) { 
      this.activatedRoute.params.subscribe(params => {
        this.userId = params.id;
      })
  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData(){
    this.userService.getTokenUserById(this.userId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.userDetail = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  back(){
    this.basicService.backToPreviousPage('system-management/token');
  }

  formatDate(date: string){
    return Basic.formatDate(date);
  }
  
  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }
}
