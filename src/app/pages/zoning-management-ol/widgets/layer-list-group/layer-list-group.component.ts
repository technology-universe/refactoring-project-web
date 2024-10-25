import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import {
  LayerGroupModel,
  LayerListModel,
} from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { environment } from '@env/environment';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'layer-list-group',
  templateUrl: './layer-list-group.component.html',
  styleUrls: ['./layer-list-group.component.scss'],
})
export class LayerListGroupComponent implements OnInit {
  //#region Binding

  @Output() onChecked = new EventEmitter<object>();
  @Output() onClose = new EventEmitter<object>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Variables

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  searchKey: string = '';
  isHiddenLayerList: boolean = true;
  isCheckAll: boolean = false;
  listLayers: LayerListModel[] = [];
  sortedListLayers: LayerListModel[] = [];
  layerGroupData: LayerGroupModel[] = [];
  selectedLayers: string[] = [];
  isCollapseDataLayer: boolean = false;
  isCollapseZoningLayer: boolean = false;

  apiUrl = environment.MAIN_API_URL;

  //#endregion

  //#region Constructor

  constructor(
    private pubSubService: PubSubService,
    private layerListService: LayerListService,
    private toast: ToastrService
  ) {
    //subcribes when search select layer and turn layer visible
    this.pubSubService.onSelectLayerSubjectEvent.subscribe((data) => {
      let objData = data as LayerListModel;
      this.handleToggleLayer(objData, true);
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this.loadData();
  }

  //#endregion

  //#region Events

  handleToggleAllLayer(data: LayerListModel[], isVisible: boolean) {
    this.toggleAllLayer(data, isVisible);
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

  collapseDataLayer() {
    this.isCollapseDataLayer = !this.isCollapseDataLayer;
  }

  collapseZoningLayer() {
    this.isCollapseZoningLayer = !this.isCollapseZoningLayer;
  }

  //#endregion

  //#region Remote

  loadData() {
    try {
      this.layerListService
        .getListGroupByFuncCode(this.searchKey, FuncModuleCode.FMITDP)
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
              }
              const layers = [].concat.apply(
                [],
                this.layerGroupData.map((group) => group.childrend)
              );
              this._getListLayer(layers);
            } else {
              this.toast.error(result.message);
            }
          },
          (error) => {
            this.toast.error(error.message);
          }
        );
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  //#endregion

  //#region Operators

  open() {
    this.isHiddenLayerList = false;
  }

  close() {
    this.isHiddenLayerList = true;
    this.onClose.emit();
  }

  toggleAllLayer(data: LayerListModel[], isVisible: boolean) {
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

  private _getListLayer(layers: LayerListModel[]) {
    this.listLayers = layers;
    this.sortedListLayers = [...this.listLayers].sort((curr, prev) =>
      curr.shapeType < prev.shapeType
        ? 1
        : curr.shapeType > prev.shapeType
        ? -1
        : 0
    );
    this.sortedListLayers = this.sortedListLayers.map((element) => {
      const subCode = element.subCode ? '_' + element.subCode : '';
      element.codeOnDb = element.codeOnDb + subCode;
      return element;
    });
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

  getSelectedLayers() {
    // this.selectedLayers.filter((item, index) => this.selectedLayers.indexOf(item) === index);
    this.selectedLayers = this.selectedLayers.reduce(
      (unique, item) => (unique.includes(item) ? unique : [...unique, item]),
      []
    );
    for (let i = 0; i < this.selectedLayers.length; i++) {
      if (this.selectedLayers[i] === this.selectedLayers[i + 1]) {
        this.selectedLayers.splice(i, 1);
      }
    }
    return this.selectedLayers;
  }

  getSelectedLayersStage() {
    let listLayer = [];
    this.listLayers.forEach((layer) => {
      for (let i = 0; i < this.selectedLayers.length; i++) {
        if (layer.id === this.selectedLayers[i]) {
          listLayer.push(layer);
        }
      }
    });
    return listLayer;
  }

  //#endregion
}
