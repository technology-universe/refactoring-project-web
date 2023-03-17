import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { LayerGroupModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { CreateLayerModalComponent } from './create-layer-modal/create-layer-modal.component';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DetailLayerModalComponent } from './detail-layer-modal/detail-layer-modal.component';
import { Basic } from '@app/core/lib/basic';
import { UpdateLayerModalComponent } from './update-layer-modal/update-layer-modal.component';
import { LayerStatusComponent } from './layer-status/layer-status.component';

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
  isLoading : boolean = true;
  //pagination
  page: number = 1;
  pageSize: number = 10;

  @ViewChild(CreateLayerModalComponent) _createLayerModal: CreateLayerModalComponent;
  @ViewChild(UpdateLayerModalComponent) _updateLayerModal: UpdateLayerModalComponent;
  @ViewChild(DetailLayerModalComponent) _detailLayerModal: DetailLayerModalComponent;
  @ViewChild(LayerStatusComponent) _layerStatusComponent: LayerStatusComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  title: string = "group_layer-group_config_delete_title";
  subTitle: string = "group_layer-group_config_delete_subtitle";
  modalType: string = "delete";

  constructor(private authService: AuthService, public toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService) { }

  ngOnInit(): void {

  }

  async subscribeForSelectionGroup(group: LayerGroupModel) {
    this.selectedGroup = group;
    this.page = 1;
    this.showLayerChild = await this.getShowLayerChild();
    this.hideLayerChild = await this.getHideLayerChild();
    this.totalShowLayers = this.showLayerChild.length;
    this.totalHideLayers = this.hideLayerChild.length;
  }

  async getShowLayerChild(){
    return this.selectedGroup.childrend.filter(item=>{
      return item.status ? item.status.code == '1' : '';
    }).sort((a,b) => (a.seqNumInGroup < b.seqNumInGroup) ? -1 : 1);
  }

  async getHideLayerChild(){
    return this.selectedGroup.childrend.filter(item=>{
      return item.status ? item.status.code == '0' : '';
    }).sort((a,b) => (a.seqNumInGroup < b.seqNumInGroup) ? -1 : 1);
  }

  async changeTab($event) {
    this.isShow = $event.nextId == 'show' ? true : false;
  }

  handleAction(action: any){
    switch(action.action){
      case 'detail':
        this.openDetailModal(action.layer);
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
    this.update(layer);
  }

  hideLayer(layer: any){
    // ẩn lớp dữ liệu - cập nhật status = 0;
    layer.status.code = '0';
    this.update(layer);
  }

  openCreateModal(){
    this._createLayerModal.open(this.selectedGroup);
  }

  openDetailModal(layer:any){
    this._detailLayerModal.open(layer)
  }
  openUpdateModal(layer:any){
    this._updateLayerModal.open(layer);
  }
  openDeleteModal(layer: any){
    this._deleteModal.open(layer);
  }

  changePage($event) {
    this.page = $event as number;
  }

  submitAddLayers($event){
    let layersToAdd = $event.selectionLayers as LayerListModel[];
    for (let i = 0; i < layersToAdd.length; i++ ) { 
      if (i == (layersToAdd.length - 1)) this.create(layersToAdd[i].id, true);
      else this.create(layersToAdd[i].id, false);
    }
  }

  create(layerId: string, isLastLayer: boolean) {
    this.layerListService.addLayerToGroupLayer(this.selectedGroup.code, layerId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (isLastLayer) {
          this.toast.success(this.translate.instant("group_layer-group_config_add_layer_success"));
          this._createLayerModal.close();
          this.onActionSuccess.emit(this.selectedGroup);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(layer:any) {
    this.layerListService.updateStatusLayer(layer).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if(layer.status.code == '0'){
          this.toast.success(this.translate.instant("layer-config_update_success"));
          this._updateLayerModal.close();// lỗi 
        }
        if(layer.status.code == '1'){
          this.toast.success(this.translate.instant("layer-config_update_on_status_success"));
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

}
