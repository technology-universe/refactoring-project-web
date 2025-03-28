import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { environment } from '@env/environment';
import { ExtendedDataService } from '@app/pages/industrial-promotion/shared/services/extended-data.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-param',
  templateUrl: './param.component.html',
  styleUrls: ['./param.component.scss']
})
export class ParamComponent implements OnInit {
  currentLayer: LayerListModel = new LayerListModel();
  currentObjFields: LayerFieldsModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = this.currentMenuRoute.replace("/sys-param/", "");
  
  // Replace showingData with groupedData
  groupedData: any[] = [];
  showingFields: any[] = ["code", "name", "catParameter", "description", "value", "domain"];
  totalData: number = 0;
  
  groupByFieldOptions: any[] = [];
  selectedGroupByField: any;
  expandedGroups: { [key: string]: boolean } = {};

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShowLoading: boolean = false;

  // Pagination
  page: number;
  pageSize: number = 10;

  // Search
  searchKey: string = "";

  // Sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;
  environment = environment;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  constructor(
    private extendedDataService: ExtendedDataService,
    private authService: AuthService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    private userPermService: UserPermissionService,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "desc";
      this.sortBy = data.sortBy ? data.sortBy : "createdAt";
    });
  }

  ngOnInit(): void {
    this.groupByFieldOptions = [
      { code: "DomainId", name: "Khu vực" },
      { code: "CatParamId", name: "Loại tham số" },
    ];
    this.selectedGroupByField = this.groupByFieldOptions?.[0];
    this.loadObjClassData();
    this.loadObjFieldsData();
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey, this.selectedGroupByField.code);
  }

  handleChangeGroupByField($event) {
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey, this.selectedGroupByField.code);
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this.userPermService.checkPermission(objClass, type);
  }

  loadObjClassData() {
    this.extendedDataService.getExtendedObjClassByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.currentLayer = result.data[0] as LayerListModel;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  loadObjFieldsData() {
    this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.currentObjFields = result.data;
        this.showingFields = this.filterObjFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  loadData(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string, groupByField: string) {
    this.isShowLoading = true;
    this.extendedDataService.getListPagingSysParam(layerCode, page, sort, sortBy, searchKey, groupByField).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        let data = result.data as any;
        this.groupedData = data.content || [];
        this.totalData = data.totalElements || 0;
        this.groupedData.forEach(group => {
          this.expandedGroups[group.key.id] = true; 
        });
        this.changeUrl();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    });
  }
  toggleGroup(groupId: string) {
    this.expandedGroups[groupId] = !this.expandedGroups[groupId];
  }
  changeUrl() {
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey
    });
  }

  back() {
    this.routerService.navigate([`/sys-param/${this.extendedCode}`], { queryParams: {} });
  }

  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(" ");
    if (date.length === 1) return date[0];
    else return date[1];
  }

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel();
    for (let field of this.currentObjFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    return objField.name;
  }

  returnData(data: any, item: any) {
    const modifiedItem = item.code.charAt(0).toLowerCase() + item.code.slice(1);
    let obj = data[modifiedItem] ? data[modifiedItem] : '';
    if (obj instanceof Object) {
      return obj.name;
    }
    return data[modifiedItem];
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey, this.selectedGroupByField.code);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey, this.selectedGroupByField.code);
  }

  create() {
    this.routerService.navigate([`sys-param/${this.extendedCode}/create`], { queryParams: {} });
  }

  detail(id: string) {
    this.routerService.navigate([`sys-param/${this.extendedCode}/detail`, id], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate([`sys-param/${this.extendedCode}/update`, id], { queryParams: {} });
  }

  delete(id: string) {
    this.title = "global_delete_title";
    this.subTitle = "global_delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(id);
  }

  submitDelete($event) {
    let id = $event;
    this.extendedDataService.deleteDataSysParam(this.extendedCode, id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.toast.success(this.translate.instant("global_delete_success"));
        this._deleteModal.close();
        this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey, this.selectedGroupByField.code);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }
  filterObjFields() {
    return Basic.filterObjFields(this.currentObjFields, ObjectFieldShowType.List);
  }
}