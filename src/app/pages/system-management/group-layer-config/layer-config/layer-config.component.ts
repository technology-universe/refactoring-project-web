import {
  Component,
  OnInit,
  ViewChild,
  Output,
  EventEmitter,
} from '@angular/core';
import {
  LayerGroupModel,
  LayerListModel,
} from '@app/shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
import { UpdateLayerModalComponent } from './update-layer-modal/update-layer-modal.component';
import { LayerStatusComponent } from './layer-status/layer-status.component';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { collapseTextChangeRangesAcrossMultipleVersions } from 'typescript';
import { ObjClassV2Model } from '@app/shared/models/main.model';
import { MainService } from '@app/core/services/main/main.service';
@Component({
  selector: 'layer-config',
  templateUrl: './layer-config.component.html',
  styleUrls: ['./layer-config.component.scss'],
})
export class LayerConfigComponent implements OnInit {
  //#region Input, Output

  @ViewChild(UpdateLayerModalComponent)
  _updateLayerModal: UpdateLayerModalComponent;
  @ViewChild(LayerStatusComponent) _layerStatusComponent: LayerStatusComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  @Output() onActionSuccess = new EventEmitter<LayerGroupModel>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShow: boolean = true;
  selectedGroup: LayerGroupModel = new LayerGroupModel();
  totalShowLayers: number = 0;
  totalHideLayers: number = 0;
  showLayerChild: any[] = [];
  hideLayerChild: LayerListModel[] = [];
  isShowDetail: boolean = false;
  layerId: string;
  isLoading: boolean = true;

  //search
  searchKey: string = '';

  //pagination
  page: number = 1;
  pageSize: number = 10;

  title: string = 'group_layer-group_config_delete_title';
  subTitle: string = 'group_layer-group_config_delete_subtitle';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _location: Location,
    private _layerListService: LayerListService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  async handleSearch($event) {
    this.page = 1;
    this.searchKey = decodeURIComponent($event.search_string).toLowerCase();
    this.showLayerChild = await this.getShowLayerChild();
    this.hideLayerChild = await this.getHideLayerChild();
  }

  async handleChangeTab($event) {
    this.isShow = $event.nextId == 'show' ? true : false;
  }

  handleAction(action: any) {
    switch (action.action) {
      case 'detail':
        this.handleOpenDetail(action.layer);
        break;
      case 'update':
        this.handleOpenUpdateModal(action.layer);
        break;
      case 'delete':
        this.handleOpenDeleteModal(action.layer);
        break;
      case 'show':
        this.showLayer(action.layer);
        break;
      case 'hide':
        this.hideLayer(action.layer);
        break;
      default:
        break;
    }
  }

  hanelOpenCreateModal() {
    this._updateLayerModal.open(this.selectedGroup.code, null, 'create');
  }

  handleOpenDetail(layer: any) {
    this.layerId = layer.id;
    this.isShowDetail = true;
    this._location.replaceState(
      'system-management/layer-config/' + this.layerId
    );
  }

  handleOpenUpdateModal(layer: any) {
    this._updateLayerModal.open(this.selectedGroup.code, layer, 'update');
  }

  handleOpenDeleteModal(layer: any) {
    this._deleteModal.open(layer);
  }

  handleChangePage($event) {
    this.page = $event as number;
  }

  handleSubmitUpdate($event) {
    if ($event.action == 'create') {
      this._createObjClassV2($event.layer);
    } else {
      this._updateObjClassV2($event.layer, $event.action);
    }
  }

  handleCloseDetail($event) {
    this.isShowDetail = false;
    this._location.replaceState('system-management/layer-config');
  }

  handleSubmitDelete($event) {
    const layer = $event as ObjClassV2Model;
    if (!layer) return;

    layer.status.code = '2';
    this._deleteObjClassV2(layer);
  }

  //#endregion

  //#region Data

  private _createObjClassV2(data: ObjClassV2Model) {
    this._layerListService.createStatusLayer(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('layer-config_create_success')
          );
          this._updateLayerModal.close();
          this.onActionSuccess.emit(this.selectedGroup);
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

  private _updateObjClassV2(data: ObjClassV2Model, action: string) {
    this._layerListService.updateStatusLayer(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (action == 'update') {
            this._toastrService.success(
              this._translateService.instant('layer-config_update_success')
            );
            this._updateLayerModal.close(); // lỗi
          }
          if (action == 'show') {
            this._toastrService.success(
              this._translateService.instant(
                'layer-config_update_on_status_success'
              )
            );
          }
          if (action == 'hide') {
            this._toastrService.success(
              this._translateService.instant(
                'layer-config_update_off_status_success'
              )
            );
          }
          // reload layer

          this.onActionSuccess.emit(this.selectedGroup);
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

  private _deleteObjClassV2(layer: any) {
    this._layerListService.updateStatusLayer(layer).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant(
              'group_layer-group_config_delete_success'
            )
          );
          this._deleteModal.close();
          this.onActionSuccess.emit(this.selectedGroup);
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

  // create(layer: any) {
  //   this._layerListService.createStatusLayer(layer).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this._toastrService.success(
  //           this._translateService.instant('layer-config_create_success')
  //         );
  //         this._updateLayerModal.close();
  //         this.onActionSuccess.emit(this.selectedGroup);
  //       } else {
  //         if (!this._authService.checkInvalidResponse(result))
  //           this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  // update(layer: any, action: string) {
  //   this._layerListService.updateStatusLayer(layer).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         if (action == 'update') {
  //           this._toastrService.success(
  //             this._translateService.instant('layer-config_update_success')
  //           );
  //           this._updateLayerModal.close(); // lỗi
  //         }
  //         if (action == 'show') {
  //           this._toastrService.success(
  //             this._translateService.instant(
  //               'layer-config_update_on_status_success'
  //             )
  //           );
  //         }
  //         if (action == 'hide') {
  //           this._toastrService.success(
  //             this._translateService.instant(
  //               'layer-config_update_off_status_success'
  //             )
  //           );
  //         }
  //         // reload layer

  //         this.onActionSuccess.emit(this.selectedGroup);
  //       } else {
  //         if (!this._authService.checkInvalidResponse(result))
  //           this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  // delete(layer: any) {
  //   layer.status.code = '2';
  //   this._layerListService.updateStatusLayer(layer).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this._toastrService.success(
  //           this._translateService.instant(
  //             'group_layer-group_config_delete_success'
  //           )
  //         );
  //         this._deleteModal.close();
  //         this.onActionSuccess.emit(this.selectedGroup);
  //       } else {
  //         if (!this._authService.checkInvalidResponse(result))
  //           this._toastrService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastrService.error(error.message);
  //     }
  //   );
  // }

  //#endregion

  //#region Method

  async subscribeForSelectionGroup(group: LayerGroupModel) {
    this.isShowDetail = false;
    this.selectedGroup = group;
    this.page = 1;
    this.showLayerChild = await this.getShowLayerChild();
    this.hideLayerChild = await this.getHideLayerChild();
    this.totalShowLayers = this.showLayerChild.length;
    this.totalHideLayers = this.hideLayerChild.length;
  }

  async getShowLayerChild() {
    return (
      this.selectedGroup?.childrend
        ?.filter((item) => {
          return (
            item?.status?.code == '1' &&
            (item?.name?.toLowerCase()?.includes(this.searchKey) ||
              item?.code?.toLowerCase()?.includes(this.searchKey))
          );
        })
        ?.sort((a, b) =>
          a.seqNumInGroup < b.seqNumInGroup || !b.seqNumInGroup ? -1 : 1
        ) ?? []
    );
  }

  async getHideLayerChild() {
    return (
      this.selectedGroup?.childrend
        ?.filter((item) => {
          return (
            item?.status?.code != '1' &&
            (item?.name?.toLowerCase()?.includes(this.searchKey) ||
              item?.code?.toLowerCase()?.includes(this.searchKey))
          );
        })
        ?.sort((a, b) =>
          a.seqNumInGroup < b.seqNumInGroup || !b.seqNumInGroup ? -1 : 1
        ) ?? []
    );
  }

  showLayer(layer: any) {
    // ẩn lớp dữ liệu - cập nhật status = 1;
    layer.status.code = '1';
    this._updateObjClassV2(layer, 'show');
  }

  hideLayer(layer: any) {
    // ẩn lớp dữ liệu - cập nhật status = 0;
    layer.status.code = '0';
    this._updateObjClassV2(layer, 'hide');
  }

  //#endregion
}
