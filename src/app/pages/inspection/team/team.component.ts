import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { TeamService } from '../shared/services/team.service';
import { InspectionTeamModel } from '../shared/models/team.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { SelectionYearModel } from '../shared/models/plan.model';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { saveAs } from 'file-saver';
@Component({
  selector: 'app-team',
  templateUrl: './team.component.html',
  styleUrls: ['./team.component.scss']
})
export class TeamComponent implements OnInit {
  @ViewChild("selectboxYearListId") _selectboxYearList: SelectboxWSearchComponent;
  @ViewChild("selectboxObjClass") _selectboxObjClass: SelectboxWSearchComponent

  code: string = "InspectionTeam";
  planCode: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  selectedField: any = {};
  objClassList: any[] = [];

  showingData: InspectionTeamModel[] = [];
  totalData: number = null;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };

  selectedYear: string = "";
  yearsList: SelectionYearModel[] = [];

  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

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
    private toast: ToastrService, private translate: TranslateService, private userPermService: UserPermissionService, 
    private basicService: BasicService, private teamService: TeamService, private mainService: MainService,
    private layerListService: LayerListService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadObjFields();
    this.loadObjClassData();
    this.loadObjClassAll();
    this.loadYears();
  }

  ngAfterViewInit(): void {
    this._selectboxYearList.selectedRow(this.yearsList[0]);
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }

  loadYears(){
    this.yearsList = this.basicService.getYearsList(true);
  }

  loadObjClassAll() {
    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objClassList = result.data;
        this.objClassList.unshift({
          code: "",
          codeOnDb: "",
          funcModuleCode: "",
          hasPerm: 1,
          hasShape: 0,
          iconUrl: "",
          id: "",
          layerUrl: "",
          name: "Tất cả lĩnh vực",
          nameEn: "",
          subCode: ""
        });
        this._selectboxObjClass.selectedRow(this.objClassList[0]);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onChangeYear($event){
    this.selectedYear = $event.id;
    let extendUrl = "";
    if (this.selectedYear !== "") {
      extendUrl += `&foundedYear=${this.selectedYear}`;
    }
    if (this.selectedField?.code) { 
      extendUrl += `&fieldsCode=${this.selectedField.code}`
    };
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, extendUrl);
  }

  onSelectField($event){
    this.selectedField = $event.data;
    let extendUrl = "";
    if (this.selectedYear !== "") {
      extendUrl += `&foundedYear=${this.selectedYear}`;
    }
    if (this.selectedField?.code) { 
      extendUrl += `&fieldsCode=${this.selectedField.code}`
    };
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, extendUrl);
  }

  //#region Permission
  checkPermission(objClass: ObjClassModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  loadObjClassData(){
    this.mainService.getObjClassByCodeAndSubCode(this.planCode, this.subCode).subscribe(rs => {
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
    
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey
    });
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

  loadData(page: number, pageSize: number,sort: string, sortBy:string, searchKey: string, extendUrl: string = ""){
    this.isShowLoading = true;
    this.teamService.getListPagingInspectionTeams(page, pageSize, sort, sortBy, searchKey, extendUrl).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.changeUrl();
        let data = result.data as ListPagingModel;
        this.totalData = data.totalElements;
        this.showingData = data.content as InspectionTeamModel[];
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

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  create(){
    this.routerService.navigate([`inspection/team/create`], {queryParams: {}});
  }

  detail(data: InspectionTeamModel){
    this.routerService.navigate([`inspection/team/detail`, data.id], {queryParams: {}});
  }

  edit(data: InspectionTeamModel){
    this.routerService.navigate([`inspection/team/update`, data.id], {queryParams: {}});
  }

  delete(data: InspectionTeamModel){
    this.title = "inspection-team-delete_title";
    this.subTitle = "inspection-team-delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(data.id);
  }

  submitDelete($event){
    let id = $event;
    this.teamService.deleteInspectionTeam(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-team-delete_success"));
        this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
        this._deleteModal.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  calcOrderNum(index: number) {
    return (this.pageSize * (this.page - 1)) + (index + 1)
  }

  exportExcel() {
   this.teamService.exportExcelTeam(this.selectedYear, this.selectedField?.code ?? "").subscribe(res => {
      saveAs(res, "InspectionTeam-" + new Date().toISOString().slice(0, 10));
    }, error => {
      this.toast.error(error.message);
    });
  }
}
