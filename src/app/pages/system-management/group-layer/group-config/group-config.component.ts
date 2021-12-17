import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { LayerGroupModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { AddLayerModalComponent } from './add-layer-modal/add-layer-modal.component';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'group-config',
  templateUrl: './group-config.component.html',
  styleUrls: ['./group-config.component.scss']
})
export class GroupConfigComponent implements OnInit {
  @Output() onAddLayersSuccess = new EventEmitter<LayerGroupModel>();

  selectedGroup: LayerGroupModel = new LayerGroupModel;
  totalLayers: number = 0;
  groupLayers: LayerListModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;

  @ViewChild(AddLayerModalComponent) _addLayerModal: AddLayerModalComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string = "group_layer-group_config_delete_title";
  subTitle: string = "group_layer-group_config_delete_subtitle";
  modalType: string = "delete";

  constructor(private authService: AuthService, public toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService) { }

  ngOnInit(): void {
  }

  subscribeForSelectionGroup(group: LayerGroupModel) {
    this.selectedGroup = group;
    this.page = 1;
    this.groupLayers = this.selectedGroup.childrend;
    this.totalLayers = this.groupLayers ? this.groupLayers.length : 0;
  }

  openCreateModal(){
    this._addLayerModal.open(this.selectedGroup);
  }

  openDeleteModal(layer: LayerListModel){
    this._deleteModal.open(layer.id);
  }

  changePage($event) {
    this.page = $event as number;
  }

  submitAddLayers($event){
    let layersToAdd = $event.selectionLayers as LayerListModel[];
    for (let i = 0; i < layersToAdd.length; i++ ) { 
      if (i == (layersToAdd.length - 1)) this.create(layersToAdd[i].id, true);
      else this.create(layersToAdd[i].id, false);
    }
  }

  create(layerId: string, isLastLayer: boolean) {
    try {
      this.layerListService.addLayerToGroupLayer(this.selectedGroup.code, layerId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (isLastLayer) {
            this.toast.success(this.translate.instant("group_layer-group_config_add_layer_success"));
            this._addLayerModal.close();
            this.onAddLayersSuccess.emit(this.selectedGroup);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  delete(layerId: string) {
    try {
      this.layerListService.addLayerToGroupLayer("", layerId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("group_layer-group_config_delete_success"));
          this._deleteModal.close();
          this.onAddLayersSuccess.emit(this.selectedGroup);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

}
