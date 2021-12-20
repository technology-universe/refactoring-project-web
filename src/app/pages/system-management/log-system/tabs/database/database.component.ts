import { Component, OnInit } from '@angular/core';
import { LogService } from '../../../shared/services/log.service';
import { DatabaseLogModel, ObjClassLogModel, SysUserLogModel } from '../../../shared/models/log.model';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'tabs-database',
  templateUrl: './database.component.html',
  styleUrls: ['./database.component.scss']
})
export class DatabaseComponent implements OnInit {

  data: DatabaseLogModel[] = [];

  showingSysUserLogs: SysUserLogModel[] = [];
  totalSystemLogs: number = 0;

  actionMethod: string[] = ["CREATE", "DELETE", "UPDATE"];

  isShowLoading: boolean = false;

  //pagination
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";
  
  //search advance
  searchTimeAdvMode: string[] = ["week", "month", "date2date"];
  currentSearchTimeMode: string = "week";
  fromDate: string = "";
  toDate: string = "";
  listObjClasses: ObjClassLogModel[] = [];//FMPB + FMITDA
  currentSearchObjClass: ObjClassLogModel = new ObjClassLogModel;

  constructor(public logService: LogService, public toast: ToastrService, public translate: TranslateService, private authService: AuthService, 
    private routerService: Router) { }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate, this.currentSearchObjClass.code, this.currentSearchObjClass.subCode);
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string, fromDate: string, toDate: string, objClassCode: string, objClassSubCode: string){
    this.isShowLoading = true;
    try {
      this.logService.getListPagingSystemLogs(page, sort, sortBy, searchKey, fromDate, toDate, objClassCode, objClassSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          this.showingSysUserLogs = data.content;
          this.totalSystemLogs = data.totalElements;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }

  formatDateTime(datetime: string) {
    return Basic.formatDateTime(datetime);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate, this.currentSearchObjClass.code, this.currentSearchObjClass.subCode);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate, this.currentSearchObjClass.code, this.currentSearchObjClass.subCode);
  }

  detail(id: string) {
    this.routerService.navigate(['system-management/log/database/detail', id], {queryParams: {}});
  }

  openFilterAdv(){

  }
}
