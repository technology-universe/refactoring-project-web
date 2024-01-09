import { Component, OnInit, ViewChild } from '@angular/core';
import { LogService } from '../../../shared/services/log.service';
import { DatabaseLogModel, ObjClassLogModel, SysUserLogModel } from '../../../shared/models/log.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { SortModalComponent } from '../../sort-modal/sort-modal.component';
import { FilterTypeModel } from '../../../shared/models/log.model';
import { DateLib } from '@core/lib/date';
import { BasicService } from '@core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'tabs-database',
  templateUrl: './database.component.html',
  styleUrls: ['./database.component.scss']
})
export class DatabaseComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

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
  filterMode: string = "week";
  fromDate: string = DateLib.beforeToDate(7, "YYYYMMDD");
  toDate: string =  DateLib.afterToDate(1, "YYYYMMDD");
  selectionObjClassToFilter: ObjClassLogModel = new ObjClassLogModel;

  @ViewChild(SortModalComponent) _filterModal: SortModalComponent;

  constructor(public logService: LogService, public toast: ToastrService, public translate: TranslateService, private authService: AuthService, 
    private routerService: Router, public basicService: BasicService, public activatedRoute: ActivatedRoute) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
        this.fromDate = data.fromDate ? data.fromDate : DateLib.beforeToDate(7, "YYYYMMDD");
        this.toDate = data.toDate ? data.toDate :   DateLib.afterToDate(1, "YYYYMMDD");;
        this.filterMode = data.filter ? data.filter : "week";
        this.selectionObjClassToFilter.code = data.code ? data.code : "";
        this.selectionObjClassToFilter.subCode = data.subCode ? data.subCode : "";
        this.selectionObjClassToFilter.name = data.name ? data.name : "";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate, this.selectionObjClassToFilter.code, this.selectionObjClassToFilter.subCode);
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string, fromDate: string, toDate: string, objClassCode: string, objClassSubCode: string){
    this.isShowLoading = true;
    this.logService.getListPagingSystemLogs(page, sort, sortBy, searchKey, fromDate, toDate, objClassCode, objClassSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      this.isShowLoading = false;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.showingSysUserLogs = data.content;
        this.totalSystemLogs = data.totalElements;
        this.changeUrl();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
    
  }

  changeUrl(){
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // },{
    //   key: "sort",
    //   value: this.sort
    // },{
    //   key: "sortBy",
    //   value: this.sortBy
    // },{
    //   key: "searchKey",
    //   value: this.searchKey
    // },{
    //   key: "filter",
    //   value: this.filterMode
    // },{
    //   key: "fromDate",
    //   value: this.fromDate
    // },{
    //   key: "toDate",
    //   value: this.toDate
    // },{
    //   key: "code",
    //   value: this.selectionObjClassToFilter.code ? this.selectionObjClassToFilter.code : ""
    // },{
    //   key: "subCode",
    //   value: this.selectionObjClassToFilter.subCode ? this.selectionObjClassToFilter.subCode : ""
    // },{
    //   key: "className",
    //   value: this.selectionObjClassToFilter.name ? this.selectionObjClassToFilter.name : ""
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.basicService.setParamsURL({
      tab: 'database',
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
      filter: this.filterMode,
      fromDate: this.fromDate,
      toDate: this.toDate,
      code: this.selectionObjClassToFilter.code ? this.selectionObjClassToFilter.code : "",
      subCode: this.selectionObjClassToFilter.subCode ? this.selectionObjClassToFilter.subCode : "",
      className: this.selectionObjClassToFilter.name ? this.selectionObjClassToFilter.name : ""
    });
        
  }


  formatDateTime(datetime: string) {
    return Basic.formatDateTime(datetime);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate, this.selectionObjClassToFilter.code, this.selectionObjClassToFilter.subCode);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate, this.selectionObjClassToFilter.code, this.selectionObjClassToFilter.subCode);
  }

  detail(item) {
    const id = item.id;
    const objClassModelType = item?.objClass?.type;
    this.routerService.navigate(['system-management/log/detail', id], {queryParams: { objClassModelType: objClassModelType}});
  }

  //#region Filter
  openFilterAdv(){
    let type = {
      type: "ObjClass",
      currentSelect: this.selectionObjClassToFilter
    } as FilterTypeModel;
    this._filterModal.open(this.filterMode, this.fromDate, this.toDate, type);
  }

  submitFilter($event){
    this.filterMode = $event.mode;
    this.fromDate = $event.fromDate;
    this.toDate = $event.toDate;
    this.selectionObjClassToFilter = $event.type.currentSelect;
    this._filterModal.close();
    this.page = 1;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate, this.selectionObjClassToFilter.code, this.selectionObjClassToFilter.subCode);
  }
}
