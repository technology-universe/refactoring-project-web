import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import {
  GroupPermissionModel, 
  GroupPermissionActionModel,
  _PermissionModel, 
  FuncModuleModel
} from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { CreateGroupPermissionComponent } from '../create-group-permission/create-group-permission.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'group-permission',
  templateUrl: './group-permission.component.html',
  styleUrls: ['./group-permission.component.scss']
})
export class GroupPermissionComponent implements OnInit {
  @Output() onSelectGroupPermission = new EventEmitter<object>();
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";
  //current URL
  currentUrl: string = window.location.pathname;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //data
  ////group permission
  selectedGroupPermissionId: string;
  showingData: GroupPermissionModel[] = [];
  allData: GroupPermissionModel[] = [];
  actionTypeModal: string = "";
  selectedData: GroupPermissionModel;
  @ViewChild(CreateGroupPermissionComponent) actionModal;
  
  // func modules
  listFuncModules: FuncModuleModel[] = [];
  selectedFuncModuleCode: string = "";
  selectboxFuncModuleTitle: string = "permission-perm_obj_select-funcmodulecode_all";

  constructor(private permService: PermissionService, public userService: UserService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changeUrl(){
    this.basicService.replaceUrlAfterSearch(this.currentUrl, this.page, this.sort, this.sortBy, this.searchKey)
  }

  openDeleteModal(id: string){
    this.modalType = "delete";
    this.title = "permission-group_perm_delete_title";
    this.subTitle = "permission-group_perm_delete_subtitle";
    this.deleteModal.open(id);
  }

  submitDelete($event){
    this.deleteModal.close();
    this.onDelete($event);
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string){
    try {
      this.permService.GP_getListPaging(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.changeUrl();
          this.getList(searchKey);
          if (result.data.content) this.showingData = result.data.content as GroupPermissionModel[];
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getList(searchKey: string){
    try {
      this.permService.GP_getList(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allData = result.data as GroupPermissionModel[];
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onSelect(data: GroupPermissionModel){
    this.onSelectGroupPermission.emit(data);
    this.selectedData = data;
    this.selectedGroupPermissionId = data.id;
    //sync permission object
    // this.PO_loadData(this.PO_searchKey, this.selectedFuncModuleCode);
    //sync permission
    // this.Perm_isShowSaveBtn = false;
    // // this.Perm_loadData(this.groupPermissionId);
    // //sync user permission
    // // this.UP_loadData(this.groupPermissionId, this.UP_searchKey)
    // this.UP_isCheckAll = false;
    // this.UP_selectedUser = [];
  }

  onSearch($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changePage($event){
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  openCreateModal(){
    this.actionTypeModal = "create";
    let data = {
      action: this.actionTypeModal,
      id: ""
    }
    this.actionModal.open(data);
  }

  openUpdateModal(id: string){
    this.actionTypeModal = "update";
    let data = {
      action: this.actionTypeModal,
      id: id
    }
    this.actionModal.open(data);
  }

  submitAction($event){
    this.actionModal.close();
    let data = {
      code: $event.form.code,
      name: $event.form.name
    } as GroupPermissionActionModel;
    if ($event.action === "create") this.onCreate(data);
    else if ($event.action === "update") this.onUpdate($event.form.id, data);
  }

  onCreate(data: GroupPermissionActionModel){
    try {
      this.permService.GP_create(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-group_perm_create_success'));
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onUpdate(id, data: GroupPermissionActionModel){
    try {
      this.permService.GP_update(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-group_perm_update_success'));
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  onDelete(id){
    try {
      this.permService.GP_delete(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('permission-group_perm_delete_success'));
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  changeStatus(id, status: boolean){
    try {
      this.permService.GP_changeStatus(id, status).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (status) this.toast.success(this.translate.instant('permission-group_perm_unlock_success'));
          else this.toast.success(this.translate.instant('permission-group_perm_lock_success'));
        
          this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}