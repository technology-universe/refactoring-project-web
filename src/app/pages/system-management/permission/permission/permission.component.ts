import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import {
  GroupPermissionModel,
  _PermissionModel,
  PermissionActionModel,
  ObjClassModel,
  ObjClassActionModel,
  FuncModuleModel,
  MenuActionModel,
  PermissionAreaModel,
} from '../../shared/models/permission.model';
import { UserService } from '../../shared/services/user.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { CreatePermissionObjComponent } from '../create-permission-obj/create-permission-obj.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { TreeNode } from 'primeng/api';
import { MainService } from '@app/core/services/main/main.service';
import { TreeTable } from 'primeng/treetable';
import { CreateMenuPermissionComponent } from '../create-menu-permission/create-menu-permission.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { combineLatest } from 'rxjs';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DistrictModel } from '@app/shared/models/main.model';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { environment } from '@env/environment';
import { map } from 'rxjs/operators';

@Component({
  selector: 'obj-class-permission',
  templateUrl: './permission.component.html',
  styleUrls: ['./permission.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class PermissionComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  menu: TreeNode[];
  treeNodes: TreeNode[] = [];
  treeNodesDefault: TreeNode[];
  treeNodesAdmin: TreeNode[];
  selectedNodesOriginal: TreeNode[];
  selectedNodes: TreeNode[];
  cols: any[];
  title: string;
  subTitle: string;
  modalType: string;

  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  page: number = 1;
  pageMenu: number = 1;
  pageSize: number = 10;
  totalMenu: number = 0;

  //sort area
  sortArea: string = 'desc';
  sortAreaBy: string = 'name';
  pageArea: number = 1;
  pageAreaSize: number = 10;
  searchAreaKey: string = '';

  //search
  searchKey: string = '';

  ////group permission
  groupPermissionId: string;
  selectedGroupPermission: GroupPermissionModel;

  ////permission obj class
  showingData: ObjClassModel[] = [];
  listArea: DistrictModel[] = [];
  listPermissionArea: PermissionAreaModel[] = [];
  @ViewChild(CreatePermissionObjComponent) actionModal;
  @ViewChild(CreateMenuPermissionComponent)
  actionMenuModal: CreateMenuPermissionComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;
  @ViewChild('menuTreeTable') menuTreeTable: TreeTable;

  ////permission
  Perm_listPermissionByGroup: _PermissionModel[] = [];
  Perm_allPermission: _PermissionModel[] = [];

  // func modules
  listFuncModules: FuncModuleModel[] = [];
  categoryFuncModules: string[] = ['FMCCA', 'FMITCA'];
  allFuncModules: string[] = [];
  selectedFuncModuleCode: string = '';
  selectboxFuncModuleTitle: string =
    'permission-perm_obj_select-funcmodulecode_all';

  constructor(
    public authService: AuthService,
    private permService: PermissionService,
    public userService: UserService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public translate: TranslateService,
    public basicService: BasicService,
    private mainService: MainService,
    private _administrativeUnitService: AdministrativeUnitService
  ) {}

  ngOnInit(): void {
    this.loadFuncModuleList();
    this.loadAllPermission();
    this.getListTreeMenu();
    this.loadArea();
  }

  onSelectedGroupPermission(groupPermission: GroupPermissionModel) {
    this.selectedGroupPermission = groupPermission;
    this.groupPermissionId = this.selectedGroupPermission.id;
    //sync obj class
    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
    //sync permission
    this.loadPermissionByGroup(this.groupPermissionId);
    this.getListMenuByPermissionGroup(this.groupPermissionId);
    this.PA_getList();
  }

  onDeleteGroupPermission() {
    this.selectedGroupPermission = null;
    this.groupPermissionId = '';
  }

  //#region Object Class & Func Module
  loadObjClass(searchKey: string, funcModuleCode: string) {
    this.permService.OC_getList(searchKey, funcModuleCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data as ObjClassModel[];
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

  loadFuncModuleList() {
    this.permService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModules = result.data;
          this.allFuncModules = [];
          for (let fm of this.listFuncModules) {
            if (fm.code == 'FMITDL')
              this.listFuncModules = Basic.removeObj(this.listFuncModules, fm);
            else this.allFuncModules.push(fm.code);
          }
          this.selectedFuncModuleCode = this.allFuncModules.join(',');
          this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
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

  loadArea() {
    this._administrativeUnitService.getDistrictWithProviceCode(environment.PROVINCE_CODE,this.sortAreaBy,this.sortArea,this.searchAreaKey).toPromise().then(data => {
      let result = data as ApiReturnModel
      if (result.code === 0) {
        this.listArea = result.data;
      }
      else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    }) 
  }

  onSelectFuncModule(data: any) {
    if (data.data) this.selectedFuncModuleCode = data.data.code;
    else this.selectedFuncModuleCode = this.allFuncModules?.join(',');

    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
    this.page = 1;
  }

  searchObjClass($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
  }

  searchArea($event) {
    this.pageArea = 1;
    this.searchAreaKey = $event.search_string;
    this.loadArea();
  }

  openUpdateObjClassModal(id: string) {
    this.actionModal.open(id);
  }

  submitActionObjClass($event) {
    this.actionModal.close();
    let data = $event.form as ObjClassActionModel;
    this.updateObjClass($event.id, data);
  }

  updateObjClass(id: string, data: ObjClassActionModel) {
    this.permService.OC_update(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm_obj_update_success')
          );
          this.loadObjClass(this.searchKey, this.selectedFuncModuleCode);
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

  //#region Permission
  loadAllPermission() {
    this.permService.Perm_getList().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.Perm_allPermission = result.data as _PermissionModel[];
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

  loadPermissionByGroup(groupId: string) {
    this.permService.Perm_getListByGroupPermission(groupId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.Perm_listPermissionByGroup = result.data as _PermissionModel[];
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

  Perm_checkBox(objClass: ObjClassModel, id: string, action: string) {
    let check = false;
    if (!this.groupPermissionId) return false;
    if (
      this.categoryFuncModules.includes(objClass.funcModuleCode) &&
      action == 'view'
    )
      return true;
    if (this.Perm_listPermissionByGroup.length == 0) return false;
    else {
      for (let item of this.Perm_listPermissionByGroup) {
        if (item.objClass.id == id) {
          switch (action) {
            case 'view':
              if (item.allowView == 1) check = true;
              break;
            case 'create':
              if (item.allowCreate == 1) check = true;
              break;
            case 'update':
              if (item.allowUpdate == 1) check = true;
              break;
            case 'delete':
              if (item.allowDelete == 1) check = true;
              break;
            default:
              check = false;
              break;
          }
        }
      }
    }
    return check;
  }
  
  Perm_area_checkBox(area: DistrictModel, id: string) {
    let check = false;
    if (!this.groupPermissionId) return check;

    check = this.listPermissionArea?.some(permissionArea =>
      permissionArea?.district?.id === area?.id &&
      permissionArea?.permissionGroup?.id === this.groupPermissionId);

    return check;
  }

  Perm_disabled(objClass: ObjClassModel, id: string, action: string) {
    let disabled = false;

    if (!this.groupPermissionId) return true;
    if (
      this.categoryFuncModules.includes(objClass.funcModuleCode) &&
      action == 'view'
    )
      return true;

    for (let item of this.Perm_listPermissionByGroup) {
      if (item.objClass.id == id) {
        switch (action) {
          case 'view':
            if (item.allowView == 2) disabled = true;
            break;
          case 'create':
            if (item.allowCreate == 2) disabled = true;
            break;
          case 'update':
            if (item.allowUpdate == 2) disabled = true;
            break;
          case 'delete':
            if (item.allowDelete == 2) disabled = true;
            break;
          default:
            disabled = false;
            break;
        }
      }
    }
    return disabled;
  }

  Perm_onCheck(
    objClass: ObjClassModel,
    checkView: boolean,
    checkCreate: boolean,
    checkUpdate: boolean,
    checkDelete: boolean
  ) {
    let data = {
      allowCreate: checkCreate ? 1 : 0,
      allowDelete: checkDelete ? 1 : 0,
      allowUpdate: checkUpdate ? 1 : 0,
      allowView: checkView ? 1 : 0,
      objClass: objClass,
      permissionGroup: this.selectedGroupPermission,
    } as PermissionActionModel;

    this.Perm_submitSaveChanges(data);
  }

  Perm_area_onCheck(
    area: DistrictModel,
    check: boolean
  ) {
    if (!area) return;

    if (!check) {
      const permissionArea = this.listPermissionArea?.find(permissionArea =>
        permissionArea?.district?.id === area?.id &&
        permissionArea?.permissionGroup?.id === this.groupPermissionId);
        
      if (!permissionArea?.id) return;
      this.PA_delete(permissionArea.id);
      
      return;
    }

    const isExist = this.listPermissionArea?.some(permissionArea =>
      permissionArea?.district?.id === area?.id &&
      permissionArea?.permissionGroup?.id === this.groupPermissionId);
    if (isExist) return;

    const data = {
      district: area,
      permissionGroup: this.selectedGroupPermission,
    } as PermissionAreaModel;
    
    this.PA_create(data);
  }

  Perm_checkboxAll(action: string) {
    let check = false;
    if (this.groupPermissionId) {
      let arr = [];
      for (let objClass of this.showingData) {
        for (let perm of this.Perm_listPermissionByGroup) {
          if (objClass?.id == perm?.objClass?.id) arr.push(perm);
        }
      }
      if (arr.length > 0 && arr.length >= this.showingData.length) {
        if (action == 'view') {
          check = true;
          arr.forEach((perm: _PermissionModel) => {
            if (perm.allowView == 0) check = false;
          });
        }
        if (action == 'update') {
          check = true;
          arr.forEach((perm: _PermissionModel) => {
            if (perm.allowUpdate == 0) check = false;
          });
        }
        if (action == 'create') {
          check = true;
          arr.forEach((perm: _PermissionModel) => {
            if (perm.allowCreate == 0) check = false;
          });
        }
        if (action == 'delete') {
          check = true;
          arr.forEach((perm: _PermissionModel) => {
            if (perm.allowDelete == 0) check = false;
          });
        }
      } else check = false;
    }
    return check;
  }

  Perm_onCheckAll(action: string, isCheck: boolean) {
    for (let obj of this.showingData) {
      let data = {
        objClass: obj,
        permissionGroup: this.selectedGroupPermission,
      } as PermissionActionModel;
      if (action == 'view') data.allowView = isCheck ? 1 : 0;
      if (action == 'create') data.allowCreate = isCheck ? 1 : 0;
      if (action == 'update') data.allowUpdate = isCheck ? 1 : 0;
      if (action == 'delete') data.allowDelete = isCheck ? 1 : 0;
      this.Perm_submitSaveChanges(data);
    }
  }
  
  Perm_area_checkboxAll() {
    let check = false;
    if (!this.groupPermissionId) return check;

    check = this.listArea?.every(area => this.listPermissionArea?.some(permissionArea =>
      permissionArea?.district?.id === area?.id &&
      permissionArea?.permissionGroup?.id === this.groupPermissionId));

    return check;
  }

  Perm_area_onCheckAll(isCheck: boolean) {
    if (!isCheck) {
      const listPA_delete = [];
      for (const permissionArea of this.listPermissionArea) {
        if (!permissionArea?.id) continue;
        listPA_delete.push(this.permService.PA_delete(permissionArea.id));
      }

      this.PA_create_list(listPA_delete);

      return;
    }

    const listPA_create = [];
    for (const area of this.listArea) {
      const isExist = this.listPermissionArea?.some(permissionArea =>
        permissionArea?.district?.id === area?.id &&
        permissionArea?.permissionGroup?.id === this.groupPermissionId);
      if (isExist) continue;

      const data = {
        district: area,
        permissionGroup: this.selectedGroupPermission,
      } as PermissionAreaModel;
      
      listPA_create.push(this.permService.PA_create(data));
    }

    this.PA_create_list(listPA_create);
  }

  Perm_submitSaveChanges(data: PermissionActionModel) {
    this.Perm_update(data);
  }

  Perm_create(data: PermissionActionModel) {
    this.permService.Perm_create(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm_action_success')
          );
          this.loadPermissionByGroup(this.groupPermissionId);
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

  Perm_update(data: PermissionActionModel) {
    this.permService.Perm_update(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm_action_success')
          );
          this.loadPermissionByGroup(this.groupPermissionId);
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

  //#region Menu

  convertJsonToTreeNode(array) {
    const treeNode = array.children.map((element) =>
      this.convertJsonToTreeNode(element)
    );
    treeNode.sort((item1, item2) => item1.data.seq - item2.data.seq);
    const result = {
      children: treeNode,
      data: array,
    };
    return result;
  }

  convertJsonToTreeNodeMenuPermission(element) {
    const menu = {
      data: { ...element.menu, menuPermissionId: element.id },
      children: element.children,
    };
    if (menu.children?.length)
      menu.children = menu.children.map((element) =>
        this.convertJsonToTreeNodeMenuPermission(element)
      );
    return menu;

    // const result = array.map(element => {
    //   const menu = {...element.menu};
    //   menu.children = element.children;
    //   if(menu.children?.length) menu.children = this.convertJsonToTreeNodeMenuPermission(element.children);
    //   return menu;
    // })
    // return result;
  }

  flatArray(array: TreeNode[], total: TreeNode[] = []): TreeNode[] {
    return array.reduce((total, current) => {
      total.push(current);
      if (current.children?.length) this.flatArray(current.children, total);
      return total;
    }, total);
  }

  flatArrayUnselectEvent(node: TreeNode, total: TreeNode[] = []): TreeNode[] {
    const array = node.children;
    return array.reduce((total, current) => {
      total.push(current);
      if (current.children?.length) this.flatArrayUnselectEvent(current, total);
      current.data.allowDelete =
        current.data.allowDelete === false
          ? current.data.allowDelete
          : current.data?.allowPerm != 0 && current.data?.allowPerm != 2;
      node.data.allowDelete =
        node.data.allowDelete === false
          ? node.data.allowDelete
          : current.data.allowDelete;
      return total;
    }, total);
  }

  findItem(searchItem: TreeNode, array: TreeNode[]): TreeNode {
    let result;
    if (!array) return result;
    for (const item of array) {
      if (searchItem.data.id.includes(item.data.id)) {
        result = searchItem ?? result;
        break;
      }
      result = this.findItem(searchItem, item.children) ?? result;
    }
    return result;
  }

  getListTreeMenu() {
    this.mainService.getMenuListTree().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.cols = [
            // { field: 'id', header: 'Mã' },
            {
              field: 'name',
              size: '250px',
              header: this.translate.instant('permission-menu_perm_name'),
            },
            {
              field: 'path',
              size: '200px',
              header: this.translate.instant('permission-menu_perm_path'),
            },
            {
              field: 'iConUrl',
              size: '150px',
              header: this.translate.instant('permission-menu_perm_icon'),
            },
            {
              field: 'seq',
              size: '100px',
              header: this.translate.instant('permission-menu_perm_seq'),
            },
          ];
          this.menu = result.data.map((element) =>
            this.convertJsonToTreeNode(element)
          );
          this.menu.sort((item1, item2) => item1.data.seq - item2.data.seq);

          // this.treeNodes = this.menu.slice(
          //   (this.page - 1) * this.pageSize,
          //   this.page * this.pageSize
          // );
          this.treeNodes = this.menu;
          const selectedMenu = this.flatArray(this.menu);
          this.treeNodesAdmin = selectedMenu.filter(
            (element) => element.data?.allowPerm === 0
          );
          this.treeNodesDefault = selectedMenu.filter(
            (element) => element.data?.allowPerm === 2
          );
          this.selectedNodes = [...this.treeNodesDefault];
          this.totalMenu = this.countData(this.treeNodes);

          if (this.groupPermissionId) {
            this.getListMenuByPermissionGroup(this.groupPermissionId);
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

  getListMenuByPermissionGroup(id) {
    this.mainService.getListMenuByPermissionGroup(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedNodes = result.data.map((element) =>
            this.convertJsonToTreeNodeMenuPermission(element)
          );
          this.selectedNodes = this.flatArray(this.selectedNodes);
          this.selectedNodesOriginal = [...this.selectedNodes];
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

  getParentNodes(node: TreeNode, array: TreeNode[] = []) {
    if (node.parent) {
      array = this.getParentNodes(node.parent);
    }
    array.push(node);
    return [...array];
  }

  nodeSelect($event) {
    const node = $event.node;

    const listSelectedParentNode = this.getParentNodes(node);

    const listSelectedChildNode = this.flatArray(node.children);

    const listSelectedNode = [
      ...listSelectedParentNode,
      ...listSelectedChildNode,
    ].filter(
      (element) => element.data.allowPerm != 0 && element.data.allowPerm != 2
    );

    const listValidSelectedNode = listSelectedNode.filter((selectedNode) => {
      const result = this.selectedNodesOriginal.find(
        (element) => element?.data?.id === selectedNode?.data?.id
      );
      return !result?.data?.menuPermissionId;
    });

    // const result = this.selectedNodes
    //   .filter(
    //     (element) =>
    //       !element.data?.menuPermissionId &&
    //       element.children?.length === 0 &&
    //       element.data.allowPerm != 0
    //   )
    //   .map((element) => element.data?.id);

    if (listValidSelectedNode?.length === 0) {
      this.getListMenuByPermissionGroup(this.groupPermissionId);
    }

    const listServiceCall = listValidSelectedNode.map((item) => {
      const data = {
        permissionGroup: {
          id: this.groupPermissionId,
        },
        menu: {
          id: item.data?.id,
        },
      };
      return this.mainService.createMenuPermission(data);
    });

    combineLatest(listServiceCall).subscribe(
      (resultArray: any) => {
        const isSuccess = resultArray.every(
          (element) => element.code == 3 || element.code == 0
        );
        if (isSuccess) {
          this.toast.success(
            this.translate.instant('permission-menu_perm_show_success')
          );
          this.getListMenuByPermissionGroup(this.groupPermissionId);
        } else {
          this.toast.error(
            this.translate.instant('permission-menu_perm_show_fail')
          );
        }
      },
      (error) => {
        console.error(error.message);
      }
    );
  }

  nodeUnselect($event) {
    const node = $event.node;
    const listSelectedNode = this.flatArrayUnselectEvent(node).filter(
      (element) => element.data.allowPerm != 0 && element.data.allowPerm != 2
    );

    node.data.allowDelete =
      node.data.allowDelete === false
        ? node.data.allowDelete
        : node.data?.allowPerm != 0 && node.data?.allowPerm != 2;
    listSelectedNode.push(node);

    const listValidSelectedNode = listSelectedNode.filter((selectedNode) => {
      const result = this.selectedNodesOriginal.find(
        (element) => element?.data?.id === selectedNode?.data?.id
      );
      selectedNode.data.menuPermissionId = result?.data?.menuPermissionId;
      return result?.data?.menuPermissionId && selectedNode.data?.allowDelete;
    });

    if (listValidSelectedNode?.length === 0) {
      this.getListMenuByPermissionGroup(this.groupPermissionId);
    }

    const menuPermissionId = node?.data?.menuPermissionId;
    if (!menuPermissionId) return;

    this.mainService.deleteMenuPermissionCascade(menuPermissionId).subscribe(
      (rs: any) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0 || result.code == 3) {
          this.toast.success(
            this.translate.instant('permission-menu_perm_hide_success')
          );
          this.getListMenuByPermissionGroup(this.groupPermissionId);
        } else {
          this.toast.error(
            this.translate.instant('permission-menu_perm_hide_fail')
          );
        }
      },
      (error) => {
        console.error(error.message);
      }
    );

    // const listServiceCall = listValidSelectedNode.map((item) =>
    //   this.mainService.deleteMenuPermission(item.data.menuPermissionId)
    // );

    // combineLatest(listServiceCall).subscribe(
    //   (resultArray: any) => {
    //     const isSuccess = resultArray.every(
    //       (element) => element.code == 3 || element.code == 0
    //     );
    //     if (isSuccess) {
    //       this.toast.success(
    //         this.translate.instant('permission-menu_perm_hide_success')
    //       );
    //       this.getListMenuByPermissionGroup(this.groupPermissionId);
    //     } else {
    //       this.toast.error(
    //         this.translate.instant('permission-menu_perm_hide_fail')
    //       );
    //     }
    //   },
    //   (error) => {
    //     console.error(error.message);
    //   }
    // );
  }

  openCreateModal() {
    const data = {
      action: 'create',
    };
    this.actionMenuModal.open(data);
  }

  editMenu($event) {
    const data = {
      action: 'update',
      data: $event.node.data,
      parent: $event.parent?.data,
    };

    this.actionMenuModal.open(data);
  }

  openDeleteModal(id: string) {
    this.modalType = 'delete';
    this.title = 'permission-menu_perm_delete_title';
    this.subTitle = 'permission-menu_perm_delete_subtitle';
    this.deleteModal.open(id);
  }

  onPageChange($event) {
    this.page = $event;
    this.treeNodes = this.menu.slice(
      (this.page - 1) * this.pageSize,
      this.page * this.pageSize
    );
  }

  searchMenu($event) {
    const searchKey = decodeURIComponent($event.search_string);
    this.menuTreeTable.filterGlobal(searchKey, 'contains');
  }

  countData(array: any) {
    return array.reduce((results: number, element: any) => {
      if (!!element.children) {
        results += 1 + this.countData(element.children);
      }

      return results;
    }, 0);
  }

  onFilterMenu($event) {
    this.totalMenu = this.countData($event.filteredValue);
  }

  submitActionMenu($event) {
    this.actionMenuModal.close();
    const data = $event.form as MenuActionModel;
    if ($event.action === 'create') {
      this.mainService.createMenu(data).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(
              this.translate.instant('permission-menu_perm_create_success')
            );
            this.getListTreeMenu();
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    } else {
      this.mainService.updateMenu(data).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(
              this.translate.instant('permission-menu_perm_update_success')
            );
            this.getListTreeMenu();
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
  }

  submitDelete($event) {
    this.mainService.deleteMenu($event).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.deleteModal.close();
          this.toast.success(
            this.translate.instant('permission-menu_perm_delete_success')
          );
          this.getListTreeMenu();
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

  handleActiveMenu($event) {
    const node = $event.node as TreeNode;
    if (!node) return;

    const listOldInactiveMenu = this.flatArray(this.treeNodes).filter(
      (menu) => menu.data.active === 0
    );
    const listActiveMenu = this.flatArray([node]);

    if (!listOldInactiveMenu && !listActiveMenu) return;

    const listNewInactiveMenu = listOldInactiveMenu.filter(
      (oldInactiveMenu) =>
        !listActiveMenu.some(
          (activeMenu) => activeMenu.data.id === oldInactiveMenu.data.id
        )
    );
    if (!listNewInactiveMenu) return;

    const listIdInactiveMenu = listNewInactiveMenu.map((menu) => ({
      id: menu?.data?.id,
    }));
    const message = this.translate.instant(
      'permission-menu_perm_active_success'
    );
    this.activeMenu(listIdInactiveMenu, message);
  }

  handleInactiveMenu($event) {
    const node = $event.node as TreeNode;
    if (!node) return;

    const listOldInactiveMenu = this.flatArray(this.treeNodes).filter(
      (menu) => menu.data.active === 0
    );
    const listInactiveMenu = this.flatArray([node]);

    if (!listOldInactiveMenu && !listInactiveMenu) return;

    const listNewInactiveMenu = [...listOldInactiveMenu, ...listInactiveMenu];
    if (!listNewInactiveMenu) return;

    const listIdInactiveMenu = listNewInactiveMenu.map((menu) => ({
      id: menu?.data?.id,
    }));
    const message = this.translate.instant(
      'permission-menu_perm_inactive_success'
    );
    this.activeMenu(listIdInactiveMenu, message);
  }

  activeMenu(listId, message) {
    this.mainService.activeMenu(listId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(message);
          this.getListTreeMenu();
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

  //#region Permission Area

  PA_getList() {
    this.permService.PA_getList(this.selectedGroupPermission.code, '', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPermissionArea = result.data as PermissionAreaModel[];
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

  PA_create(data: PermissionAreaModel) {
    this.permService.PA_create(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm-area_action_success')
          );
          this.PA_getList();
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

  PA_create_list(listPA_create) {
    const result = combineLatest(listPA_create);
    result.subscribe(
      (listResponse) => {
        const listResult = listResponse as ApiReturnModel[];
        const result = listResult.find((response) => response.code != 0);
        if (!result) {
          this.toast.success(
            this.translate.instant('permission-perm-area_action_success')
          );
          this.PA_getList();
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

  PA_delete(permissionAreaId: string) {
    this.permService.PA_delete(permissionAreaId).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('permission-perm-area_action_success')
          );
          this.PA_getList();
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

  PA_delete_list(listPA_delete) {
    const result = combineLatest(listPA_delete);
    result.subscribe(
      (listResponse) => {
        const listResult = listResponse as ApiReturnModel[];
        const result = listResult.find((response) => response.code != 0);
        if (!result) {
          this.toast.success(
            this.translate.instant('permission-perm-area_action_success')
          );
          this.PA_getList();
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

}
