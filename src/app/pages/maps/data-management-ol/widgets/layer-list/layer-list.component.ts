import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import {
  LayerListModel,
  LayerGroupModel,
} from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { AuthService } from '@core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'layer-list',
  templateUrl: './layer-list.component.html',
  styleUrls: ['./layer-list.component.scss'],
})
export class LayerListComponent implements OnInit {
  //#region Input, Output

  @Input() set listLayers(value: LayerListModel[]) {
    this._listLayers = value?.filter((layer) =>
      this.checkPermission(layer, this._permissionViewType)
    );
  }
  get listLayers() {
    return this._listLayers;
  }
  @Input() set layerGroupData(value: LayerGroupModel[]) {
    this._layerGroupData = value?.map((group) => {
      const validChildren = group.childrend.filter((layer) =>
        this.checkPermission(layer, this._permissionViewType)
      );
      return { ...group, childrend: validChildren };
    });
  }
  get layerGroupData() {
    return this._layerGroupData;
  }

  @Output() onChecked = new EventEmitter<object>();
  @Output() onToggleQHPKSDD = new EventEmitter<boolean>();
  @Output() onZoomToLayer = new EventEmitter<object>();
  @Output() onOpenSummaryModal = new EventEmitter<object>();
  @Output() onClose = new EventEmitter<object>();

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDA;

  //#endregion

  //#region Variable

  private _listLayers: LayerListModel[] = [];
  private _layerGroupData: LayerGroupModel[] = [];

  //permission
  _permissionViewType: PermissionType = PermissionType.view;

  _widgetSize: string = 'md';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  searchKey: string = '';
  isHiddenLayerList: boolean = true;
  isCheckAll: boolean = false;
  selectedLayers: string[] = [];
  isCollapseDataLayer: boolean = false;
  // currentUri: string = window.location.origin;

  isCollapseZoningLayer: boolean = false;
  isShowQHPKSDD: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _pubSubService: PubSubService,
    private _toastrService: ToastrService,
    private _userPermService: UserPermissionService,
    private _dynamicByAreaService: DynamicByAreaService,
    private _basicService: BasicService
  ) {
    //subcribes when search select layer and turn layer visible
    this._pubSubService.onSelectLayerSubjectEvent.subscribe((data) => {
      let objData = data as LayerListModel;
      this.handleToggleLayer(objData, true);
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleToggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  handleToggleQHPKSDD() {
    this.isShowQHPKSDD = !this.isShowQHPKSDD;
    this.onToggleQHPKSDD.emit(this.isShowQHPKSDD);
  }

  handleToggleAllLayer(data: LayerListModel[], isVisible: boolean) {
    this.selectedLayers = [];
    for (let item of data) {
      if (isVisible) {
        this.selectedLayers.push(item.id);
      } else {
        this.selectedLayers = Basic.removeObj(this.selectedLayers, item);
      }
    }
    this.isCheckAll = isVisible;
    this.onChecked.emit({
      type: 'all',
      data: this.listLayers,
      checked: isVisible,
    });
  }

  handleToggleAllLayerGroup($event: any, group: LayerGroupModel) {
    const isVisible = $event.target.checked;
    if (isVisible)
      this.selectedLayers = [
        ...this.selectedLayers,
        ...group.childrend.map((child) => child.id),
      ];
    else
      this.selectedLayers = this.selectedLayers.filter((layerId) =>
        group.childrend.every((child) => child.id !== layerId)
      );

    this.onChecked.emit({
      type: 'multiple',
      data: this.listLayers.filter((layer) =>
        this.selectedLayers.includes(layer.id)
      ),
      checked: isVisible,
    });
  }

  handleToggleLayer(data: LayerListModel, isVisible: boolean) {
    if (isVisible) {
      this.selectedLayers.push(data.id);
    } else {
      this.selectedLayers = Basic.removeData(this.selectedLayers, data.id);
    }
    this.onChecked.emit({
      type: 'single',
      data: [data],
      checked: isVisible,
    });
    this.isCheckAll = this.isCheckAllLayer();
  }

  handleCollapseDataLayer() {
    this.isCollapseDataLayer = !this.isCollapseDataLayer;
  }

  handleCollapseZoningLayer() {
    this.isCollapseZoningLayer = !this.isCollapseZoningLayer;
  }

  handleZoomToLayer(layer: LayerListModel) {
    this.onZoomToLayer.emit(layer);
  }

  handleOpenSummaryModal($event) {
    const layer = $event as LayerListModel;
    this.onOpenSummaryModal.emit(layer);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  open() {
    this.isHiddenLayerList = false;
    this._widgetSize = 'md';
  }

  close() {
    this.isHiddenLayerList = true;
    this.onClose.emit();
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermissionForMap(objClass, type);
  }

  initCheckbox(item) {
    return Basic.isArrayIncludesObject(this.selectedLayers, item);
  }

  isCheckAllLayer() {
    let data = [] as string[];
    for (let item of this.listLayers) {
      data.push(item.id);
    }
    return data.every((v) => this.selectedLayers.includes(v));
  }

  isValid(objClassCode) {
    const isActiveForLDG = this._basicService.isActiveForLDG();
    const listValidObjClass = ['IndustrialCluster', 'Market', 'PetrolStation'];
    const result = isActiveForLDG && listValidObjClass.includes(objClassCode);
    return result;
  }

  isCheckAllLayerGroup(group: LayerGroupModel) {
    return group.childrend.every((child) =>
      this.selectedLayers.includes(child.id)
    );
  }

  //#endregion
}
