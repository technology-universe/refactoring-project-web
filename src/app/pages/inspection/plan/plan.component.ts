import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { saveAs } from 'file-saver';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PlanService } from '../shared/services/plan.service';
import { InspectionPlanModel } from '../shared/models/plan.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { BPService } from '@app/pages/system-management/business-process-config/shared/services/bp.service';
import { AdmstrProcedSectorModel } from '@app/pages/system-management/business-process-config/shared/models/bp.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { PopupWaringComponent } from './popup-waring/popup-waring.component';

@Component({
  selector: 'app-plan',
  templateUrl: './plan.component.html',
  styleUrls: ['./plan.component.scss']
})
export class PlanComponent implements OnInit {
  @ViewChild("selectboxYearListId") _selectboxYearList: SelectboxWSearchComponent;
  @ViewChild("selectboxObjClass") _selectboxObjClass: SelectboxWSearchComponent;
  @ViewChild("selectboxTargetList") _selectboxTarget: SelectboxWSearchComponent;



  code: string = "InspectionPlan";
  subCode: string = "";
  objClassCode: string = "";
  objClassSubCode: string = "";
  objFields: ObjectFieldModel[] = [];

  showingData: InspectionPlanModel[] = [];
  totalData: number = null;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  private targetLoaded$ = new BehaviorSubject<boolean>(false);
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
  @ViewChild(PopupWaringComponent) popupWaringComponent!: PopupWaringComponent;

  title: string;
  subTitle: string;
  modalType: string;

  selectedTarget:any = {};
  selectedField: any = {};
  selectedYear: any = {};
  yearValue: string = "";
  yearsList: any[] = [];
  fieldsList: AdmstrProcedSectorModel[] = [];
  objClassList: any[] = [];
  targetList: any[] = [];
  currentObjClass: ObjClassModel = new ObjClassModel;
  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;


  constructor(private routerService: Router, public activatedRoute: ActivatedRoute, private authService: AuthService, 
    private toast: ToastrService, private translate: TranslateService,
    private userPermService: UserPermissionService, private basicService: BasicService, 
    private layerListService: LayerListService,
    private planService: PlanService, private mainService: MainService, private bpService: BPService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "start";
        this.yearValue = data.year ? data.year : "";
        this.objClassCode = data.objClassCode ?  data.objClassCode : "";
        this.objClassSubCode = data.objClassSubCode ?  data.objClassSubCode : "";
        this.selectedField = data.selectedField ? JSON.parse(data.selectedField) : {};
        this.selectedTarget = data.selectedTarget ? JSON.parse(data.selectedTarget) : {};
      })
    }

  ngOnInit(): void {
    this.loadFields();
    this.loadYears();
    this.loadObjFields();
    this.loadObjClassData();
    this.loadTarget();
  }

  ngAfterViewInit(): void {
    let selectedYear = this.yearsList.filter((item) => item.id === this.yearValue)[0];
    if (selectedYear) {
      this._selectboxYearList.selectedRow(selectedYear);
    } else {
      this._selectboxYearList.selectedRow(this.objClassList[0]);
    }
    combineLatest([this.targetLoaded$]).subscribe(([targetLoaded]) => {
      if (targetLoaded) {
        if (this.selectedTarget && Object.keys(this.selectedTarget).length > 0) {
      this._selectboxTarget.selectedRow(this.selectedTarget);
    }else{
      this._selectboxTarget.selectedRow(this.targetList[0]);
    }
      }
    });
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
    });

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
        let selectedObjClass = this.objClassList.filter((item) => item.code === this.objClassCode)[0];
        if (selectedObjClass) {
          this._selectboxObjClass.selectedRow(selectedObjClass);
        } else {
          this._selectboxObjClass.selectedRow(this.objClassList[0]);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion
  loadTarget(){
    this.planService.getListInspectionPlans('','').subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if (result.code == 0) { // lọc theo đối tượng
        this.targetList = [];
        let allInspectionPlan = result.data as InspectionPlanModel[];
        allInspectionPlan.forEach(itemss=>{
          itemss.targets.forEach(items=>{
            if(!this.targetList.some(item=>{
              return item.code == items.code;
            })){
              this.targetList.push(items);
            }
          })    
        })
        this.targetList.unshift({
          code: "",
          id: "",
          name: "Tất cả đối tượng",
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
      this.targetLoaded$.next(true); 
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
      this.targetLoaded$.next(true);
    })     
    
  }
  //#region target

  //#endregion
  changeUrl(){
    // let currentUrl = window.location.pathname;
    // let data = [
    //   {
    //     key: "page",
    //     value: this.page
    //   },{
    //     key: "sort",
    //     value: this.sort
    //   },{
    //     key: "sortBy",
    //     value: this.sortBy
    //   },{
    //     key: "searchKey",
    //     value: this.searchKey
    //   },{
    //     key: "year",
    //     value: this.yearValue ? this.yearValue : ""
    //   },
    //   {
    //     key: "objClassCode",
    //     value: this.selectedField.code ? this.selectedField.code : ""
    //   },
    //   {
    //     key: "objClassSubCode",
    //     value: this.selectedField.subCode ? this.selectedField.subCode : ""
    //   }
    // ] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
      year: this.yearValue ? this.yearValue : "",
      objClassCode: this.selectedField.code ? this.selectedField.code : "",
      objClassSubCode:this.selectedField.subCode ? this.selectedField.subCode : "",
      targetCode: this.selectedTarget.code? this.selectedTarget.code : "",
      selectedField: this.selectedField ? JSON.stringify(this.selectedField) : "",
      selectedTarget: this.selectedTarget ? JSON.stringify(this.selectedTarget) : ""
    });
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, this.yearValue, this.selectedField, this.selectedTarget);  
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, this.yearValue, this.selectedField, this.selectedTarget);
  }

  loadData(page: number, pageSize: number, sort: string, sortBy:string, searchKey: string, year:string, selectedField,selectedTarget){
    let extendUrl = "";
    if (selectedField.code) extendUrl += `&fieldsCode=${selectedField.code}`;
    if(selectedTarget.code) extendUrl += `&targetCode=${selectedTarget.code}`;
    this.isShowLoading = true;
    this.planService.getListPagingInspectionPlans(page, pageSize,  sort, sortBy, searchKey, year, extendUrl).subscribe(rs => {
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
      this.toast.error(error.message);
    })
  }
  checkHasFinishTargets(finishTargets: string[] | null | undefined): boolean {
    return Array.isArray(finishTargets) && finishTargets.length > 0;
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

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  create(){
    this.routerService.navigate([`inspection/plan/create`], {
      queryParams: {
        objClassCode: this.selectedField.code ? this.selectedField.code : "",
        objClassSubCode: this.selectedField.subCode ? this.selectedField.subCode : "",
      }
    });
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
    if(this.checkHasFinishTargets(data.finishTargets)) this.popupWaringComponent.show();
    else this._deleteModal.open(data.id);
  }

  submitDelete($event){
    let id = $event;
    this.planService.deleteInspectionPlan(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-plan-delete_success"));
        this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, this.yearValue, this.selectedField, this.selectedTarget);
        this._deleteModal.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#region Filter
  loadFields(){
    this.bpService.listAdmstrProcedSectors("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.fieldsList = result.data;
        let data = {
          code: "",
          name: this.translate.instant("inspection-plan-selectbox_field_title"),
          lgspId: "",
          syncStatus: "",
          syncDate: "",
          id: ""
        } as AdmstrProcedSectorModel;
        this.fieldsList.unshift(data);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }


  onSelectField($event){
    this.selectedField = $event.data;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, this.yearValue, this.selectedField, this.selectedTarget);
  }
  onSelectTarget($event){
    this.selectedTarget = $event.data;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, this.yearValue, this.selectedField, this.selectedTarget);
  }
  loadYears(){
    this.yearsList = this.basicService.getYearsList(true);
  }

  onChangeYear($event){
    this.selectedYear = $event.data;
    this.yearValue = this.selectedYear.id;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, this.yearValue, this.selectedField, this.selectedTarget);
  }

  exportExcel() {
    this.planService.exportExcelPlan(this.yearValue ?? "", this.selectedField?.code ?? "", this.selectedTarget?.code ?? "").subscribe(res => {
      saveAs(res, "InspectionPlan-" + new Date().toISOString().slice(0, 10));
    }, error => {
      this.toast.error(error.message);
    });
  }
  //#endregion
}
