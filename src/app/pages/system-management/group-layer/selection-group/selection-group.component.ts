import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { Basic } from '@app/core/lib/basic';
import { LayerGroupModel, ActionLayerGroupModel, CreateLayerGroupModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { CreateComponent } from './create/create.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'selection-group',
  templateUrl: './selection-group.component.html',
  styleUrls: ['./selection-group.component.scss']
})
export class SelectionGroupComponent implements OnInit {
  @Output() onSelectedGroup = new EventEmitter<LayerGroupModel>();

  listGroups: LayerGroupModel[] = [];
  totalGroups: number = 0;
  selectedGroupId: string = "";
  selectedGroup: LayerGroupModel = new LayerGroupModel;

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "seqNum";
  //delete modal
  title: string = "group_layer-delete_title";
  subTitle: string = "group_layer-delete_subtitle";
  modalType: string= "delete";

  @ViewChild(CreateComponent) _actionModal: CreateComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

  constructor(private authService: AuthService, public activatedRoute: ActivatedRoute, public toast: ToastrService, 
    public translate: TranslateService, private basicService: BasicService, private layerListService: LayerListService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        // this.sort = data.sort ? data.sort : "asc";
        // this.sortBy = data.sortBy ? data.sortBy : "seqNum";
      })
    }

  ngOnInit(): void {
    this.loadData(this.searchKey);
  }

  subscribeOnAddLayersSuccess(group: LayerGroupModel){
    this.selectedGroup = group;
    this.selectedGroupId = group.id;
    this.loadData(this.searchKey);
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    },{
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }

  loadData(searchKey: string){
    try {
      this.layerListService.getListByGroup(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listGroups = result.data as LayerGroupModel[];
          for (let grp of this.listGroups) {
            if (this.selectedGroupId && this.selectedGroupId == grp.id)  this.selectedGroup = grp;
            if (!grp.isFolder) this.listGroups = Basic.removeObj(this.listGroups, grp);
          }
          this.totalGroups = this.listGroups.length;
          
          if (this.listGroups[0] && !this.selectedGroup.id) {
            this.selectedGroup = this.listGroups[0];
            this.selectedGroupId = this.selectedGroup.id;
          }
          this.onSelectedGroup.emit(this.selectedGroup);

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
    this.changeUrl();
  }

  changePage($event) {
    this.page = $event as number;
    this.changeUrl();
    // this.loadData(this.searchKey);
  }

  onSelect(group: LayerGroupModel){
    this.selectedGroup = group;
    this.selectedGroupId = group.id;
    this.onSelectedGroup.emit(group);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey);
  }

  //#region Action for GroupLayer
  openCreateModal(){
    let data = {
      id: "",
      data: new LayerGroupModel,
      action: "create"
    } as ActionLayerGroupModel;

    this._actionModal.open(data)
  }

  openUpdateModal(group: LayerGroupModel){
    let data = {
      id: group.id,
      data: group,
      action: "update"
    } as ActionLayerGroupModel;
    
    this._actionModal.open(data)
  }

  openDeleteModal(group: LayerGroupModel) {
    this._deleteModal.open(group.id);
  }

  onSubmitAction($event) {
    let action = $event.action;
    let form = $event.form;
    if (action == "create") {
      let data = {
        name: form.name,
        code: form.code,
        objClass: "LayerGroup"
      } as CreateLayerGroupModel;
      this.create(data);
    }
    if (action == "update") {
      let data = {
        name: form.name,
        code: form.code,
        objClass: "LayerGroup"
      } as CreateLayerGroupModel;
      let id = form.id;
      this.update(id, data);
    }
  }

  create(data: CreateLayerGroupModel) {
    try {
      this.layerListService.createGroupLayer(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("group_layer-create_success"));
          this._actionModal.close();
          this.loadData(this.searchKey);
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

  update(id: string, data: CreateLayerGroupModel) {
    try {
      this.layerListService.updateGroupLayer(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("group_layer-update_success"));
          this._actionModal.close();
          this.loadData(this.searchKey);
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

  delete(id: string) {
    try {
      this.layerListService.deleteGroupLayer(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("group_layer-delete_success"));
          this.selectedGroup = new LayerGroupModel;
          this.selectedGroupId = "";
          this._deleteModal.close();
          this.loadData(this.searchKey);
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
  //#endregion

}
