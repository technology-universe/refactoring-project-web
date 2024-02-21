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
import { InspectionTeamModel, InspectionTeamV2Model, InspectionTeamV2ModelCustom } from '../shared/models/team.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { InspectionPlanV2Model, SelectionYearModel } from '../shared/models/plan.model';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ConfigDeadlineModalComponent } from './config-deadline-modal/config-deadline-modal.component';
import { PlanService } from '../shared/services/plan.service';
import { InspectionType } from '@app/shared/enums/inspection-type.enum';
@Component({
  selector: 'app-team-v2',
  templateUrl: './team-v2.component.html',
  styleUrls: ['./team-v2.component.scss']
})
export class TeamV2Component implements OnInit {
  @ViewChild(ConfigDeadlineModalComponent) _configDeadlineModal: ConfigDeadlineModalComponent;

  code: string = "InspectionTeamV2";
  planCode: string = "InspectionPlanV2";
  inspectionCode:string = "InspectionV2"
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  selectedInspection: any = {};
  inspectionList: any[] = [];
  selectedPlan: any = {};
  planList: any[] = [];


  // allData: InspectionTeamV2Model[] = [];
  // allDataCustom: InspectionTeamV2ModelCustom[] = [];
  showingData: InspectionTeamV2Model[] = [];
  showingDataCustom: InspectionTeamV2ModelCustom[] = [];
  totalData: number = null;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  listTargets: any[] = []

  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";
  // 
  extendUrl:string = '';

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
    private basicService: BasicService, private teamService: TeamService, private mainService: MainService, private planService: PlanService,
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
    this.loadInspections();
    this.loadPlans();
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }


  loadInspections(){
    this.teamService.getComboboxInspection(this.inspectionCode).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.inspectionList = result.data;
        this.inspectionList.unshift({
          code: "",
          name: "Tất cả cuộc thanh tra",
          });

        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
  }

  loadPlans() {
    this.teamService.getComboboxInspection(this.planCode).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.planList = result.data;
        this.planList.unshift({
          code: "",
          name: "Tất cả kế hoạch thanh tra",
          });

        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
  }

  onChangeInspection($event){
    this.selectedInspection = $event.data;
    let extendUrl = "";
    if (this.selectedInspection?.code) {
      extendUrl += `&inspectionCode=${this.selectedInspection.code}`;
    }
    if (this.selectedPlan?.code) { 
      extendUrl += `&planCode=${this.selectedPlan.code}`
    };
    this.extendUrl = extendUrl;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, extendUrl);
  }

  onChangePlan($event){
    this.selectedPlan = $event.data;
    let extendUrl = "";
    if (this.selectedInspection?.code) {
      extendUrl += `&inspectionCode=${this.selectedInspection.code}`;
    }
    if (this.selectedPlan?.code) { 
      extendUrl += `&planCode=${this.selectedPlan.code}`
    };
    this.extendUrl = extendUrl;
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
    this.basicService.replaceUrlParamsV2(currentUrl, data);
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey,this.extendUrl);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey,this.extendUrl);
  }

  loadData(page: number, pageSize: number,sort: string, sortBy:string, searchKey: string, extendUrl: string = ""){
    this.isShowLoading = true;
    this.teamService.getListPagingInspectionTeamsV2(page, pageSize, sort, sortBy, searchKey, extendUrl).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.changeUrl();
        let data = result.data as ListPagingModel;
        this.totalData = data.totalElements;
        this.showingData = data.content as InspectionTeamV2Model[];
        // this.getAllData(1,this.totalData,sort, sortBy, searchKey, extendUrl)
        // this.showingDataCustom = this.customShowingData(this.showingData);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  
  }

  // getAllData(page: number, pageSize: number,sort: string, sortBy:string, searchKey: string, extendUrl: string = ""){
  //   this.teamService.getListPagingInspectionTeamsV2(page, pageSize, sort, sortBy, searchKey, extendUrl).subscribe(rs => {
  //     this.isShowLoading = false;
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       let data = result.data as ListPagingModel;
  //       this.allData = data.content as InspectionTeamV2Model[];
  //       this.allDataCustom = this.customShowingData(this.allData);
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.isShowLoading = false;
  //     this.toast.error(error.message);
  //   })
  // }

  customShowingData(data: InspectionTeamV2Model[]){
    let returnData : InspectionTeamV2ModelCustom[] = [];
    let targetList : InspectionTeamV2Model[] = [];
    let plans: InspectionPlanV2Model[] = [];
    if(data.length > 0){
      if(data[0].plan){
        plans.push(data[0].plan)
      }
    }
    for(let i = 0;i<data.length;i++){
      if(data[i].plan){
        if(!plans.some(p=>p.id == data[i].plan.id)){
          plans.push(data[i].plan);
        }
      }
    }
    for(let i = 0;i<plans.length;i++){
      data.forEach(s=>{
        if(s.plan){
          if(s.plan.id == plans[i].id){
            targetList.push(s);
          }
        }
        })
        let dataCustom = {
          plan:plans[i],
          targets:targetList
        };
        returnData.push(dataCustom);
        targetList = [];

    }

    return returnData;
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

  // RowSpan
  // getRowSpan(data:InspectionTeamV2Model){
  //   let id = data.plan ? data.plan.id : '';
  //   let count = 1;
  //   this.showingData.forEach(s=>{
  //     if(s.plan){
  //       if(id != s.plan.id){
  //         count += 1;
  //       }
  //     }
      
  //   })
  //   return count;
  // }

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.objFields){
      if (field.code.toLowerCase() === code.toLowerCase()) {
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
    this.routerService.navigate([`inspection-v2/team_v2/team/create`], {queryParams: {}});
  }

  detail(data: InspectionTeamV2Model){
    this.routerService.navigate([`inspection-v2/team_v2/team/detail`, data.id], {queryParams: {}});
  }

  edit(data: InspectionTeamV2Model){
    this.routerService.navigate([`inspection-v2/team_v2/team/update`, data.id], {queryParams: {}});
  }

  handleGoToDiaryPage(data: InspectionTeamV2Model){
    this.routerService.navigate([`inspection-v2/team_v2/team`, data.id, `diary`], {queryParams: {}});
  }

  handleGoToActivitySupervisionPage(data: InspectionTeamV2Model){
    this.routerService.navigate([`inspection-v2/team_v2/team`, data.id, `activitySupervision`], {queryParams: {}});
  }

  handleGoToResultPage(data: InspectionTeamV2Model) {
    this.loadInspectionV2(data);
  }

  delete(data: InspectionTeamV2Model){
    this.title = "inspection-team-delete_title";
    this.subTitle = "inspection-team-delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(data.id);
  }

  submitDelete($event){
    let id = $event;
    this.teamService.deleteInspectionTeamV2(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-team-delete_success"));
        this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey,this.extendUrl);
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

  handleGoToConfigDeadlineModal(data) {
    this._configDeadlineModal.open(data)
  }

  outData() {
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
    this._configDeadlineModal.close();
  }

  loadInspectionV2(data) {
    this.planService.getDetailInspectionV2(data.inspection.id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let inspectionDetail = result.data;
        if (inspectionDetail.inspectionType.code == InspectionType.ADMINISTRATIVE) {
          this.listTargets = inspectionDetail.administrativeTargets
        } else {
          this.listTargets = inspectionDetail.specializationTargets
        }

        // listTarget.length > 0 => routing result
        if (this.listTargets.length > 0) {
          this.routerService.navigate([`inspection-v2/team_v2/team/result`], {queryParams: {
            inspectionTeamId: data.id,
            inspectionId: data.inspection["id"]
          }});
        } else {
          this.toast.error(this.translate.instant('inspection-result-error'));
        }

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}
