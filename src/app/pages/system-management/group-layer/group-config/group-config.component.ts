import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerGroupModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { AddLayerModalComponent } from './add-layer-modal/add-layer-modal.component';

@Component({
  selector: 'group-config',
  templateUrl: './group-config.component.html',
  styleUrls: ['./group-config.component.scss']
})
export class GroupConfigComponent implements OnInit {
  selectedGroup: LayerGroupModel = new LayerGroupModel;
  totalLayers: number = 0;
  groupLayers: LayerListModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;

  @ViewChild(AddLayerModalComponent) _addLayerModal: AddLayerModalComponent;

  constructor() { }

  ngOnInit(): void {
  }

  subscribeForSelectionGroup(group: LayerGroupModel) {
    this.selectedGroup = group;
    this.page = 1;
    this.groupLayers = this.selectedGroup.childrend;
    this.totalLayers = this.groupLayers ? this.groupLayers.length : 0;
  }

  openCreateModal(){
    this._addLayerModal.open(this.selectedGroup.id);
  }

  openDeleteModal(layer: LayerListModel){

  }

  openEditGroupModal(){
    
  }

  changePage($event) {
    this.page = $event as number;
  }

  submitAddLayers($event){
    console.log($event);
  }

}
