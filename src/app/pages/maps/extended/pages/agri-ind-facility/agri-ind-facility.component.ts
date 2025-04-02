import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { AgriIndFacilityModel } from '../../shared/models/extended-data.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { environment } from '@env/environment';

@Component({
  selector: 'app-agri-ind-facility',
  templateUrl: './agri-ind-facility.component.html',
  styleUrls: ['./agri-ind-facility.component.scss']
})
export class AgrialIndustrialFacilityComponent implements OnInit {
  currentLayer: LayerListModel = new LayerListModel;
  currentObjFields: LayerFieldsModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = this.currentMenuRoute.replace("/data-management/extended/", "");
  showingData: AgriIndFacilityModel[] = [];
  showingFields : any[] = ['code','name', 'address', 'district', 'ward', 'status'];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  @ViewChild('descriptionText', { static: false }) descriptionText!: ElementRef<HTMLSpanElement>;
  title: string;
  subTitle: string;
  modalType: string;
  environment = environment;
  isExpanded = false;
  showMore = false;
  hasOverflow = false; 

  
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
    public translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "desc";
      this.sortBy = data.sortBy ? data.sortBy : "createdAt";
    })
  }

  ngOnInit(): void {
    this.loadObjClassData();
    this.loadObjFieldsData();
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }
  ngAfterViewInit() {
    this.checkOverflow();
  }

  checkOverflow() {
    const checkElement = () => {
      if (this.descriptionText?.nativeElement && this.currentLayer?.decription) {
        const element = this.descriptionText.nativeElement;
        // Chỉ kiểm tra overflow khi chưa mở rộng (isExpanded = false)
        if (!this.isExpanded) {
          this.hasOverflow = element.scrollHeight > element.clientHeight;
        }
        this.showMore = this.hasOverflow;
        this.cdr.detectChanges();
      } else {
        setTimeout(checkElement, 100);
      }
    };
    setTimeout(checkElement, 0);
  }

  toggleExpand() {
    this.isExpanded = !this.isExpanded;
    // Không gọi checkOverflow() ở đây để giữ showMore không đổi
  }
  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this.userPermService.checkPermission(objClass, type)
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
    })
  }

  loadObjFieldsData() {
    this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.currentObjFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    this.isShowLoading = true;
    this.extendedDataService.getListPaging(layerCode, page, sort, sortBy, searchKey).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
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

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // }, {
    //   key: "sort",
    //   value: this.sort
    // }, {
    //   key: "sortBy",
    //   value: this.sortBy
    // }, {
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

  back() {
    this.routerService.navigate([`data-management/extended`], { queryParams: {} });
  }

  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(" ");
    if (date.length === 1) return date[0];
    else return date[1]
  }

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel;
    for (let field of this.currentObjFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    return objField.name;
  }

  returnData(data:any, item:string){
      let obj = data[item] ? data[item] : '';
      if (obj instanceof Object) {
        return obj.name;
      }
      return data[item];
  }

  returnStatus(data,item:string){
    if(data[item]){
      data[item].statusUI = JSON.parse(data[item].styleUI);
      return data[item]
    }
    return '';
  }
  changePage($event) {
    this.page = $event as number;
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  create() {
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/create`], { queryParams: {} });
  }

  detail(id: string) {
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/detail`, id], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/update`, id], { queryParams: {} });
  }

  delete(id: string) {
    this.title = "global_delete_title";
    this.subTitle = "global_delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(id)
  }

  submitDelete($event) {
    let id = $event;
    this.extendedDataService.deleteData(this.extendedCode, id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.toast.success(this.translate.instant("global_delete_success"));
        this._deleteModal.close();
        this.loadData(this.extendedCode, this.page, this.sort, this.sortBy, this.searchKey);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  viewMap(code: string){
    this.routerService.navigate([`data-management/extended/map-viewer`, this.extendedCode, code], {queryParams: {returnPage: this.page, returnSearch: this.searchKey}});
  }

  manageProduct(code: string) {
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/AgrialProductManage`, code], { queryParams: {} });
  }

  manageFund(code: string) {
    this.routerService.navigate([`data-management/extended/${this.extendedCode}//AgrialFundManage`, code], { queryParams: {} });
  }
}
