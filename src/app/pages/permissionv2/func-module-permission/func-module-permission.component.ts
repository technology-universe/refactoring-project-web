import {
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  ViewChild,
} from '@angular/core';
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
import {
  _PermissionModel,
  FuncModuleModel,
  GroupPermissionModel,
  ObjClassActionModel,
  ObjClassModel,
  PermissionActionModel,
} from '../shared/models/permission.model';
import { PermissionService } from '../shared/services/permission.service';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'func-module-permission',
  templateUrl: './func-module-permission.component.html',
  styleUrls: ['./func-module-permission.component.scss'],
})
export class FuncModulePermissionComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreatePermissionObjComponent)
  createPermissionObjModal: CreatePermissionObjComponent;
  @ViewChild(TreeTable) treeTable: TreeTable;

  @Input() selectedGroupPermission: GroupPermissionModel;
  @Input() set domainId(value: string) {
    this._domainId = value ?? this.DEFAULT_DOMAIN;
    this.refreshSelectPermission();
    this._loadFuncModuleList();
  }
  get domainId(): string {
    return this.selectedTypeCode === 1 ? this.DEFAULT_DOMAIN : this._domainId;
  }
  @Input() set selectedTypeCode(value: number) {
    this._selectedTypeCode = value ?? 1;
    this.refreshSelectPermission();
    this._loadFuncModuleList();
  }
  get selectedTypeCode(): number {
    return this._selectedTypeCode;
  }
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

  //#endregion

  //#region Constant

  private readonly _DEFAULT_PERMISSION = {
    [PermissionType.AllowView]: 0,
    [PermissionType.AllowCreate]: 0,
    [PermissionType.AllowUpdate]: 0,
    [PermissionType.AllowDelete]: 0,
    [PermissionType.AllowApprove]: 0,
  };
  private readonly DEFAULT_DOMAIN = '00000000-0000-0000-0000-000000000000';
  readonly MODAL_TYPE = ActionType;

  //#endregion

  //#region Variable

  private _groupPermissionId: string;
  private _domainId: string = this.DEFAULT_DOMAIN;
  private _selectedTypeCode: number = 1;
  private _checkAll = {
    [PermissionType.AllowView]: 0,
    [PermissionType.AllowCreate]: 0,
    [PermissionType.AllowUpdate]: 0,
    [PermissionType.AllowDelete]: 0,
    [PermissionType.AllowApprove]: 0,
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
    const checkAllApprove = this.isCheckAllPermission(
      PermissionType.AllowApprove,
      listNode
    );
    this._checkAll = {
      [PermissionType.AllowView]: checkAllView,
      [PermissionType.AllowCreate]: checkAllCreate,
      [PermissionType.AllowUpdate]: checkAllUpdate,
      [PermissionType.AllowDelete]: checkAllDelete,
      [PermissionType.AllowApprove]: checkAllApprove,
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
  listObjClass: ObjClassModel[] = [];
  listChildObjClass: ObjClassModel[] = [];
  listObjClassNode: TreeNode<ObjClassModel>[] = [];
  cols: any[];

  ////permission
  Perm_listPermissionByGroup: _PermissionModel[] = [];
  Perm_listPermissionByDomain: _PermissionModel[] = [];
  Perm_allPermission: _PermissionModel[] = [];

  // func modules
  listMenuPermission: any[];
  listFuncModules: FuncModuleModel[] = [];
  categoryFuncModules: string[] = [FuncModuleCode.FMCCA, FuncModuleCode.FMITCA];
  allFuncModules: string[] = [];
  selectedFuncModuleCode: string = '';
  selectboxFuncModuleTitle: string = 'Quản trị hệ thống';
  listChangedPermissionObjClass = [];

  // menuId: string = '9edd3f92-9028-4e72-87a7-1d2d415ca76a';
  menuId: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _permService: PermissionService,
    private _mainService: MainService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _cdr: ChangeDetectorRef
  ) {
    this.cols = [
      { field: 'name', width: '180px', type: 'textbox', header: '' },
      { field: 'edit', width: '20px', type: 'textbox', header: '' },
      {
        field: PermissionType.AllowView,
        disabled: 'disableView',
        width: '55px',
        type: 'checkbox',
        header: _translateService.instant('global_view_min'),
      },
      {
        field: PermissionType.AllowCreate,
        disabled: 'disableCreate',
        width: '55px',
        type: 'checkbox',
        header: _translateService.instant('global_create_min'),
      },
      {
        field: PermissionType.AllowUpdate,
        disabled: 'disableUpdate',
        width: '55px',
        type: 'checkbox',
        header: _translateService.instant('global_update_min'),
      },
      {
        field: PermissionType.AllowDelete,
        disabled: 'disableDelete',
        width: '55px',
        type: 'checkbox',
        header: _translateService.instant('global_delete_min'),
      },
      {
        field: PermissionType.AllowApprove,
        disabled: 'disableApprove',
        width: '55px',
        type: 'checkbox',
        header: _translateService.instant('global_approve_min'),
      },
    ];
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngAfterContentChecked() {
    this._cdr.detectChanges();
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

  handleOpenUpdateObjClassModal(id: string) {
    this.createPermissionObjModal.open(id);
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
      objClass[PermissionType.AllowApprove] = isChecked;

      objClassNode.children?.forEach((child) => {
        const childObjClass = child.data;
        if (!childObjClass) return;

        childObjClass[PermissionType.AllowView] = isChecked;
        childObjClass[PermissionType.AllowCreate] = isChecked;
        childObjClass[PermissionType.AllowUpdate] = isChecked;
        childObjClass[PermissionType.AllowDelete] = isChecked;
        childObjClass[PermissionType.AllowApprove] = isChecked;
      });
    } else {
      objClass[PermissionType.AllowView] = isChecked;
    }
  }

  handleCheckAllPermission(
    $event,
    fieldCode: PermissionType,
    disabledField: string,
    tt: TreeTable
  ) {
    const isChecked = Number($event);
    if (isNaN(isChecked)) return;

    const listNode = (tt.filteredNodes ??
      tt.value) as TreeNode<ObjClassModel>[];

    this.checkAll[fieldCode] = isChecked;
    listNode
      ?.filter((node) => !node.data[disabledField])
      ?.forEach((node) => {
        node.data[fieldCode] = isChecked;
        this.listChangedPermissionObjClass.push(node.data);
        const listChildNode = node.children;

        listChildNode
          ?.filter((childNode) => !childNode.data[disabledField])
          ?.forEach((childNode) => {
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
      result.allowApprove = permission.allowApprove;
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
          this.configDisableField(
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
    this._permService
      .OC_getListV2(searchKey, FuncModuleCode.FMITDL, this.domainId)
      .subscribe(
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
            this.configDisableField(
              this.listObjClass,
              this.Perm_listPermissionByGroup
            );
            this.configDisableField(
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

  private _loadFuncModuleList(domainId: string = this.domainId) {
    this._permService.OC_getMenuListTreeV2(domainId).subscribe(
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
          this.configDisableField(
            this.listObjClass,
            this.Perm_listPermissionByGroup
          );
          this.configDisableField(
            this.listChildObjClass,
            this.Perm_listPermissionByGroup
          );
          this._loadPermissionByDomainId();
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

  private _loadPermissionByDomainId() {
    this._permService
      .Perm_getListByGroupPermission_BySuperAdmin(this.domainId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.Perm_listPermissionByDomain =
              result.data as _PermissionModel[];
            this.configDisableField(
              this.listObjClass,
              this.Perm_listPermissionByDomain
            );
            this.configDisableField(
              this.listChildObjClass,
              this.Perm_listPermissionByDomain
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
          this.listChangedPermissionObjClass = [];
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
    });
  }

  configDisableField(listObjClass, listPermission) {
    listObjClass?.forEach((item) => {
      const objClassId = item.id;
      const permission = listPermission?.find(
        (permission) => permission.objClass?.id === objClassId
      );
      const groupType = this.selectedGroupPermission?.type;
      item.disableView =
        !permission?.[PermissionType.AllowView] && groupType === 0;
      item.disableCreate =
        !permission?.[PermissionType.AllowCreate] && groupType === 0;
      item.disableUpdate =
        !permission?.[PermissionType.AllowUpdate] && groupType === 0;
      item.disableDelete =
        !permission?.[PermissionType.AllowDelete] && groupType === 0;
      item.disableApprove =
        !permission?.[PermissionType.AllowApprove] && groupType === 0;
    });
    this.treeTable.filter(false, 'disableView', 'equals');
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

  calculateTotalRecords(tt: TreeTable): number {
    const listNodes = (tt.filteredNodes ??
      tt.value) as TreeNode<ObjClassModel>[];

    if (!listNodes || !Array.isArray(listNodes) || listNodes.length === 0) {
      return tt.totalRecords ?? 0;
    }

    const sumWithInitial = listNodes.reduce((accumulator, node) => {
      const childCount =
        node.children && Array.isArray(node.children)
          ? node.children.length
          : 0;
      return accumulator + childCount;
    }, listNodes.length);

    return sumWithInitial ?? 0;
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

  refreshSelectPermission() {
    this.Perm_listPermissionByGroup = [];
    this.Perm_listPermissionByDomain = [];
    this.Perm_allPermission = [];
    this.listChangedPermissionObjClass = [];
    this._checkAll = {
      [PermissionType.AllowView]: 0,
      [PermissionType.AllowCreate]: 0,
      [PermissionType.AllowUpdate]: 0,
      [PermissionType.AllowDelete]: 0,
      [PermissionType.AllowApprove]: 0,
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

  //#endregion
}
