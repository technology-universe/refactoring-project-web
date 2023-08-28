import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { LayerGroupModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
import { UpdateLayerModalComponent } from './update-layer-modal/update-layer-modal.component';
import { LayerStatusComponent } from './layer-status/layer-status.component';
import { Router } from '@angular/router';
import {Location} from '@angular/common'
import { collapseTextChangeRangesAcrossMultipleVersions } from 'typescript';
@Component({
  selector: 'layer-config',
  templateUrl: './layer-config.component.html',
  styleUrls: ['./layer-config.component.scss']
})
export class LayerConfigComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @Output() onActionSuccess = new EventEmitter<LayerGroupModel>();
  isShow: boolean = true;
  selectedGroup: LayerGroupModel = new LayerGroupModel;
  totalShowLayers: number = 0;
  totalHideLayers: number = 0;
  showLayerChild: any[] = [];
  hideLayerChild: LayerListModel[] = [];
  isShowDetail : boolean = false;
  layerId: string;
  isLoading : boolean = true;

  //search
  searchKey: string = "";

  //pagination
  page: number = 1;
  pageSize: number = 10;


  @ViewChild(UpdateLayerModalComponent) _updateLayerModal: UpdateLayerModalComponent;
  @ViewChild(LayerStatusComponent) _layerStatusComponent: LayerStatusComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  title: string = "group_layer-group_config_delete_title";
  subTitle: string = "group_layer-group_config_delete_subtitle";
  modalType: string = "delete";

  constructor(
    private authService: AuthService, 
    public toast: ToastrService, 
    public translate: TranslateService,
    private routerService: Router,
    private layerListService: LayerListService,
    private location: Location) { }

  ngOnInit(): void {

  }

  async search($event){
    this.page = 1;
    this.searchKey = decodeURIComponent($event.search_string).toLowerCase(); 
    this.showLayerChild = await this.getShowLayerChild();
    this.hideLayerChild = await this.getHideLayerChild();
  }


  async subscribeForSelectionGroup(group: LayerGroupModel) {
    this.isShowDetail = false;
    this.selectedGroup = group;
    this.page = 1;
    this.showLayerChild = await this.getShowLayerChild();
    this.hideLayerChild = await this.getHideLayerChild();
    this.totalShowLayers = this.showLayerChild.length;
    this.totalHideLayers = this.hideLayerChild.length;
  }

  async getShowLayerChild(){
    return this.selectedGroup.childrend.filter(item=>{
      return (item.status ? item.status.code == '1' : '') && (item.name.toLowerCase().includes(this.searchKey) || item.code.toLowerCase().includes(this.searchKey))
    }).sort((a,b) => (a.seqNumInGroup < b.seqNumInGroup || !b.seqNumInGroup) ? -1 : 1);
  }

  async getHideLayerChild(){
    return this.selectedGroup.childrend.filter(item=>{
      return (item.status ? item.status.code == '0' : '') && (item.name.toLowerCase().includes(this.searchKey) || item.code.toLowerCase().includes(this.searchKey))
    }).sort((a,b) => (a.seqNumInGroup < b.seqNumInGroup || !b.seqNumInGroup) ? -1 : 1);
  }

  async changeTab($event) {
    this.isShow = $event.nextId == 'show' ? true : false;
  }

  handleAction(action: any){
    switch(action.action){
      case 'detail':
        this.openDetail(action.layer);
        break;
      case 'update':
        this.openUpdateModal(action.layer);
        break;
      case 'delete':
        this.openDeleteModal(action.layer);
        break;
      case 'show':
        this.showLayer(action.layer);
        break;
      case 'hide':
        this.hideLayer(action.layer);
        break;
      default: break;
    }
  }

  showLayer(layer: any){
    // ẩn lớp dữ liệu - cập nhật status = 1;
    layer.status.code = '1';
    this.update(layer, 'show');
  }

  hideLayer(layer: any){
    // ẩn lớp dữ liệu - cập nhật status = 0;
    layer.status.code = '0';
    this.update(layer, 'hide');
  }

  openCreateModal(){
    this._updateLayerModal.open(this.selectedGroup.code,null,'create');
  }

  openDetail(layer:any){
    this.layerId = layer.id;
    this.isShowDetail = true;
    this.location.replaceState("system-management/layer-config/" + this.layerId);
  }
  openUpdateModal(layer:any){
    this._updateLayerModal.open(this.selectedGroup.code,layer, 'update');
  }
  openDeleteModal(layer: any){
    this._deleteModal.open(layer);
  }

  changePage($event) {
    this.page = $event as number;
  }


  create(layer:any) {
    this.layerListService.createStatusLayer(layer).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("layer-config_create_success"));
        this._updateLayerModal.close(); 
        this.onActionSuccess.emit(this.selectedGroup);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  updateHandle($event){
    if($event.action == 'create'){
      this.create($event.layer);
    }else{
      this.update($event.layer, $event.action);
    }
  }
  update(layer:any, action:string) {
    this.layerListService.updateStatusLayer(layer).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if(action == 'update'){
          this.toast.success(this.translate.instant("layer-config_update_success"));
          this._updateLayerModal.close();// lỗi 
        }
        if(action == 'show'){
          this.toast.success(this.translate.instant("layer-config_update_on_status_success"));
        }
        if(action == 'hide'){
          this.toast.success(this.translate.instant("layer-config_update_off_status_success"));
        } 
        // reload layer
        
        this.onActionSuccess.emit(this.selectedGroup);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  delete(layer:any) {
    layer.status.code = '2';
    this.layerListService.updateStatusLayer(layer).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("group_layer-group_config_delete_success"));
        this._deleteModal.close();
        this.onActionSuccess.emit(this.selectedGroup);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  closeDetail($event){
    this.isShowDetail = false;
    this.location.replaceState("system-management/layer-config");
  }
}
