import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { SurveyPlanService } from '../shared/services/survey-plan.service';
import { SurveyPlanModel } from '../shared/models/survey-plan.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { BPService } from '@app/pages/system-management/business-process-config/shared/services/bp.service';

@Component({
  selector: 'app-survey-plan',
  templateUrl: './survey-plan.component.html',
  styleUrls: ['./survey-plan.component.scss']
})
export class SurveyPlanComponent implements OnInit {
  code: string = "FSTSurvey";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];

  showingData: SurveyPlanModel[] = [];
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
  sortBy: string = "start";

  //delete modal
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;

  currentObjClass: ObjClassModel = new ObjClassModel;
  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  constructor(private routerService: Router, public activatedRoute: ActivatedRoute, private authService: AuthService, 
    private toast: ToastrService, private translate: TranslateService,
    private userPermService: UserPermissionService, private basicService: BasicService, 
    private planService: SurveyPlanService, private mainService: MainService, private bpService: BPService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "start";
      })
    }

  ngOnInit(): void {
    this.loadObjFields();
    this.loadObjClassData();
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }

  //#region Permission
  checkPermission(objClass: ObjClassModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  loadObjClassData(){
    this.mainService.getObjClassByCodeAndSubCode(this.code, this.subCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjClass = result.data[0] as ObjClassModel;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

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
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.routerService.navigate(
      [],  // Remain on current route
      {
      relativeTo: this.activatedRoute,
      queryParams: {
        page: this.page,
        sort: this.sort,
        sortBy: this.sortBy,
        searchKey: this.searchKey
      },
      queryParamsHandling: 'merge'  // Merge new params with existing params
      })
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);  
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }

  loadData(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string){
    this.isShowLoading = true;
    this.planService.getListPagingSurveys(page, pageSize,  sort, sortBy, searchKey).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.changeUrl();
        let data = result.data as ListPagingModel;
        this.totalData = data.totalElements;
        this.showingData = data.content as SurveyPlanModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  loadObjFields(){
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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

  calcOrderNum(index: number) {
    return (this.pageSize * (this.page - 1)) + (index + 1)
  }

  formatDateTime(dateTime: string) {
    const [date, time] = dateTime.split(' ');
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }

  create(){
    this.routerService.navigate([`field-survey/survey-plan/create`], {queryParams: {}});
  }

  place(data: SurveyPlanModel){
    this.routerService.navigate([`field-survey/survey-plan/place`, data.id], {queryParams: {}});
  }

  surveyor(data: SurveyPlanModel){
    this.routerService.navigate([`field-survey/survey-plan/surveyor`, data.id], {queryParams: {}});
  }

  detail(data: SurveyPlanModel){
    this.routerService.navigate([`field-survey/survey-plan/detail`, data.id], {queryParams: {}});
  }

  edit(data: SurveyPlanModel){
    this.routerService.navigate([`field-survey/survey-plan/update`, data.id], {queryParams: {}});
  }

  delete(data: SurveyPlanModel){
    this.title = "field-survey-survey-plan-delete_title";
    this.subTitle = "field-survey-survey-plan-delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(data.id);
  }

  submitDelete($event){
    let id = $event;
    this.planService.deleteSurvey(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("field-survey-survey-plan-delete_success"));
        this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
        this._deleteModal.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

}
