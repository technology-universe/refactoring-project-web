import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TreeNode } from 'primeng/api';
import { MainService } from '@app/core/services/main/main.service';
import { combineLatest } from 'rxjs';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TreeTable } from 'primeng/treetable';
import { CreateMenuPermissionComponent } from '../create-menu-permission/create-menu-permission.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ActionType } from '@app/shared/enums/action-type.enum';
import { MenuActionModel } from '../shared/models/permission.model';

@Component({
  selector: 'menu-permission',
  templateUrl: './menu-permission.component.html',
  styleUrls: ['./menu-permission.component.scss'],
})
export class MenuPermissionComponent implements OnInit {
  //#region Input, Output

  @Input() set groupPermissionId(value: string) {
    this._groupPermissionId = value;
    if (value) this._getListMenuByPermissionGroup(value);
  }
  get groupPermissionId(): string {
    return this._groupPermissionId;
  }
  @Input() set domainId(value: string) {
    this._domainId = value ?? this.DEFAULT_DOMAIN;
    this._getListTreeMenu();
  }
  get domainId(): string {
    return this.selectedTypeCode === 1 ? this.DEFAULT_DOMAIN : this._domainId;
  }
  @Input() set selectedTypeCode(value: number) {
    this._selectedTypeCode = value ?? 1;
    this._getListTreeMenu();
  }
  get selectedTypeCode(): number {
    return this._selectedTypeCode;
  }

  @ViewChild('menuTreeTable') menuTreeTable: TreeTable;
  @ViewChild(CreateMenuPermissionComponent)
  actionMenuModal: CreateMenuPermissionComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Constant

  private readonly DEFAULT_DOMAIN = '00000000-0000-0000-0000-000000000000';

  //#endregion

  //#region Variable

  private _groupPermissionId: string;
  private _domainId: string = this.DEFAULT_DOMAIN;
  private _selectedTypeCode: number = 1;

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
  pageSize: number = 10;
  totalMenu: number = 0;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _mainService: MainService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleNodeSelect($event) {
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

    if (listValidSelectedNode?.length === 0) {
      this._getListMenuByPermissionGroup(this.groupPermissionId);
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
      return this._mainService.createMenuPermission(data);
    });

    combineLatest(listServiceCall).subscribe(
      (resultArray: any) => {
        const isSuccess = resultArray.every(
          (element) => element.code == 3 || element.code == 0
        );
        if (isSuccess) {
          this._toastrService.success(
            this._translateService.instant('permission-menu_perm_show_success')
          );
          this._getListMenuByPermissionGroup(this.groupPermissionId);
        } else {
          this._toastrService.error(
            this._translateService.instant('permission-menu_perm_show_fail')
          );
        }
      },
      (error) => {
        console.error(error.message);
      }
    );
  }

  handleNodeUnselect($event) {
    const node = $event.node;
    const listSelectedNode = this.flatArrayUnselectEvent(node).filter(
      (element) => element.data.allowPerm != 0 && element.data.allowPerm != 2
    );

    node.data.allowDelete = !node.data.allowDelete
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
      this._getListMenuByPermissionGroup(this.groupPermissionId);
    }

    const menuPermissionId = node?.data?.menuPermissionId;
    if (!menuPermissionId) return;

    this._mainService.deleteMenuPermissionCascade(menuPermissionId).subscribe(
      (rs: any) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0 || result.code == 3) {
          this._toastrService.success(
            this._translateService.instant('permission-menu_perm_hide_success')
          );
          this._getListMenuByPermissionGroup(this.groupPermissionId);
        } else {
          this._toastrService.error(
            this._translateService.instant('permission-menu_perm_hide_fail')
          );
        }
      },
      (error) => {
        console.error(error.message);
      }
    );
  }

  handleOpenCreateModal() {
    const data = {
      action: ActionType.Create,
    };
    this.actionMenuModal.open(data);
  }

  handleEditMenu($event) {
    const data = {
      action: ActionType.Update,
      data: $event.node.data,
      parent: $event.parent?.data,
    };

    this.actionMenuModal.open(data);
  }

  handleOpenDeleteModal(id: string) {
    this.modalType = 'delete';
    this.title = 'permission-menu_perm_delete_title';
    this.subTitle = 'permission-menu_perm_delete_subtitle';
    this.deleteModal.open(id);
  }

  handleSearchMenu($event) {
    const searchKey = decodeURIComponent($event.search_string);
    this.menuTreeTable.filterGlobal(searchKey, 'contains');
  }

  handleFilterMenu($event) {
    this.totalMenu = this.countData($event.filteredValue);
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
    const message = this._translateService.instant(
      'permission-menu_perm_active_success'
    );
    this._activeMenu(listIdInactiveMenu, message);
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
    const message = this._translateService.instant(
      'permission-menu_perm_inactive_success'
    );
    this._activeMenu(listIdInactiveMenu, message);
  }

  handleSubmitCreateUpdate($event) {
    this.actionMenuModal.close();
    const data = $event.form as MenuActionModel;
    if ($event.action === ActionType.Create) {
      this._create(data);
    } else {
      this._update(data);
    }
  }

  handleSubmitDelete($event) {
    const id = $event as string;
    this._delete(id);
  }

  //#endregion

  //#region Data

  private _getListTreeMenu() {
    this._mainService.getMenuListTree_V2(this.domainId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.cols = [
            // { field: 'id', header: 'Mã' },
            {
              field: 'name',
              size: '250px',
              header: this._translateService.instant(
                'permission-menu_perm_name'
              ),
            },
            {
              field: 'path',
              size: '200px',
              header: this._translateService.instant(
                'permission-menu_perm_path'
              ),
            },
            {
              field: 'iConUrl',
              size: '150px',
              header: this._translateService.instant(
                'permission-menu_perm_icon'
              ),
            },
            {
              field: 'seq',
              size: '100px',
              header: this._translateService.instant(
                'permission-menu_perm_seq'
              ),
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
            this._getListMenuByPermissionGroup(this.groupPermissionId);
          }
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

  private _getListMenuByPermissionGroup(id) {
    this._mainService.getListMenuByPermissionGroup(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedNodes = result.data.map((element) =>
            this.convertJsonToTreeNodeMenuPermission(element)
          );
          this.selectedNodes = this.flatArray(this.selectedNodes);
          this.selectedNodesOriginal = [...this.selectedNodes];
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

  private _activeMenu(listId, message) {
    this._mainService.activeMenu(listId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(message);
          this._getListTreeMenu();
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

  private _create(data) {
    this._mainService.createMenu(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant(
              'permission-menu_perm_create_success'
            )
          );
          this._getListTreeMenu();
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

  private _update(data) {
    this._mainService.updateMenu(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant(
              'permission-menu_perm_update_success'
            )
          );
          this._getListTreeMenu();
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

  private _delete(id) {
    this._mainService.deleteMenu(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.deleteModal.close();
          this._toastrService.success(
            this._translateService.instant(
              'permission-menu_perm_delete_success'
            )
          );
          this._getListTreeMenu();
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

  //#endregion

  //#region Method

  getParentNodes(node: TreeNode, array: TreeNode[] = []) {
    if (node.parent) {
      array = this.getParentNodes(node.parent);
    }
    array.push(node);
    return [...array];
  }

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
      current.data.allowDelete = !current.data.allowDelete
        ? current.data.allowDelete
        : current.data?.allowPerm != 0 && current.data?.allowPerm != 2;
      node.data.allowDelete = !node.data.allowDelete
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

  countData(array: any) {
    return array.reduce((results: number, element: any) => {
      if (!!element.children) {
        results += 1 + this.countData(element.children);
      }

      return results;
    }, 0);
  }

  //#endregion
}
