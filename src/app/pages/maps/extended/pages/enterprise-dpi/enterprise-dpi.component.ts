import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { EnterpriseDpiModel, FilterEntDPIModel } from '../../shared/models/extended-data.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { FilterModalComponent } from './filter-modal/filter-modal.component';
import { FilterComponent } from './filter/filter.component';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'app-enterprise-dpi',
  templateUrl: './enterprise-dpi.component.html',
  styleUrls: ['./enterprise-dpi.component.scss']
})
export class EnterpriseDpiComponent implements OnInit {
  currentLayer: LayerListModel = new LayerListModel;
  currentObjFields: LayerFieldsModel[] = [];
  extendedCode: string = window.location.pathname.replace("/data-management/extended/", "");
  showingData: EnterpriseDpiModel[] = [];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "code";

  @ViewChild(FilterModalComponent) _filterModal: FilterModalComponent;
  @ViewChild(FilterComponent) _filterComp: FilterComponent;
  @ViewChild("confirmGroupingModal") _groupingModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;

  //filter
  isShowFilter: boolean = false;
  filterData: FilterEntDPIModel = new FilterEntDPIModel;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;

  constructor(private extendedDataService: ExtendedDataService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private userPermService: UserPermissionService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "asc";
        this.sortBy = data.sortBy ? data.sortBy : "code";
        this.filterData.minCharterCapital = (data.minCharterCapital && data.minCharterCapital != "null") ? parseFloat(data.minCharterCapital) : null;
        this.filterData.maxCharterCapital = (data.maxCharterCapital && data.maxCharterCapital != "null") ? parseFloat(data.maxCharterCapital) : null;
        this.filterData.typeCode = data.typeCode ? data.typeCode : "";
        this.filterData.nationalityCode = data.nationalityCode ? data.nationalityCode : "";
        this.filterData.mainSectorCode = data.mainSectorCode ? data.mainSectorCode : "";
        this.filterData.group1 = data.group1 ? data.group1 : "";
        this.filterData.group2 = data.group2 ? data.group2 : "";
      })
    }

  ngOnInit(): void {
    this.loadObjClassData();
    this.loadObjFieldsData();
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  loadObjClassData(){
    this.extendedDataService.getExtendedObjClassByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentLayer = result.data[0] as LayerListModel;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadObjFieldsData(){
    this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData(page: number, sort: string, sortBy: string, searchKey: string, filterData: FilterEntDPIModel){
    this.isShowLoading = true;
    this.extendedDataService.getListPagingEntDPI(
      page, sort, sortBy, searchKey, 
      typeof filterData.minCharterCapital == "number" ? filterData.minCharterCapital : null, 
      typeof filterData.maxCharterCapital == "number" ? filterData.maxCharterCapital : null, 
      filterData.typeCode ? filterData.typeCode : "", 
      filterData.nationalityCode ? filterData.nationalityCode : "", 
      filterData.mainSectorCode ? filterData.mainSectorCode : "",
      filterData.supportIndustryId ? filterData.supportIndustryId : "",
      filterData.group1 ? filterData.group1 : "", 
      filterData.group2 ? filterData.group2 : ""
    ).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.showingData = data.content;
        this.totalData = data.totalElements;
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
    //   key: "minCharterCapital",
    //   value: typeof this.filterData.minCharterCapital ? this.filterData.minCharterCapital : null
    // },{
    //   key: "maxCharterCapital",
    //   value: typeof this.filterData.maxCharterCapital ? this.filterData.maxCharterCapital : null
    // },{
    //   key: "typeCode",
    //   value: this.filterData.typeCode ? this.filterData.typeCode : ""
    // },{
    //   key: "nationalityCode",
    //   value: this.filterData.nationalityCode ? this.filterData.nationalityCode : ""
    // },{
    //   key: "mainSectorCode",
    //   value: this.filterData.mainSectorCode ? this.filterData.mainSectorCode : ""
    // },{
    //   key: "group1",
    //   value: this.filterData.group1 ? this.filterData.group1 : ""
    // },{
    //   key: "group2",
    //   value: this.filterData.group2 ? this.filterData.group2 : ""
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
        searchKey: this.searchKey,
        minCharterCapital: typeof this.filterData.minCharterCapital ? this.filterData.minCharterCapital : null,
        maxCharterCapital: typeof this.filterData.maxCharterCapital ? this.filterData.maxCharterCapital : null,
        typeCode: this.filterData.typeCode ? this.filterData.typeCode : "",
        nationalityCode: this.filterData.nationalityCode ? this.filterData.nationalityCode : "",
        mainSectorCode: this.filterData.mainSectorCode ? this.filterData.mainSectorCode : "",
        group1: this.filterData.group1 ? this.filterData.group1 : "",
        group2: this.filterData.group2 ? this.filterData.group2 : ""
      },
      queryParamsHandling: 'merge'  // Merge new params with existing params
      })
  }

  back(){
    this.routerService.navigate([`data-management/extended`], {queryParams: {}});
  }

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel;
    for (let field of this.currentObjFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    return objField.name;
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
  }

  autoGrouping(){
    this.title = "extended-management-analytics_group_ent-title"
    this.subTitle = "extended-management-analytics_group_ent-subtitle"
    this.modalType = "normal"
    this._groupingModal.open("");
  }

  submitAutoGrouping(){
    this._groupingModal.close();
    this.extendedDataService.autoGroupingForEnterpriseDpi().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._groupingModal.close();
        if (result.data.totalAffected > 0) {
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
          this.toast.success(this.translate.instant("extended-management-analytics_group_ent-success").replace("{number}", result.data.totalAffected));
        } else {
          this.toast.info(this.translate.instant("extended-management-analytics_group_ent-no_ent"));
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    }) 
  }

  detail(id: string){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/detail`, id], {queryParams: {}});
  }

  edit(id: string){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/update`, id], {queryParams: {}});
  }

  //#region filter modal
  openFilterModal(){
    this.isShowFilter = !this.isShowFilter;
    if (this.isShowFilter) this._filterComp.show(this.filterData);
    else this._filterComp.hide();
    
  }

  submitFilter($event){
    this.filterData = $event as FilterEntDPIModel;
    this.page = 1;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
  }

  cancelFilter(){
    this.filterData = {
      maxCharterCapital: null,
      minCharterCapital: null,
      typeCode: "",
      typeSectorCode: "",
      mainSectorCode: "",
      supportIndustryId: "",
      group1: "",
      group2: "",
      nationalityCode: ""
    };
    if (this.isShowFilter) this._filterComp.show(this.filterData);
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
  }

  checkShowingCancelFilterBtn(){
    if (typeof this.filterData.maxCharterCapital === "number") return true;
    if (typeof this.filterData.minCharterCapital === "number") return true;
    if (this.filterData.typeCode) return true;
    if (this.filterData.mainSectorCode) return true;
    if (this.filterData.group1) return true;
    if (this.filterData.group2) return true;
    if (this.filterData.nationalityCode) return true;
    return false;
  }
  //#endregion

  onExportExcel(){
    this.export(this.searchKey, this.filterData);
  }

  export(searchKey: string, filterData: FilterEntDPIModel){
    this.isShowLoading = true;
    this.extendedDataService.exportExcelEntDPI(
      searchKey, 
      typeof filterData.minCharterCapital == "number" ? filterData.minCharterCapital : null, 
      typeof filterData.maxCharterCapital == "number" ? filterData.maxCharterCapital : null, 
      filterData.typeCode ? filterData.typeCode : "", 
      filterData.nationalityCode ? filterData.nationalityCode : "", 
      filterData.mainSectorCode ? filterData.mainSectorCode : "",
      filterData.supportIndustryId ? filterData.supportIndustryId : "",
      filterData.group1 ? filterData.group1 : "", 
      filterData.group2 ? filterData.group2 : ""
    ).subscribe(rs => {
      this.isShowLoading = false;
      Basic.exportExcel(rs, this.extendedCode);
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }
}
