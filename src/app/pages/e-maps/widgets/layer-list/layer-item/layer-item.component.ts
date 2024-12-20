import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import {
  LayerGroupModel,
  LayerListModel,
} from '@shared/models/layerlist.model';

@Component({
  selector: 'layer-item',
  templateUrl: './layer-item.component.html',
  styleUrls: ['./layer-item.component.scss'],
})
export class LayerItemComponent implements OnInit {
  //#region Input, Output

  @Input() layers: LayerListModel[] = [];
  @Input() layerGroupData: LayerGroupModel[] = [];

  @Output() onSelect = new EventEmitter<object>();
  @Output() onUnselect = new EventEmitter<object>();
  @Output() onZoomToLayer = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  selectedLayers: LayerListModel[] = [];
  isCollapseDataLayer: boolean = false;

  //#endregion

  //#region Constructor

  constructor(private _pubSubService: PubSubService) {
    this._pubSubService.onSelectLayerSubjectEvent.subscribe((data) => {
      const selectedLayer = data as LayerListModel;
      // this.handleToggleLayer([selectedLayer], true);
      this.selectedLayers = [...this.selectedLayers, selectedLayer];
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleToggleLayer(data: LayerListModel[], isVisible: boolean) {
    if (isVisible) {
      this.selectedLayers =
        data?.length === this.layers?.length
          ? data
          : [...this.selectedLayers, ...data];
      this.onSelect.emit(this.selectedLayers);
    } else {
      this.selectedLayers = this.selectedLayers.filter(
        (selectedLayer) => !data.includes(selectedLayer)
      );
      this.onUnselect.emit(data);
    }
  }

  handleCollapseDataLayer() {
    this.isCollapseDataLayer = !this.isCollapseDataLayer;
  }

  handleZoomToLayer(layer: LayerListModel) {
    this.onZoomToLayer.emit(layer);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  isCheckAllLayer() {
    return this.layers.every((layer) => this.selectedLayers.includes(layer));
  }

  //#endregion
}
