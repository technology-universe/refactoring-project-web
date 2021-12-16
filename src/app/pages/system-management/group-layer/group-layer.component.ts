import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerGroupModel } from '@app/shared/models/layerlist.model';
import { GroupConfigComponent } from './group-config/group-config.component';
import { SelectionGroupComponent } from './selection-group/selection-group.component';

@Component({
  selector: 'app-group-layer',
  templateUrl: './group-layer.component.html',
  styleUrls: ['./group-layer.component.scss']
})
export class GroupLayerComponent implements OnInit {
  @ViewChild(GroupConfigComponent) _groupConfig: GroupConfigComponent;
  @ViewChild(SelectionGroupComponent) _selectionGroup: SelectionGroupComponent;

  constructor() { }

  ngOnInit(): void {
  }

  onSelectedGroup(group: LayerGroupModel){
    this._groupConfig.subscribeForSelectionGroup(group);
  }

  onAddLayersSuccess(group: LayerGroupModel){
    this._selectionGroup.subscribeOnAddLayersSuccess(group)
  }

}
