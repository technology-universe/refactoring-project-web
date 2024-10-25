import {
  Component,
  OnInit,
  ViewChild,
  Output,
  EventEmitter,
} from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { Basic } from '@app/core/lib/basic';
import {
  LayerGroupModel,
  ActionLayerGroupModel,
  CreateLayerGroupModel,
} from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { CreateComponent } from './create/create.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { combineLatest } from 'rxjs';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'selection-group',
  templateUrl: './selection-group.component.html',
  styleUrls: ['./selection-group.component.scss'],
})
export class SelectionGroupComponent implements OnInit {
  //#region Binding

  @ViewChild(CreateComponent) _actionModal: CreateComponent;
  @ViewChild('deleteConfirmModal') _deleteModal: ConfirmModalComponent;
  @ViewChild('reorderConfirmModal') _reorderModal: ConfirmModalComponent;

  @Output() onSelectedGroup = new EventEmitter<LayerGroupModel>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Variables

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listGroups: LayerGroupModel[] = [];
  listReorderGroups: LayerGroupModel[] = [];
  listShowGroup: LayerGroupModel[] = [];
  totalGroups: number = 0;
  selectedGroupId: string = '';
  selectedGroup: LayerGroupModel = new LayerGroupModel();

  isGroupLayerReorderMode: boolean = false;

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'asc';
  sortBy: string = 'seqNum';
  //delete modal
  title: string = 'group_layer-delete_title';
  subTitle: string = 'group_layer-delete_subtitle';
  modalType: string = 'delete';

  //reorder modal
  reorderTitle: string = 'group_layer-reorder_title';
  reorderSubTitle: string = 'group_layer-reorder_subtitle';
  reorderModalType: string = 'update';

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private toast: ToastrService,
    private translate: TranslateService,
    private basicService: BasicService,
    private layerListService: LayerListService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      // this.sort = data.sort ? data.sort : "asc";
      // this.sortBy = data.sortBy ? data.sortBy : "seqNum";
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this.loadData(this.searchKey);
  }

  //#endregion

  //#region Events

  handleToggleGroupLayerReorderMode() {
    this.isGroupLayerReorderMode = !this.isGroupLayerReorderMode;

    if (!this.isGroupLayerReorderMode) {
      this._reorderModal.open(null);
    }
  }

  handleConfirmReorder($event) {
    this.listReorderGroups = this.listReorderGroups.map(
      (value, index, array) => {
        value.seqNum = index + 1;
        return value;
      }
    );

    const listUpdateGroup = this.listReorderGroups.filter((reorderGroup) => {
      return this.listGroups.some(
        (group) =>
          group.id === reorderGroup.id && group.seqNum !== reorderGroup.seqNum
      );
    });

    if (!listUpdateGroup?.length) {
      this._reorderModal.close();
      return;
    }

    const listUpdateGroupRequest = listUpdateGroup.map((updateGroup) => {
      const updateGroupModel = new CreateLayerGroupModel();
      updateGroupModel.code = updateGroup.code;
      updateGroupModel.name = updateGroup.layerName;
      updateGroupModel.seqNum = updateGroup.seqNum;
      return this.layerListService.updateGroupLayer(
        updateGroup.id,
        updateGroupModel
      );
    });

    combineLatest(listUpdateGroupRequest).subscribe(
      (resultArray: any) => {
        this._reorderModal.close();
        this.loadData(this.searchKey);
        const isSuccess = resultArray.every(
          (element) => element.code == 3 || element.code == 0
        );
        if (isSuccess) {
          this.toast.success(this.translate.instant('update-success'));
        } else {
          this.toast.error(this.translate.instant('update-failed'));
        }
      },
      (error) => {
        this.listReorderGroups = this.listGroups.map((group) => ({ ...group }));
        console.error(error.message);
      }
    );
  }

  handleCloseReorder($event) {
    this.listReorderGroups = this.listGroups.map((group) => ({ ...group }));
  }

  handleSelectRow(event) {
    const data = event.data as LayerGroupModel;
    const showData = new CreateLayerGroupModel();
    showData.code = data.code;
    showData.name = data.layerName;
    showData.show = '1';
    this.showHideGroupLayer(data.id, showData);
  }

  handleUnselectRow(event) {
    const data = event.data as LayerGroupModel;
    const showData = new CreateLayerGroupModel();
    showData.code = data.code;
    showData.name = data.layerName;
    showData.show = '0';
    this.showHideGroupLayer(data.id, showData);
  }

  handleOpenCreateModal() {
    let data = {
      id: '',
      data: new LayerGroupModel(),
      action: 'create',
    } as ActionLayerGroupModel;

    this._actionModal.open(data);
  }

  handleOpenUpdateModal(group: LayerGroupModel) {
    let data = {
      id: group.id,
      data: group,
      action: 'update',
    } as ActionLayerGroupModel;

    this._actionModal.open(data);
  }

  handleOpenDeleteModal(group: LayerGroupModel) {
    this._deleteModal.open(group.id);
  }

  handleSubmitAction($event) {
    let action = $event.action;
    let form = $event.form;
    if (action == 'create') {
      let data = {
        name: form.name,
        code: form.code,
        objClass: 'LayerGroup',
      } as CreateLayerGroupModel;
      this.create(data);
    }
    if (action == 'update') {
      let data = {
        name: form.name,
        code: form.code,
        objClass: 'LayerGroup',
      } as CreateLayerGroupModel;
      let id = form.id;
      this.update(id, data);
    }
  }

  handleSelect(group: LayerGroupModel) {
    this.selectedGroup = group;
    this.selectedGroupId = group.id;
    this.onSelectedGroup.emit(group);
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;

    const searchKeyLowerCase = decodeURIComponent(
      this.searchKey
    )?.toLowerCase();
    const newListGroup = this.listGroups.filter((group) => {
      const codeLowerCase = group?.code?.toLowerCase();
      const layerNameLowerCase = group?.layerName?.toLowerCase();
      const result =
        codeLowerCase?.includes(searchKeyLowerCase) ||
        searchKeyLowerCase?.includes(codeLowerCase) ||
        layerNameLowerCase?.includes(searchKeyLowerCase) ||
        searchKeyLowerCase?.includes(layerNameLowerCase);
      return result;
    });
    this.totalGroups = newListGroup.length;

    this.listReorderGroups = newListGroup.map((group) => ({
      ...group,
    }));
    const isVTU = this.isActiveByProvinceCode();
    this.listShowGroup = this.listReorderGroups.filter(
      (group) => (group.show === '1' && isVTU) || !isVTU
    );

    // this.loadData(this.searchKey);
  }

  //#endregion

  //#region Remote

  loadData(searchKey: string) {
    this.layerListService
      .getListGroupByFuncCode(searchKey, FuncModuleCode.FMITDP)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listGroups = result.data as LayerGroupModel[];
            for (let grp of this.listGroups) {
              if (this.selectedGroupId && this.selectedGroupId == grp.id)
                this.selectedGroup = grp;
              if (!grp.isFolder)
                this.listGroups = Basic.removeObj(this.listGroups, grp);
            }
            this.totalGroups = this.listGroups.length;

            if (this.listGroups[0] && !this.selectedGroup.id) {
              this.selectedGroup = this.listGroups[0];
              this.selectedGroupId = this.selectedGroup.id;
            }
            this.onSelectedGroup.emit(this.selectedGroup);
            this.listGroups.sort((g1, g2) =>
              g1.seqNum > g2.seqNum ? 1 : g1.seqNum < g2.seqNum ? -1 : 0
            );
            this.listReorderGroups = this.listGroups.map((group) => ({
              ...group,
            }));
            const isVTU = this.isActiveByProvinceCode();
            this.listShowGroup = this.listReorderGroups.filter(
              (group) => (group.show === '1' && isVTU) || !isVTU
            );
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    this.changeUrl();
  }

  create(data: CreateLayerGroupModel) {
    this.layerListService.createGroupLayer(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('group_layer-create_success')
          );
          this._actionModal.close();
          this.loadData(this.searchKey);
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

  update(id: string, data: CreateLayerGroupModel) {
    this.layerListService.updateGroupLayer(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('group_layer-update_success')
          );
          this._actionModal.close();
          this.loadData(this.searchKey);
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

  delete(id: string) {
    this.layerListService.deleteGroupLayer(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('group_layer-delete_success')
          );
          this.selectedGroup = new LayerGroupModel();
          this.selectedGroupId = '';
          this._deleteModal.close();
          this.loadData(this.searchKey);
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

  subscribeOnAddLayersSuccess(group: LayerGroupModel) {
    this.selectedGroup = group;
    this.selectedGroupId = group.id;
    this.loadData(this.searchKey);
  }

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // },{
    //   key: "searchKey",
    //   value: this.searchKey
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  showHideGroupLayer(id: string, data: CreateLayerGroupModel) {
    const messageSuccess = this.translate.instant(
      data.show == '1' ? 'group_layer-show_success' : 'group_layer-hide_success'
    );
    const messageFailed = this.translate.instant(
      data.show == '1' ? 'group_layer-show_failed' : 'group_layer-hide_failed'
    );
    this.layerListService.updateGroupLayer(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(messageSuccess);
          this.loadData(this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(messageFailed);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  isActiveByProvinceCode() {
    return this.basicService.isActiveForVTU();
  }

  //#endregion
}
