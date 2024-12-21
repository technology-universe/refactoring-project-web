import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {
  LayerListModel,
  LayerGroupModel,
} from '@shared/models/layerlist.model';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { WidgetSize } from '../../shared/configs/widget-size.config';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';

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
    this.getLayers();
    this.getPlanningLayers();
  }
  get layerGroupData() {
    return this._layerGroupData;
  }

  @Output() onChecked = new EventEmitter<object>();
  @Output() onZoomToLayer = new EventEmitter<object>();
  @Output() onClose = new EventEmitter<object>();

  //#endregion

  //#region Constant

  readonly WIDGET_SIZE = WidgetSize;

  //#endregion

  //#region Variable

  private _listLayers: LayerListModel[] = [];
  private _layerGroupData: LayerGroupModel[] = [];

  listLayer: LayerListModel[] = [];
  listPlanningLayer: LayerListModel[] = [];

  layerGroup: LayerGroupModel[] = [];
  layerPlanningGroup: LayerGroupModel[] = [];

  //permission
  _permissionViewType: PermissionType = PermissionType.view;

  _widgetSize: string = WidgetSize.MD;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  searchKey: string = '';
  isHiddenLayerList: boolean = true;
  isCheckAll: boolean = false;
  selectedLayers: LayerListModel[] = [];
  isCollapseDataLayer: boolean = false;
  isCollapsePlanningDataLayer: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _pubSubService: PubSubService,
    private _userPermService: UserPermissionService
  ) {
    //subcribes when search select layer and turn layer visible
    this._pubSubService.onSelectLayerSubjectEvent.subscribe(
      (data: LayerListModel) => {
        this.handleToggleLayer([data], true);
      }
    );
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleToggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  handleToggleLayer(data: LayerListModel[], isVisible: boolean) {
    if (isVisible) {
      const validData = data.filter(
        (layer) => !this.selectedLayers.includes(layer)
      );
      this.selectedLayers = [...this.selectedLayers, ...validData];
    } else {
      this.selectedLayers = this.selectedLayers.filter(
        (selectedLayer) => !data.includes(selectedLayer)
      );
    }

    this.onChecked.emit({
      data: this.selectedLayers,
      checked: isVisible,
    });
  }

  handleZoomToLayer(layer: LayerListModel) {
    this.onZoomToLayer.emit(layer);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  open() {
    this.isHiddenLayerList = false;
    this._widgetSize = WidgetSize.MD;
  }

  close() {
    this.isHiddenLayerList = true;
    this.onClose.emit();
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermissionForMap(objClass, type);
  }

  getLayers() {
    this.listLayer = this.listLayers.filter(
      (layer) => layer.extra && !JSON.parse(layer.extra)?.isPlaning
    );
    this.layerGroup = this.layerGroupData.map((group) => ({
      ...group,
      childrend: group.childrend.filter(
        (layer) => layer.extra && !JSON.parse(layer.extra)?.isPlaning
      ),
    }));
  }

  getPlanningLayers() {
    this.listPlanningLayer = this.listLayers.filter(
      (layer) => layer.extra && JSON.parse(layer.extra)?.isPlaning
    );
    this.layerPlanningGroup = this.layerGroupData.map((group) => ({
      ...group,
      childrend: group.childrend.filter(
        (layer) => layer.extra && JSON.parse(layer.extra)?.isPlaning
      ),
    }));
  }

  //#endregion
}
