import { Component, OnInit, ViewChild } from '@angular/core';
import { LogService } from '../../../../shared/services/log.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@shared/models/global.model';
import { SysUserLogModel } from '../../../../shared/models/log.model';
import { Constant } from '@core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  actionMethod: string[] = ["CREATE", "DELETE", "UPDATE"];
  logId: string;
  logDetail: SysUserLogModel = new SysUserLogModel;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(public authService: AuthService, public logService: LogService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService) { 
      this.activatedRoute.params.subscribe(params => {
        this.logId = params.id;
      })
  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData(){
    try {
      this.logService.getSystemLogDetail(this.logId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.logDetail = result.data;
          console.log(this.logDetail)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  edit(){
    this.routerService.navigate(['system-management/user/update', this.logId], {queryParams: {}});
  }

  back(){
    this.basicService.backToPreviousPage('system-management/log/database')
  }

  formatDateTime(date: string){
    return Basic.formatDateTime(date);
  }
  
  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }
}
