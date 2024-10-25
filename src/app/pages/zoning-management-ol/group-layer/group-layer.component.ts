import { Component, ViewChild } from '@angular/core';
import { LayerGroupModel } from '@app/shared/models/layerlist.model';
import { GroupConfigComponent } from './group-config/group-config.component';
import { SelectionGroupComponent } from './selection-group/selection-group.component';

@Component({
  selector: 'app-group-layer',
  templateUrl: './group-layer.component.html',
  styleUrls: ['./group-layer.component.scss'],
})
export class GroupLayerComponent {
  //#region Binding

  @ViewChild(GroupConfigComponent) _groupConfig: GroupConfigComponent;
  @ViewChild(SelectionGroupComponent) _selectionGroup: SelectionGroupComponent;

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Variables

  //#endregion

  //#region Constructor

  //#endregion

  //#region Hooks

  //#endregion

  //#region Events

  handleSelectedGroup(group: LayerGroupModel) {
    this._groupConfig.subscribeForSelectionGroup(group);
  }

  handleAddLayersSuccess(group: LayerGroupModel) {
    this._selectionGroup.subscribeOnAddLayersSuccess(group);
  }

  //#endregion

  //#region Remote

  //#endregion

  //#region Operators

  //#endregion
}
