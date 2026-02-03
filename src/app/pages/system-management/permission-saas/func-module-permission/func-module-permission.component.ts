import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import {
  _PermissionModel,
  PermissionActionModel,
  ObjClassModel,
  ObjClassActionModel,
  FuncModuleModel,
  GroupPermissionModel,
} from '../../shared/models/permission.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { CreatePermissionObjComponent } from '../create-permission-obj/create-permission-obj.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { ActionType } from '@app/shared/enums/action-type.enum';
import { TreeNode } from 'primeng/api';
import { PermissionType } from '@app/shared/enums/permission-type.enum';
import { TreeTable } from 'primeng/treetable';
import { PermissionSaasService } from '../../shared/services/permission-saas.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { UserPermisisonModel } from '@app/shared/models/user-permission.model';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'func-module-permission',
  templateUrl: './func-module-permission.component.html',
  styleUrls: ['./func-module-permission.component.scss'],
})
export class FuncModulePermissionComponent implements OnInit {
  //#region Input, Output

  @Input() selectedGroupPermission: GroupPermissionModel;
  @Input() set groupPermissionId(value: string) {
    this._groupPermissionId = value;
    this.refreshSelectPermission();
    if (value) {
      this._loadPermissionByGroup(value);
      this._getListMenuByPermissionGroup(value);
    }
  }
  get groupPermissionId(): string {
    return this._groupPermissionId;
  }

  @ViewChild(CreatePermissionObjComponent)
  createPermissionObjModal: CreatePermissionObjComponent;
  @ViewChild(TreeTable) treeTable: TreeTable;

  //#endregion

  //#region Constant

  private readonly _DEFAULT_PERMISSION = {
    [PermissionType.AllowView]: 0,
    [PermissionType.AllowCreate]: 0,
    [PermissionType.AllowUpdate]: 0,
    [PermissionType.AllowDelete]: 0,
  };
  readonly MODAL_TYPE = ActionType;

  //#endregion

  //#region Variable

  private _groupPermissionId: string;

  checkAll = {
    [PermissionType.AllowView]: 0,
    [PermissionType.AllowCreate]: 0,
    [PermissionType.AllowUpdate]: 0,
    [PermissionType.AllowDelete]: 0,
  };

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  page: number = 1;
  pageMenu: number = 1;
  pageSize: number = 10;

  //search
  searchKey: string = '';

  ////permission obj class
  listObjClass: ObjClassModel[] = [];
  listChildObjClass: ObjClassModel[] = [];
  listObjClassNode: TreeNode<ObjClassModel>[] = [];
  cols: any[];

  ////permission
  Perm_listPermissionByGroup: _PermissionModel[] = [];
  Perm_allPermission: _PermissionModel[] = [];
  userPermissionList: UserPermisisonModel[] = [];

  // func modules
  listMenuPermission: any[];
  listFuncModules: FuncModuleModel[] = [];
  categoryFuncModules: string[] = [FuncModuleCode.FMCCA, FuncModuleCode.FMITCA];
  allFuncModules: string[] = [];
  selectedFuncModuleCode: string = '';
  selectboxFuncModuleTitle: string =
    'permission-perm_obj_select-funcmodulecode_all';
  listChangedPermissionObjClass = [];
  // menuId: string = '9edd3f92-9028-4e72-87a7-1d2d415ca76a';
  menuId: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _permService: PermissionSaasService,
    private _userPermissionService: UserPermissionService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _mainService: MainService
  ) {
    this.cols = [
      {
        field: 'name',
        type: 'textbox',
        minWidth: '8rem',
        header: '',
        span: 2,
      },
      {
        field: PermissionType.AllowView,
        width: '4.5rem',
        type: 'checkbox',
        header: _translateService.instant('global_view_min'),
        span: 1,
      },
      {
        field: PermissionType.AllowCreate,
        width: '4.5rem',
        type: 'checkbox',
        header: _translateService.instant('global_create_min'),
        span: 1,
      },
      {
        field: PermissionType.AllowUpdate,
        width: '4.5rem',
        type: 'checkbox',
        header: _translateService.instant('global_update_min'),
        span: 1,
      },
      {
        field: PermissionType.AllowDelete,
        width: '4.5rem',
        type: 'checkbox',
        header: _translateService.instant('global_delete_min'),
        span: 1,
      },
    ];
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadFuncModuleList();
    this._loadListLayerPermission();
  }

  //#endregion

  //#region Event

  handleSelectFuncModule(data: any, tt: TreeTable) {
    this.menuId = data?.id;

    this._loadObjClass(this.menuId);

    const funcModuleCode = data?.data?.code || '';
    if (funcModuleCode) {
      tt.filter(funcModuleCode, 'funcModuleCode', 'equals');
    } else {
      tt.filter('', 'funcModuleCode', 'contains');
    }
  }

  handleSubmitUpdateObjClass($event) {
    this.createPermissionObjModal.close();
    let data = $event.form as ObjClassActionModel;
    this._updateObjClass($event.id, data);
  }

  handleCheckPermission(
    $event,
    fieldCode: PermissionType,
    objClassNode: TreeNode<ObjClassModel>
  ) {
    const objClass = objClassNode.data;
    const isChecked = Number($event);
    if (!objClass || isNaN(isChecked)) return;

    objClass[fieldCode] = isChecked;
    this.listChangedPermissionObjClass.push(objClass);
    objClassNode.children?.forEach((child) => {
      const childObjClass = child.data;
      if (!childObjClass) return;

      childObjClass[PermissionType.AllowView] = isChecked;
      childObjClass[fieldCode] = isChecked;
      this.listChangedPermissionObjClass.push(childObjClass);
    });

    if (!isChecked) {
      if (fieldCode !== PermissionType.AllowView) return;

      objClass[PermissionType.AllowCreate] = isChecked;
      objClass[PermissionType.AllowUpdate] = isChecked;
      objClass[PermissionType.AllowDelete] = isChecked;

      objClassNode.children?.forEach((child) => {
        const childObjClass = child.data;
        if (!childObjClass) return;

        childObjClass[PermissionType.AllowView] = isChecked;
        childObjClass[PermissionType.AllowCreate] = isChecked;
        childObjClass[PermissionType.AllowUpdate] = isChecked;
        childObjClass[PermissionType.AllowDelete] = isChecked;
      });
    } else {
      objClass[PermissionType.AllowView] = isChecked;
    }
  }

  handleCheckAllPermission($event, fieldCode: PermissionType, tt: TreeTable) {
    const isChecked = Number($event);
    if (isNaN(isChecked)) return;

    const listNode = (tt.filteredNodes ??
      tt.value) as TreeNode<ObjClassModel>[];

    this.checkAll[fieldCode] = isChecked;
    listNode
      ?.filter((node) => {
        const objClass = node.data as ObjClassModel;
        return this.userPermissionList.find(
          (permission) => permission.objClass.id === objClass?.id
        )?.[fieldCode];
      })
      ?.forEach((node) => {
        node.data[fieldCode] = isChecked;
        this.listChangedPermissionObjClass.push(node.data);
        const listChildNode = node.children;

        listChildNode?.forEach((childNode) => {
          childNode.data[fieldCode] = isChecked;
          this.listChangedPermissionObjClass.push(childNode.data);
        });
      });
  }

  handleSubmit($event) {
    const setChangedPermission = new Set(this.listChangedPermissionObjClass);
    const data = Array.from(setChangedPermission)?.map((permission) => {
      const result = new PermissionActionModel();
      result.allowCreate = permission.allowCreate;
      result.allowUpdate = permission.allowUpdate;
      result.allowDelete = permission.allowDelete;
      result.allowView = permission.allowView;
      result.objClass = { id: permission?.id } as ObjClassModel;
      result.permissionGroup = {
        id: this.groupPermissionId,
      } as GroupPermissionModel;
      return result;
    });

    this._updateList(Array.from(data));
  }

  //#endregion

  //#region Data

  private _loadObjClass(id: string) {
    if (!id) return;
    this._permService.OC_getListV2ByMenuId(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjClass = result.data as ObjClassModel[];
          this.listObjClassNode = this.convertToTreeNode(this.listObjClass);
          if (this.searchKey) {
            this._loadChildObjClass(this.searchKey);
          }
          this.mergePermissionToTreeNode(
            this.listObjClass,
            this.Perm_listPermissionByGroup
          );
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

  private _loadChildObjClass(searchKey: string) {
    this._permService.OC_getList(searchKey, FuncModuleCode.FMITDL).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listChildObjClass = result.data as ObjClassModel[];
          this.listObjClassNode = this.listObjClassNode.map((item) => {
            const listFilterChildObjClass = this.listChildObjClass.filter(
              (childObjClass) =>
                childObjClass?.parentObjClassCode === item?.data?.code
            );
            item.children = this.convertToTreeNode(listFilterChildObjClass);
            return item;
          });

          this.mergePermissionToTreeNode(
            this.listObjClass,
            this.Perm_listPermissionByGroup
          );
          this.mergePermissionToTreeNode(
            this.listChildObjClass,
            this.Perm_listPermissionByGroup
          );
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

  private _loadFuncModuleList() {
    this._permService.OC_getMenuListTreeV2('').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModules = result.data;
          this._loadObjClass(this.menuId);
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

  private _loadListLayerPermission() {
    this._userPermissionService.getUserPermissionByToken().subscribe((rs) => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.userPermissionList = result.data;
      }
    });
  }

  private _loadPermissionByGroup(groupId: string) {
    this._permService.Perm_getListByGroupPermission(groupId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.Perm_listPermissionByGroup = result.data as _PermissionModel[];
          this.mergePermissionToTreeNode(
            this.listObjClass,
            this.Perm_listPermissionByGroup
          );
          this.mergePermissionToTreeNode(
            this.listChildObjClass,
            this.Perm_listPermissionByGroup
          );
          this.setCheckAllPermission();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.listChangedPermissionObjClass = [];
      }
    );
  }

  private _updateList(data: PermissionActionModel[]) {
    this._permService.Perm_update_list(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('permission-perm_action_success')
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this._loadPermissionByGroup(this.groupPermissionId);
        this.listChangedPermissionObjClass = [];
      }
    );
  }

  private _updateObjClass(id: string, data: ObjClassActionModel) {
    this._permService.OC_update(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('permission-perm_obj_update_success')
          );
          this._loadObjClass(this.menuId);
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
          this.listMenuPermission = result.data.map((item) => item.menu);
          const listMenuPermissionChild = result.data.map((item) =>
            item.children.map((child) => child.menu)
          );
          this.listMenuPermission = this.listMenuPermission.concat(
            ...listMenuPermissionChild
          );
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

  convertToTreeNode(listObjClass) {
    const result = listObjClass?.map((item) => ({
      data: item,
    }));
    return result;
  }

  mergePermissionToTreeNode(listObjClass, listPermission) {
    listObjClass?.forEach((item) => {
      const objClassId = item.id;
      const permission = listPermission?.find(
        (permission) => permission.objClass?.id === objClassId
      );
      Object.assign(item, this._DEFAULT_PERMISSION, permission);
      item.permissionId = item.id;
      item.id = objClassId;
      item.isDisable = this.isDisabled(item, PermissionType.AllowView);
    });
    this.treeTable.filter(false, 'isDisable', 'equals');
    this.treeTable.sort({ field: 'allowView', order: -1 });
  }

  isCheckAllPermission(
    permissionType: PermissionType,
    listNode: TreeNode<ObjClassModel>[]
  ) {
    if (!listNode?.length) return 0;

    const result = listNode?.every((node) => {
      const isCheckAll = node.data?.[permissionType];
      const listChildNode = node.children;
      if (!listChildNode?.length) return isCheckAll;

      const isCheckAllChildNode = this.isCheckAllPermission(
        permissionType,
        listChildNode
      );
      return isCheckAll && isCheckAllChildNode;
    });

    return Number(result);
  }

  calculateTotalRecords(tt: TreeTable) {
    const listNodes = tt.filteredNodes ?? tt.value;
    const sumWithInitial = listNodes
      ?.map((node) => node.children?.length ?? 0)
      .reduce(
        (accumulator, currentValue) => accumulator + currentValue,
        listNodes.length
      );
    return sumWithInitial ?? tt.totalRecords;
  }

  displayRowIndex(currentNode: TreeNode<ObjClassModel>, tt: TreeTable) {
    const listNode = (tt.filteredNodes ??
      tt.value) as TreeNode<ObjClassModel>[];
    const index = listNode.findIndex(
      (node) =>
        node.data?.code === currentNode.data?.code &&
        (!currentNode.data?.subCode ||
          (currentNode.data?.subCode &&
            node.data?.subCode === currentNode.data?.subCode))
    );

    if (!currentNode?.parent) return index + 1;

    const parentNode = currentNode.parent;
    const parentNodeIndex = this.displayRowIndex(parentNode, tt);

    const listChildNode = parentNode.children;
    const childIndex = listChildNode.findIndex(
      (node) =>
        node.data?.code === currentNode.data?.code &&
        (!currentNode.data?.subCode ||
          (currentNode.data?.subCode &&
            node.data?.subCode === currentNode.data?.subCode))
    );

    return [parentNodeIndex, childIndex + 1].join('.');
  }

  isDisabled(objClass, field) {
    if (!this.groupPermissionId) return true;
    return !this.userPermissionList.find(
      (permission) => permission.objClass.id === objClass?.id
    )?.[field];
  }

  isDisabledAll(field, tt) {
    if (!this.groupPermissionId) return true;
    return (
      !this.userPermissionList.some((permission) => permission[field]) ||
      tt.filteredNodes?.length === 0
    );
  }

  refreshSelectPermission() {
    this.Perm_listPermissionByGroup = [];
    this.Perm_allPermission = [];
    this.listChangedPermissionObjClass = [];
    this.checkAll = {
      [PermissionType.AllowView]: 0,
      [PermissionType.AllowCreate]: 0,
      [PermissionType.AllowUpdate]: 0,
      [PermissionType.AllowDelete]: 0,
    };
  }

  isDisableCheckAllPermission(disabledField: string, tt: TreeTable) {
    const listNode = (tt.filteredNodes ??
      tt.value) as TreeNode<ObjClassModel>[];

    const isDisable = listNode?.every((node) => {
      const isDisableParent = node.data[disabledField];
      const listChildNode = node.children;
      const isDisableChildren = !listChildNode
        ? true
        : listChildNode?.every((childNode) => childNode.data[disabledField]);

      return isDisableParent && isDisableChildren;
    });
    return isDisable;
  }

  setCheckAllPermission() {
    if (!this.treeTable) return this.checkAll;

    const listNode = (this.treeTable.filteredNodes ??
      this.treeTable.value) as TreeNode<ObjClassModel>[];

    const checkAllView = this.isCheckAllPermission(
      PermissionType.AllowView,
      listNode
    );
    const checkAllCreate = this.isCheckAllPermission(
      PermissionType.AllowCreate,
      listNode
    );
    const checkAllUpdate = this.isCheckAllPermission(
      PermissionType.AllowUpdate,
      listNode
    );
    const checkAllDelete = this.isCheckAllPermission(
      PermissionType.AllowDelete,
      listNode
    );
    this.checkAll = {
      [PermissionType.AllowView]: checkAllView,
      [PermissionType.AllowCreate]: checkAllCreate,
      [PermissionType.AllowUpdate]: checkAllUpdate,
      [PermissionType.AllowDelete]: checkAllDelete,
    };
  }

  //#endregion
}
