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
    if (value) this._loadPermissionByGroup(value);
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
  private _checkAll = {
    [PermissionType.AllowView]: 0,
    [PermissionType.AllowCreate]: 0,
    [PermissionType.AllowUpdate]: 0,
    [PermissionType.AllowDelete]: 0,
  };

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  get checkAll() {
    if (!this.treeTable) return this._checkAll;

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
    this._checkAll = {
      [PermissionType.AllowView]: checkAllView,
      [PermissionType.AllowCreate]: checkAllCreate,
      [PermissionType.AllowUpdate]: checkAllUpdate,
      [PermissionType.AllowDelete]: checkAllDelete,
    };
    return this._checkAll;
  }

  //sort
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  page: number = 1;
  pageMenu: number = 1;
  pageSize: number = 10;

  //search
  searchKey: string = '';

  ////permission obj class
  listObjClassOrigin: ObjClassModel[] = [];
  listChildObjClassOrigin: ObjClassModel[] = [];
  listObjClass: ObjClassModel[] = [];
  listChildObjClass: ObjClassModel[] = [];
  listObjClassNode: TreeNode<ObjClassModel>[] = [];
  cols: any[];

  ////permission
  Perm_listPermissionByGroup: _PermissionModel[] = [];
  Perm_allPermission: _PermissionModel[] = [];

  // func modules
  listFuncModules: FuncModuleModel[] = [];
  categoryFuncModules: string[] = [FuncModuleCode.FMCCA, FuncModuleCode.FMITCA];
  allFuncModules: string[] = [];
  selectedFuncModuleCode: string = '';
  selectboxFuncModuleTitle: string =
    'permission-perm_obj_select-funcmodulecode_all';
  listChangedPermission = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _permService: PermissionService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService
  ) {
    this.cols = [
      { field: 'name', width: '200px', type: 'textbox', header: '' },
      {
        field: PermissionType.AllowView,
        width: '50px',
        type: 'checkbox',
        header: _translateService.instant('global_view_min'),
      },
      {
        field: PermissionType.AllowCreate,
        width: '50px',
        type: 'checkbox',
        header: _translateService.instant('global_create_min'),
      },
      {
        field: PermissionType.AllowUpdate,
        width: '50px',
        type: 'checkbox',
        header: _translateService.instant('global_update_min'),
      },
      {
        field: PermissionType.AllowDelete,
        width: '50px',
        type: 'checkbox',
        header: _translateService.instant('global_delete_min'),
      },
    ];
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadFuncModuleList();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadObjClass(this.searchKey, this.selectedFuncModuleCode);
  }

  handleSelectFuncModule(data: any, tt: TreeTable) {
    if (data?.data?.code) tt.filter(data.data.code, 'funcModuleCode', 'equals');
    else tt.filter('', 'funcModuleCode', 'contains');
  }

  handleOpenUpdateObjClassModal(id: string) {
    this.createPermissionObjModal.open(id);
  }

  handleSubmitUpdateObjClass($event) {
    this.createPermissionObjModal.close();
    let data = $event.form as ObjClassActionModel;
    this._updateObjClass($event.id, data);
  }

  handleCheck(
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

    this._update(data);
  }

  handleCheckAll(action: string, isCheck: boolean) {
    for (let obj of this.listObjClass) {
      let data = {
        objClass: obj,
        permissionGroup: this.selectedGroupPermission,
      } as PermissionActionModel;
      if (action == ActionType.View) data.allowView = isCheck ? 1 : 0;
      if (action == ActionType.Create) data.allowCreate = isCheck ? 1 : 0;
      if (action == ActionType.Update) data.allowUpdate = isCheck ? 1 : 0;
      if (action == ActionType.Delete) data.allowDelete = isCheck ? 1 : 0;
      this._update(data);
    }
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
    this.listChangedPermission.push(objClass);
    objClassNode.children?.forEach((child) => {
      const childObjClass = child.data;
      if (!childObjClass) return;

      childObjClass[PermissionType.AllowView] = isChecked;
      childObjClass[fieldCode] = isChecked;
      this.listChangedPermission.push(childObjClass);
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
    listNode?.forEach((node) => {
      node.data[fieldCode] = isChecked;
      this.listChangedPermission.push(node.data);
      const listChildNode = node.children as TreeNode<ObjClassModel>[];

      listChildNode?.forEach((childNode) => {
        childNode.data[fieldCode] = isChecked;
        this.listChangedPermission.push(childNode.data);
      });
    });
  }

  handleSubmit($event) {
    const setChangedPermission = new Set(this.listChangedPermission);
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

  private _loadObjClass(searchKey: string, funcModuleCode: string) {
    this._permService.OC_getList(searchKey, funcModuleCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjClass = result.data as ObjClassModel[];
          this.listObjClassNode = this.convertToTreeNode(this.listObjClass);
          this._loadChildObjClass(searchKey);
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
    this._permService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModules = result.data;
          this.allFuncModules = [];
          for (let fm of this.listFuncModules) {
            if (fm.code == FuncModuleCode.FMITDL)
              this.listFuncModules = Basic.removeObj(this.listFuncModules, fm);
            else this.allFuncModules.push(fm.code);
          }
          this.selectedFuncModuleCode = this.allFuncModules.join(',');
          this._loadObjClass(this.searchKey, this.selectedFuncModuleCode);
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
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.listChangedPermission = [];
      }
    );
  }

  private _update(data: PermissionActionModel) {
    this._permService.Perm_update(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('permission-perm_action_success')
          );
          this._loadPermissionByGroup(this.groupPermissionId);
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
        this.listChangedPermission = [];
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
          this._loadObjClass(this.searchKey, this.selectedFuncModuleCode);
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

  isCheck(objClass: ObjClassModel, id: string, action: string) {
    let check = false;
    if (!this.groupPermissionId) return false;
    if (
      this.categoryFuncModules.includes(objClass.funcModuleCode) &&
      action == ActionType.View
    )
      return true;
    if (this.Perm_listPermissionByGroup.length == 0) return false;
    else {
      for (let item of this.Perm_listPermissionByGroup) {
        if (item.objClass.id == id) {
          switch (action) {
            case ActionType.View:
              if (item.allowView == 1) check = true;
              break;
            case ActionType.Create:
              if (item.allowCreate == 1) check = true;
              break;
            case ActionType.Update:
              if (item.allowUpdate == 1) check = true;
              break;
            case ActionType.Delete:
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

  isDisable(objClass: ObjClassModel, id: string, action: string) {
    let disabled = false;

    if (!this.groupPermissionId) return true;
    if (
      this.categoryFuncModules.includes(objClass.funcModuleCode) &&
      action == ActionType.View
    )
      return true;

    for (let item of this.Perm_listPermissionByGroup) {
      if (item.objClass.id == id) {
        switch (action) {
          case ActionType.View:
            if (item.allowView == 2) disabled = true;
            break;
          case ActionType.Create:
            if (item.allowCreate == 2) disabled = true;
            break;
          case ActionType.Update:
            if (item.allowUpdate == 2) disabled = true;
            break;
          case ActionType.Delete:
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

  isCheckAll(action: string) {
    let check = false;
    if (this.groupPermissionId) {
      let arr = [];
      for (let objClass of this.listObjClass) {
        for (let perm of this.Perm_listPermissionByGroup) {
          if (objClass?.id == perm?.objClass?.id) arr.push(perm);
        }
      }
      if (arr.length > 0 && arr.length >= this.listObjClass.length) {
        if (action == ActionType.View) {
          check = true;
          arr.forEach((perm: _PermissionModel) => {
            if (perm.allowView == 0) check = false;
          });
        }
        if (action == ActionType.Update) {
          check = true;
          arr.forEach((perm: _PermissionModel) => {
            if (perm.allowUpdate == 0) check = false;
          });
        }
        if (action == ActionType.Create) {
          check = true;
          arr.forEach((perm: _PermissionModel) => {
            if (perm.allowCreate == 0) check = false;
          });
        }
        if (action == ActionType.Delete) {
          check = true;
          arr.forEach((perm: _PermissionModel) => {
            if (perm.allowDelete == 0) check = false;
          });
        }
      } else check = false;
    }
    return check;
  }

  convertToTreeNode(listObjClass) {
    const result = listObjClass?.map((item) => ({
      data: item,
    }));
    return result;
  }

  mergePermissionToTreeNode(listObjClass, listPermission) {
    listObjClass?.forEach((item) => {
      const permission = listPermission?.find(
        (permission) => permission.objClass?.code === item.code
      );
      Object.assign(item, this._DEFAULT_PERMISSION, permission);
    });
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
      ?.map((node) => node.children?.length)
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

    const listChildNode = parentNode.children as TreeNode<ObjClassModel>[];
    const childIndex = listChildNode.findIndex(
      (node) =>
        node.data?.code === currentNode.data?.code &&
        (!currentNode.data?.subCode ||
          (currentNode.data?.subCode &&
            node.data?.subCode === currentNode.data?.subCode))
    );

    return [parentNodeIndex, childIndex + 1].join('.');
  }

  //#endregion
}
