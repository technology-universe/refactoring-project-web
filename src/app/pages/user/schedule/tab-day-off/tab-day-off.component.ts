import { Component, OnInit } from '@angular/core';
import { ScheduleService } from '@app/pages/system-management/shared/services/schedule.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { DayOffScheduleModel } from '@app/pages/system-management/shared/models/schedule.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'tab-day-off',
  templateUrl: './tab-day-off.component.html',
  styleUrls: ['./tab-day-off.component.scss']
})
export class TabDayOffComponent implements OnInit {

  listDayOffSchedule: DayOffScheduleModel[] = [];
  showingDayOffSchedule: DayOffScheduleModel[] = [];

  isShowLoading: boolean = false;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "startDate";

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, public scheduleService: ScheduleService) { 
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string){
    try {
      this.isShowLoading = true;
      this.scheduleService.getListPagingDayOffSchedule(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          if (result.data.content) {
            this.showingDayOffSchedule = result.data.content as DayOffScheduleModel[];
            this.getListDayOffSchedule(searchKey);
          }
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

  getListDayOffSchedule(searchKey: string){
    try {
      this.scheduleService.getListDayOffSchedule(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDayOffSchedule = result.data as DayOffScheduleModel[];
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

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  formatDate(date: string){
    return Basic.formatDate(date);
  }

  formatIndex(i: number) :number{
    let index = 0 as number;
    if (this.page == 1) index = i + 1;
    if (this.page > 1) index = (this.page - 1) * 10 + i + 1;
    return index;
  } 

}
