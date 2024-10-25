import { Component, ViewChild, Output, EventEmitter } from '@angular/core';
import {
  LayerGroupModel,
  LayerListModel,
} from '@app/shared/models/layerlist.model';
import { AddLayerModalComponent } from './add-layer-modal/add-layer-modal.component';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { combineLatest } from 'rxjs';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'group-config',
  templateUrl: './group-config.component.html',
  styleUrls: ['./group-config.component.scss'],
})
export class GroupConfigComponent {
  //#region Binding

  @ViewChild(AddLayerModalComponent) _addLayerModal: AddLayerModalComponent;
  @ViewChild('deleteModal') _deleteModal: ConfirmModalComponent;
  @ViewChild('reorderModal') _reorderModal: ConfirmModalComponent;

  @Output() onAddLayersSuccess = new EventEmitter<LayerGroupModel>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Variables

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listReorderLayers: LayerListModel[] = [];
  listShowLayer: LayerListModel[] = [];
  isLayerReorderMode: boolean = false;

  selectedGroup: LayerGroupModel = new LayerGroupModel();
  totalLayers: number = 0;
  groupLayers: LayerListModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  title: string = 'group_layer-group_config_delete_title';
  subTitle: string = 'group_layer-group_config_delete_subtitle';
  modalType: string = 'delete';

  //reorder modal
  reorderTitle: string = 'group_layer-reorder_title';
  reorderSubTitle: string = 'group_layer-reorder_subtitle';
  reorderModalType: string = 'update';

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private translate: TranslateService,
    private layerListService: LayerListService,
    private basicService: BasicService
  ) {}

  //#endregion

  //#region Hooks

  //#endregion

  //#region Events

  handleOpenCreateModal() {
    this._addLayerModal.open(this.selectedGroup);
  }

  handleOpenDeleteModal(layer: LayerListModel) {
    this._deleteModal.open(layer.id);
  }

  handleChangePage($event) {
    this.page = $event as number;
  }

  handleSubmitAddLayers($event) {
    let layersToAdd = $event.selectionLayers as LayerListModel[];
    for (let i = 0; i < layersToAdd.length; i++) {
      if (i == layersToAdd.length - 1) this.create(layersToAdd[i].id, true);
      else this.create(layersToAdd[i].id, false);
    }
  }

  handleToggleLayerReorderMode() {
    this.isLayerReorderMode = !this.isLayerReorderMode;

    if (!this.isLayerReorderMode) {
      this._reorderModal.open(null);
    }
  }

  handleConfirmReorder($event) {
    this.listReorderLayers = this.listReorderLayers.map(
      (value, index, array) => {
        value.seqNumInGroup = index + 1;
        return value;
      }
    );

    const listUpdateLayer = this.listReorderLayers.filter((reorderLayer) => {
      return this.groupLayers.some(
        (group) =>
          group.id === reorderLayer.id &&
          group.seqNumInGroup !== reorderLayer.seqNumInGroup
      );
    });

    if (!listUpdateLayer?.length) {
      this._reorderModal.close();
      return;
    }

    const listUpdateGroupRequest = listUpdateLayer.map((updateLayer) => {
      const updateLayerModel = new LayerListModel();
      updateLayerModel.code = updateLayer.code;
      updateLayerModel.name = updateLayer.name;
      updateLayerModel.seqNumInGroup = updateLayer.seqNumInGroup;
      return this.layerListService.updateLayer(
        updateLayer.id,
        updateLayerModel
      );
    });

    combineLatest(listUpdateGroupRequest).subscribe(
      (resultArray: any) => {
        this._reorderModal.close();
        const isSuccess = resultArray.every(
          (element) => element.code == 3 || element.code == 0
        );
        if (isSuccess) {
          this.onAddLayersSuccess.emit(this.selectedGroup);
          this.toast.success(this.translate.instant('update-success'));
        } else {
          this.toast.error(this.translate.instant('update-failed'));
        }
      },
      (error) => {
        this.listReorderLayers = this.groupLayers.map((group) => ({
          ...group,
        }));
        console.error(error.message);
      }
    );
  }

  handleCloseReorder($event) {
    this.listReorderLayers = this.groupLayers.map((group) => ({ ...group }));
  }

  //#endregion

  //#region Remote

  create(layerId: string, isLastLayer: boolean) {
    this.layerListService
      .addLayerToGroupLayer(this.selectedGroup.code, layerId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            if (isLastLayer) {
              this.toast.success(
                this.translate.instant(
                  'group_layer-group_config_add_layer_success'
                )
              );
              this._addLayerModal.close();
              this.onAddLayersSuccess.emit(this.selectedGroup);
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  delete(layerId: string) {
    this.layerListService.addLayerToGroupLayer('', layerId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('group_layer-group_config_delete_success')
          );
          this._deleteModal.close();
          this.onAddLayersSuccess.emit(this.selectedGroup);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //#endregion

  //#region Operators

  subscribeForSelectionGroup(group: LayerGroupModel) {
    this.selectedGroup = group;
    this.page = 1;
    this.groupLayers = this.selectedGroup.childrend;
    if (!this.groupLayers) return;

    this.groupLayers.sort((g1, g2) =>
      g1.seqNumInGroup > g2.seqNumInGroup
        ? 1
        : g1.seqNumInGroup < g2.seqNumInGroup
        ? -1
        : 0
    );
    this.totalLayers = this.groupLayers ? this.groupLayers.length : 0;
    this.listReorderLayers = this.groupLayers.map((group) => ({ ...group }));
  }

  isActiveByProvinceCode() {
    return this.basicService.isActiveForVTU();
  }

  //#endregion
}
