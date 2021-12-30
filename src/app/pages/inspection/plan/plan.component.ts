import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PlanService } from '../shared/services/plan.service';
import { InspectionPlanModel, SelectionYearModel } from '../shared/models/plan.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';

import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';

@Component({
  selector: 'app-plan',
  templateUrl: './plan.component.html',
  styleUrls: ['./plan.component.scss']
})
export class PlanComponent implements OnInit {
  code: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];

  showingData: InspectionPlanModel[] = [];
  totalData: number = null;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };

  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  currentYear: number = null;
  yearsList: SelectionYearModel[] = [];
  selectionYear: string = "";
  fromDate: string = "";
  toDate: string = "";

  //delete modal
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(private routerService: Router, public activatedRoute: ActivatedRoute, private authService: AuthService, private toast: ToastrService, private translate: TranslateService,
    private userPermService: UserPermissionService, private basicService: BasicService, private planService: PlanService, private mainService: MainService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
        this.selectionYear = data.year ? data.year : "";
        this.setYearAndLoadData();
      })
    }

  ngOnInit(): void {
    this.getCurrentYear();
    this.loadObjFields();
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
    },{
      key: "year",
      value: this.selectionYear
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate);
  }

  onChangeYear($event){
    this.page = 1;
    this.selectionYear = $event.id;
    this.setYearAndLoadData();
  }

  setYearAndLoadData(){
    if (this.selectionYear) {
      this.fromDate = `${this.selectionYear}-01-01`;
      this.toDate = `${this.selectionYear}-12-31`;
    } else {
      this.fromDate = "";
      this.toDate = "";
    }
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate);
  }

  getCurrentYear(){
    let date = new Date;
    this.yearsList = [];
    this.currentYear = date.getFullYear();
    for (let i = 0; i < 5; i++) {
      let year = this.currentYear - i;
      let data = {
        name: year + "",
        id: year + ""
      } as SelectionYearModel;
      this.yearsList.push(data);
    }
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string, fromDate:string, toDate: string){
    this.isShowLoading = true;
    try {
      this.planService.getListPagingInspectionPlans(page, sort, sortBy, searchKey, fromDate, toDate).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.changeUrl();
          let data = result.data as ListPagingModel;
          this.totalData = data.totalElements;
          this.showingData = data.content as InspectionPlanModel[];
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

  loadObjFields(){
    try {
      this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          console.log(this.objFields)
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

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.objFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  create(){
    this.routerService.navigate([`inspection/plan/create`], {queryParams: {}});
  }

  detail(data: InspectionPlanModel){
    this.routerService.navigate([`inspection/plan/detail`, data.id], {queryParams: {}});
  }

  edit(data: InspectionPlanModel){
    this.routerService.navigate([`inspection/plan/update`, data.id], {queryParams: {}});
  }

  delete(data: InspectionPlanModel){
    this.title = "inspection-plan-delete_title";
    this.subTitle = "inspection-plan-delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(data.id);
  }

  submitDelete($event){
    let id = $event;
    try {
      this.planService.deleteInspectionPlan(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("inspection-plan-delete_success"));
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.fromDate, this.toDate);
          this._deleteModal.close();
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
