import { Component, OnInit } from '@angular/core';
import { LogService } from '../../../shared/services/log.service';
import { SystemLogModel } from '../../../shared/models/log.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { DateLib } from '@core/lib/date';

@Component({
  selector: 'tabs-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss']
})
export class SystemComponent implements OnInit {

  data: SystemLogModel[];

  showingData: any = [];
  isShowLoading: boolean = false;
  //pagination
  page: number = 1;
  pageSize: number = 10;

  constructor(public logService: LogService, public toast: ToastrService, public translate: TranslateService, private authService: AuthService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.data = this.logService.getSystemLog();
    // this.isShowLoading = true;
    // let time = DateLib.timeNow();
    // let postData={
    //   toDateTime: DateLib.toDate("YYYYMMDD") + ' ' + time,
    //   fromDateTime: DateLib.beforeToDate(7, "YYYYMMDD") + ' ' + time
    // }
    // try {
    //   this.logService.getListAccessLog(postData).subscribe(rs => {
    //     let result = rs as ApiReturnModel;
    //     this.isShowLoading = false;
    //     if (result.code == 0) {
    //       console.log(result)
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //     }
    //   }, error => {
    //     this.isShowLoading = false;
    //     if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
    //     else this.toast.error(error.statusText);
    //   })
    // } catch (error) {
    //   this.isShowLoading = false;
    //   this.toast.error(error.statusText);
    // }
  }

}
