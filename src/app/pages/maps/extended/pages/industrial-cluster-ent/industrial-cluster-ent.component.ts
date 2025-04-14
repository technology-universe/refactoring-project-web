import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ChangeURLModel, KeyValueModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { IndustrialClusterEnt } from '@app/pages/maps/extended/shared/models/extended-data.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { SearchService } from '@app/pages/maps/data-management-ol/shared/services/search.service';
import { MapModalComponent } from './map-modal/map-modal.component';
import { ChildsComponent } from './childs/childs.component';
import { MapService } from '@app/core/map/services/map.service';
import TileSource from 'ol/source/Tile';
import { VectorImage, Tile } from 'ol/layer';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Map, Overlay, View, Geolocation, Feature } from 'ol';
import { Circle, Geometry, MultiPolygon, Point, Polygon } from 'ol/geom';
import { environment } from '@env/environment';
@Component({
  selector: 'app-industrial-cluster-ent',
  templateUrl: './industrial-cluster-ent.component.html',
  styleUrls: ['./industrial-cluster-ent.component.scss']
})
export class ICEComponent implements OnInit {
  objClass: LayerListModel = new LayerListModel;
  parentObjClass: LayerListModel = new LayerListModel;
  headers:  LayerFieldsModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = this.currentMenuRoute.replace("/data-management/extended/", "");

  industrialClusterCode:string = 'IndustrialCluster';
  selectedIndustrialCluster:any = {code: "all"};
  showingData: IndustrialClusterEnt[] = [];
  industrialClusterList: any[] = [];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  isShowLoading: boolean = false;
  isShowMap: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  environment = environment;

  notShowingFieldHeader: string[] = [...PopupConfig.notShowingExtendedIndustrialCluster];

  private _dataLayer: Tile<TileSource>;

  @ViewChild(MapModalComponent) _mapModal: MapModalComponent;
  @ViewChild(ChildsComponent) _childsMngModal: ChildsComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  title: string;
  subTitle: string;
  modalType: string;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  private _map: Map;
  private _view: View;
  private _singleHighlightLayer: VectorLayer<VectorSource>;

  constructor(
    private pubSubService: PubSubService,private mapService: MapService,
    private searchService: SearchService,private extendedDataService: ExtendedDataService,
    private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute,
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService,
    private userPermService: UserPermissionService) {
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.isShowMap = false;
    this.loadObjClass();
    this.loadParentObjClass();
    this.loadObjFieldsData();
    this.loadIndustrialClusterList();
    this.loadDataByCode(this.selectedIndustrialCluster.code, this.searchKey);
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  loadIndustrialClusterList(){
    this.searchService.searchCombobox(this.industrialClusterCode,'','name').subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.industrialClusterList = result.data;
        this.industrialClusterList.unshift({
          code:"all",
          name:'Tất cả cụm công nghiệp'
        })
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadParentObjClass(){
    this.extendedDataService.getExtendedObjClassByCode(this.industrialClusterCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as LayerListModel[];
        this.parentObjClass = data.find(d=>d.code.toLowerCase() == this.industrialClusterCode.toLowerCase())
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  loadObjClass(){
    this.extendedDataService.getExtendedObjClassByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as LayerListModel[];
        this.objClass = data.find(d=>d.code.toLowerCase() == this.extendedCode.toLowerCase())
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
        this.headers = result.data as LayerFieldsModel[];
        this.customHeader();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  customHeader(){
    if(this.notShowingFieldHeader.some(x=>x.toLowerCase() == 'economicsectors')){
      this.notShowingFieldHeader.push('economicsectors')
    }
    for (let field of this.headers){
      if (field.code.toLowerCase() === "shape") this.isShowMap = true;
      if (this.notShowingFieldHeader.includes(field.code.toLowerCase()) || !field.componentUI) this.headers = Basic.removeObj(this.headers, field);
    }
    // this.headers =  this.currentObjFields.filter(e => !this.notShowingFieldHeader.includes(e.code.toLowerCase()));
  }

  loadData(layerCode: string, page: number, sort: string, sortBy: string, searchKey: string){
    this.isShowLoading = true;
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
      this.toast.error(error.message);
    })
  }
  loadDataByCode(code:string, searchKey: string){
    this.isShowLoading = true;
    if(code == 'all'){
      this.extendedDataService.getAllIndClusEnt(searchKey).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.totalData = this.showingData.length;
          this.changeUrl();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        this.toast.error(error.message);
      })
    }else{
      this.extendedDataService.getIndClusEntByCode(code ,searchKey).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.totalData = this.showingData.length;
          this.changeUrl();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        this.toast.error(error.message);
      })
    }

  }

  changeUrl(){
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey
    });

  }

  back(){
    this.routerService.navigate([`data-management/extended`], {queryParams: {}});
  }

  //#region render value form Header and DataRow
  formatDateTime(datetime: string){
    let data = Basic.formatDateTime(datetime);
    let date = data.split(" ");
    if (date.length == 1) return date[0];
    else return date[1]
  }

  checkArray(header:any, data:any){
    let obj = data[Basic.lowercaseFirstLetter(header.code)];
    if(Array.isArray(obj)){
      return true
    }
    return false
  }

  renderValueByHeader(header: any, data:any) {
    let obj = data[Basic.lowercaseFirstLetter(header.code)] ? data[Basic.lowercaseFirstLetter(header.code)] : '';
    if(Array.isArray(obj)){
      if(obj.length > 0){
        let returnVal = '';
        for (let data of obj) {
          if (returnVal == "") returnVal = returnVal.concat(data.name);
          else returnVal = returnVal.concat("<br>" + data.name);
        }
        return returnVal;
      }
    }
    if (obj instanceof Object) {
      return obj.name;
    }
    if(obj && header.dataType && header.dataType.toLowerCase().includes('date')){
      return Basic.formatDateTime(obj);
    }
    return obj;
  }

  returnStatus(header: any, data:any){
    data['statusUI'] = JSON.parse(data[Basic.lowercaseFirstLetter(header.code)].styleUI);
    return  data['statusUI'];
  }

  checkExistStatus(header:any, data:any){
    if(header.code && header.code.toLowerCase().includes('status') && data[Basic.lowercaseFirstLetter(header.code)]['styleUI']){
      return true;
    }
    return false;
  }
  //#endregion

  changePage($event) {
    this.page = $event as number;
    this.changeUrl();
  }

  onChangeIndustrialCluster($event){
    this.selectedIndustrialCluster = $event.data;
    this.loadDataByCode(this.selectedIndustrialCluster.code, this.searchKey);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadDataByCode(this.selectedIndustrialCluster.code, this.searchKey);
  }

  //#region action
  create(){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/create`], {queryParams: {}});
  }

  detail(id: string){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/detail`, id], {queryParams: {}});
  }

  edit(data: any){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}/update`, data.id], {queryParams: {parentCode:data.code}});
  }

  delete(id: string){
    this.title = "global_delete_title";
    this.subTitle = "global_delete_subtitle";
    this.modalType = "delete";
    this._deleteModal.open(id)
  }

  submitDelete($event) {
    let id = $event;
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
      this.toast.error(error.message);
    })
  }

  viewMap(data:any){
    const parent = {
      parentData: this.industrialClusterList.find(i=>i.code == data.code),
      parentLayer: this.parentObjClass,
    };
    this._mapModal.open(data.shape, this.objClass, data, parent);
  }

  viewChild(childObjClassCode: string, data:any){
    let parentKeyValue = new KeyValueModel;
    if (childObjClassCode == "IndustrialClusterEntLog")
    parentKeyValue = {
      key: "entCode",
      value: data.entCode
    }
    const parent = {
      parentData: this.industrialClusterList.find(i=>i.code == data.code),
      parentLayer: this.parentObjClass,
    };
    this._childsMngModal.open(childObjClassCode, this.objClass, parentKeyValue, parent.parentData, parent.parentLayer)
  }

  onActionSuccess(){

  }
  //#endregion


}
