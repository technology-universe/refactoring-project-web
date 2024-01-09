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

  //permission
  _permissionViewType: PermissionType = PermissionType.view;

  _widgetSize: string = 'md';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  searchKey: string = '';
  isHiddenLayerList: boolean = true;
  isCheckAll: boolean = false;
  listLayers: LayerListModel[] = [];
  selectedLayers: string[] = [];
  isCollapseDataLayer: boolean = false;
  // currentUri: string = window.location.origin;
  layerGroupData: LayerGroupModel[] = [];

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

  ngOnInit(): void {
    this._loadData();
    this._loadDataByGroup();
  }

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

  private _loadData() {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const objClassCode = '';
    const objClassSubCode = '';
    const modelType = ModelType.Static;

    this._dynamicByAreaService
      .getListObjectClass(
        sortBy,
        sortOrder,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        modelType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listLayers = result.data as LayerListModel[];
            for (const layer of this.listLayers) {
              if (!this.checkPermission(layer, this._permissionViewType))
                this.listLayers = Basic.removeObj(this.listLayers, layer);
            }
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadDataByGroup() {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const code = '';
    const subCode = '';
    const modelType = ModelType.Static;

    this._dynamicByAreaService
      .getListObjectClassByGroup(
        sortBy,
        sortOrder,
        code,
        subCode,
        this._FUNC_MODULE_CODE,
        modelType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.layerGroupData = result.data as LayerGroupModel[];
            this.layerGroupData.sort((g1, g2) =>
              g1.seqNum > g2.seqNum ? 1 : g1.seqNum < g2.seqNum ? -1 : 0
            );
            this.layerGroupData = this.layerGroupData.filter(
              (layerGroup) =>
                layerGroup.show === undefined || layerGroup.show === '1'
            );
            for (const group of this.layerGroupData) {
              group.childrend.sort((g1, g2) =>
                g1.seqNumInGroup > g2.seqNumInGroup
                  ? 1
                  : g1.seqNumInGroup < g2.seqNumInGroup
                  ? -1
                  : 0
              );
              for (const child of group.childrend) {
                if (!this.checkPermission(child, this._permissionViewType))
                  group.childrend = Basic.removeObj(group.childrend, child);
              }
            }
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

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
    return this._userPermService.checkPermission(objClass, type);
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

  //#endregion
}
