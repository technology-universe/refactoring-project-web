import { Component, OnInit, ViewChild } from '@angular/core';
import { ScheduleService } from '../../shared/services/schedule.service';
import { BasicService } from '@core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { DayOffScheduleModel, ActionDayOffModel, DayOffModalReturnModel } from '../../shared/models/schedule.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { CreateModalComponent } from './create-modal/create-modal.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-day-off',
  templateUrl: './day-off.component.html',
  styleUrls: ['./day-off.component.scss']
})
export class DayOffComponent implements OnInit {
  @ViewChild(CreateModalComponent) _actionModal: CreateModalComponent;
  //delete modal
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;

  listDayOffSchedule: DayOffScheduleModel[] = [];
  showingDayOffSchedule: DayOffScheduleModel[] = [];

  isShowLoading: boolean = false;
  isUpdating: boolean = false;

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "startDate";

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, public scheduleService: ScheduleService, 
    public basicService: BasicService, public activatedRoute: ActivatedRoute) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    },{
      key: "sort",
      value: this.sort
    },{
      key: "sortBy",
      value: this.sortBy
    },{
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string){
    try {
      this.isShowLoading = true;
      this.scheduleService.getListPagingDayOffSchedule(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          this.changeUrl();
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

  create(){
    let modalData = {
      action: "create",
      data: null
    }
    this._actionModal.open(modalData);
  }

  update(data: DayOffScheduleModel){
    let modalData = {
      action: "update",
      data: data
    }
    this._actionModal.open(modalData);
  }

  delete(data: DayOffScheduleModel){
    this.title = "schedule-day_off_delete_title";
    this.subTitle = "schedule-day_off_delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(data.id);
  }

  submitAction(data: DayOffModalReturnModel){
    if (data.action == "create"){
      this.submitCreate(data.data);
    }

    if (data.action == "update"){
      this.submitUpdate(data.id, data.data);
    } 
  }
  //check ngày bắt đầu ngày < kết thúc
  submitCreate(data: ActionDayOffModel){
    if (this.checkValidStartEndDay(data)){ 
      try {
        this.scheduleService.createDayOffSchedule(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._actionModal.close();
            this.toast.success(this.translate.instant("schedule-day_off_create_success"));
            this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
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
  }

  submitUpdate(id: string, data: ActionDayOffModel){
    if (this.checkValidStartEndDay(data)){
      try {
        this.scheduleService.updateDayOffSchedule(id, data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._actionModal.close();
            this.toast.success(this.translate.instant("schedule-day_off_update_success"));
            this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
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
    
  }

  submitDelete(id: string){
    try {
      this.scheduleService.deleteDayOffSchedule(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._deleteModal.close();
          this.toast.success(this.translate.instant("schedule-day_off_delete_success"));
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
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

  formatDate(date: string){
    return Basic.formatDate(date);
  }

  formatIndex(i: number) :number{
    let index = 0 as number;
    if (this.page == 1) index = i + 1;
    if (this.page > 1) index = (this.page - 1) * 10 + i + 1;
    return index;
  } 

  checkValidStartEndDay(data: ActionDayOffModel) :boolean{
    if (data.endDate < data.startDate) {
      this.toast.error(this.translate.instant("schedule-day_off_invalid_input_start_stop"));
      return false;
    }
    else return true;
  }

}
