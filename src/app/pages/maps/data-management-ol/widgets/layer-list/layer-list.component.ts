import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerGroupModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { AuthService } from '@core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'layer-list',
  templateUrl: './layer-list.component.html',
  styleUrls: ['./layer-list.component.scss']
})
export class LayerListComponent implements OnInit {
  /******************************
   **Component hiển thị đồng bộ**
   **giao diện của layerlist*****
   ******************************/ 
  @Output() onChecked = new EventEmitter<object>();
  @Output() onToggleQHPKSDD = new EventEmitter<boolean>();
  @Output() onZoomToLayer = new EventEmitter<object>();
  @Output() onOpenSummaryModal = new EventEmitter<object>();
  @Output() onClose = new EventEmitter<object>();
  //permission
  _permissionViewType: PermissionType = PermissionType.view;
  
  _widgetSize: string = "md";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = "";
  searchKey: string = "";
  isHiddenLayerList: boolean = true;
  isCheckAll: boolean = false;
  listLayers: LayerListModel[] = [];
  selectedLayers: string[] = [];
  isCollapseDataLayer: boolean = false;
  // currentUri: string = window.location.origin;
  layerGroupData: LayerGroupModel[] = [];

  isCollapseZoningLayer: boolean = false;
  isShowQHPKSDD: boolean = false;
  
  constructor(public authService: AuthService, public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
    private toast:ToastrService, private userPermService: UserPermissionService, private _basicService: BasicService) { 
      //subcribes when search select layer and turn layer visible
      this.pubSubService.onSelectLayerSubjectEvent.subscribe(data=>{
        let objData = data as LayerListModel;
        this.toggleLayer(objData, true);
      });
  }

  ngOnInit(): void {
    this.loadData();
    this.loadDataByGroup();
  }

  loadData(){
    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        for (let layer of this.listLayers) {
          if (!this.checkPermission(layer, this._permissionViewType)) this.listLayers = Basic.removeObj(this.listLayers, layer);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadDataByGroup(){
    this.layerListService.getListByGroup("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.layerGroupData = result.data as LayerGroupModel[];
        this.layerGroupData.sort((g1, g2) =>
          g1.seqNum > g2.seqNum ? 1 : g1.seqNum < g2.seqNum ? -1 : 0
        );
        this.layerGroupData = this.layerGroupData.filter(layerGroup => layerGroup.show === '1');
        for (let group of this.layerGroupData) {
          group.childrend.sort((g1, g2) => g1.seqNumInGroup > g2.seqNumInGroup ? 1 : g1.seqNumInGroup < g2.seqNumInGroup ? -1 : 0);
          for (let child of group.childrend) {
            if (!this.checkPermission(child, this._permissionViewType)) group.childrend = Basic.removeObj(group.childrend, child);
          }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  open(){
    this.isHiddenLayerList = false;
    this._widgetSize = 'md';
  }

  close(){
    this.isHiddenLayerList = true;
    this.onClose.emit();
  }

  toggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  initCheckbox(item){
    return Basic.isArrayIncludesObject(this.selectedLayers, item)
  }

  toggleQHPKSDD(){
    this.isShowQHPKSDD = !this.isShowQHPKSDD;
    this.onToggleQHPKSDD.emit(this.isShowQHPKSDD)
  }

  toggleAllLayer(data: LayerListModel[], isVisible: boolean){
    this.selectedLayers = [];
    for (let item of data){
      if (isVisible){
        this.selectedLayers.push(item.id);      
      } else {
        this.selectedLayers = Basic.removeObj(this.selectedLayers, item)
      }
    }
    this.isCheckAll = isVisible;
    this.onChecked.emit({
      type: "all",
      data: this.listLayers,
      checked: isVisible
    })
  }

  toggleLayer(data: LayerListModel, isVisible: boolean){
    if (isVisible){
      this.selectedLayers.push(data.id);      
    } else {
      this.selectedLayers = Basic.removeData(this.selectedLayers, data.id)
    }
    this.onChecked.emit({
      type: "single",
      data: [data],
      checked: isVisible
    })
    this.isCheckAll = this.isCheckAllLayer();
  }

  isCheckAllLayer(){
    let data = [] as string[];
    for (let item of this.listLayers){
      data.push(item.id)
    }
    return data.every(v => this.selectedLayers.includes(v));
  }

  collapseDataLayer(){
    this.isCollapseDataLayer = !this.isCollapseDataLayer;
  }

  collapseZoningLayer(){
    this.isCollapseZoningLayer = !this.isCollapseZoningLayer;
  }

  zoomToLayer(layer: LayerListModel){
    this.onZoomToLayer.emit(layer)
  }

  handleOpenSummaryModal($event) {
    const layer = $event as LayerListModel;
    this.onOpenSummaryModal.emit(layer);
  }  

  isValid(objClassCode) {
    const isActiveForLDG = this._basicService.isActiveForLDG();
    const listValidObjClass = ['IndustrialCluster', 'Market', 'PetrolStation'];
    const result = isActiveForLDG && listValidObjClass.includes(objClassCode);
    return result;
  }
}
