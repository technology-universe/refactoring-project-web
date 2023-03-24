import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerGroupModel } from '@app/shared/models/layerlist.model';
import { LayerConfigComponent } from './layer-config/layer-config.component';
import { SelectionLayerComponent } from './selection-layer/selection-layer.component';

@Component({
  selector: 'app-group-layer-config',
  templateUrl: './group-layer-config.component.html',
  styleUrls: ['./group-layer-config.component.scss']
})
export class GroupLayerConfigComponent implements OnInit {
  @ViewChild(LayerConfigComponent) _groupConfig: LayerConfigComponent;
  @ViewChild(SelectionLayerComponent) _selectionGroup: SelectionLayerComponent;

  constructor() { }

  ngOnInit(): void {
  }

  onSelectedGroup(group: LayerGroupModel){
     this._groupConfig.subscribeForSelectionGroup(group);
  }

  onActionSuccess(group: LayerGroupModel){
    this._selectionGroup.subscribeOnActionSuccess(group)
  }

}
