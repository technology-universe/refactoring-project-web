import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { EnterpriseDpiModel } from '../../shared/models/extended-data.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';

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

  @ViewChild("confirmDeleteModal") _deleteModal: ConfirmModalComponent;
  @ViewChild("confirmGroupingModal") _groupingModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;

  constructor(private extendedDataService: ExtendedDataService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private userPermService: UserPermissionService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "asc";
        this.sortBy = data.sortBy ? data.sortBy : "code";
      })
    }

  ngOnInit(): void {
    this.loadObjClassData();
    this.loadObjFieldsData();
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  loadObjClassData(){
    try {
      this.extendedDataService.getExtendedObjClassByCode(this.extendedCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentLayer = result.data[0] as LayerListModel;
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

  loadObjFieldsData(){
    try {
      this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentObjFields = result.data;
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

  loadData(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string){
    this.isShowLoading = true;
    try {
      this.extendedDataService.getListPaging(layerCode, page, sort, sortBy, searchKey).subscribe(rs => {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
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
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  autoGrouping(){
    this.title = "extended-management-analytics_group_ent-title"
    this.subTitle = "extended-management-analytics_group_ent-subtitle"
    this.modalType = "normal"
    this._groupingModal.open("");
  }

  submitAutoGrouping(){
    this._groupingModal.close();
    try {
      this.extendedDataService.autoGroupingForEnterpriseDpi().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalAffected > 0) {
            this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
            this.toast.success(this.translate.instant("extended-management-analytics_group_ent-success").replace("{number}", result.data.totalAffected));
          } else {
            this.toast.info(this.translate.instant("extended-management-analytics_group_ent-no_ent"));
          }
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

  detail(id: string){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/detail`, id], {queryParams: {}});
  }

  edit(id: string){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/update`, id], {queryParams: {}});
  }

  delete(id: string){
    this.title = "global_delete_title";
    this.subTitle = "global_delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(id)
  }

  submitDelete($event) {
    let id = $event;
    try {
      this.extendedDataService.deleteData(this.extendedCode, id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_delete_success"));
          this._deleteModal.close();
          this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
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
