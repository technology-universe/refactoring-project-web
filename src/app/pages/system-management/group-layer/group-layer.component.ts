import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerGroupModel } from '@app/shared/models/layerlist.model';
import { GroupConfigComponent } from './group-config/group-config.component';

@Component({
  selector: 'app-group-layer',
  templateUrl: './group-layer.component.html',
  styleUrls: ['./group-layer.component.scss']
})
export class GroupLayerComponent implements OnInit {
  @ViewChild(GroupConfigComponent) _groupConfig: GroupConfigComponent;

  constructor() { }

  ngOnInit(): void {
  }

  onSelectedGroup(group: LayerGroupModel){
    this._groupConfig.subscribeForSelectionGroup(group);
  }

}
