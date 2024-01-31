import { Component, Input, OnInit } from '@angular/core';
import { PermissionService } from '../../shared/services/permission.service';
import {
  GroupPermissionModel,
  _PermissionModel,
  PermissionAreaModel,
} from '../../shared/models/permission.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { combineLatest } from 'rxjs';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { DistrictModel } from '@app/shared/models/main.model';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { environment } from '@env/environment';

@Component({
  selector: 'area-permission',
  templateUrl: './area-permission.component.html',
  styleUrls: ['./area-permission.component.scss'],
})
export class AreaPermissionComponent implements OnInit {
  //#region Input, Output

  @Input() set selectedGroupPermission(value: GroupPermissionModel) {
    this._selectedGroupPermission = value;
    if (value) this._getListByGroupPermission();
  }
  get selectedGroupPermission(): GroupPermissionModel {
    return this._selectedGroupPermission;
  }
  @Input() groupPermissionId: string;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _selectedGroupPermission: GroupPermissionModel;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //sort area
  sortOrder: string = 'desc';
  sortBy: string = 'name';
  pageIndex: number = 1;
  pageSize: number = 10;
  searchKey: string = '';

  listArea: DistrictModel[] = [];
  listPermissionArea: PermissionAreaModel[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _permService: PermissionService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _administrativeUnitService: AdministrativeUnitService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadArea();
  }

  //#endregion

  //#region Event

  handleSearchArea($event) {
    this.pageIndex = 1;
    this.searchKey = $event.search_string;
    this._loadArea();
  }

  handleCheckAll(isCheck: boolean) {
    if (!isCheck) {
      const listPA_delete = [];
      for (const permissionArea of this.listPermissionArea) {
        if (!permissionArea?.id) continue;
        listPA_delete.push(this._permService.PA_delete(permissionArea.id));
      }

      this._createList(listPA_delete);

      return;
    }

    const listPA_create = [];
    for (const area of this.listArea) {
      const isExist = this.listPermissionArea?.some(
        (permissionArea) =>
          permissionArea?.district?.id === area?.id &&
          permissionArea?.permissionGroup?.id === this.groupPermissionId
      );
      if (isExist) continue;

      const data = {
        district: area,
        permissionGroup: this.selectedGroupPermission,
      } as PermissionAreaModel;

      listPA_create.push(this._permService.PA_create(data));
    }

    this._createList(listPA_create);
  }

  handleCheck(area: DistrictModel, check: boolean) {
    if (!area) return;

    if (!check) {
      const permissionArea = this.listPermissionArea?.find(
        (permissionArea) =>
          permissionArea?.district?.id === area?.id &&
          permissionArea?.permissionGroup?.id === this.groupPermissionId
      );

      if (!permissionArea?.id) return;
      this._delete(permissionArea.id);

      return;
    }

    const isExist = this.listPermissionArea?.some(
      (permissionArea) =>
        permissionArea?.district?.id === area?.id &&
        permissionArea?.permissionGroup?.id === this.groupPermissionId
    );
    if (isExist) return;

    const data = {
      district: area,
      permissionGroup: this.selectedGroupPermission,
    } as PermissionAreaModel;

    this._create(data);
  }

  //#endregion

  //#region Data

  private _loadArea() {
    this._administrativeUnitService
      .getDistrictWithProviceCode(
        environment.PROVINCE_CODE,
        this.sortBy,
        this.sortOrder,
        this.searchKey
      )
      .toPromise()
      .then(
        (data) => {
          let result = data as ApiReturnModel;
          if (result.code === 0) {
            this.listArea = result.data;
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

  private _getListByGroupPermission() {
    this._permService
      .PA_getList(this.selectedGroupPermission.code, '', '')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listPermissionArea = result.data as PermissionAreaModel[];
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

  private _create(data: PermissionAreaModel) {
    this._permService.PA_create(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant(
              'permission-perm-area_action_success'
            )
          );
          this._getListByGroupPermission();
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

  private _createList(listPA_create) {
    const result = combineLatest(listPA_create);
    result.subscribe(
      (listResponse) => {
        const listResult = listResponse as ApiReturnModel[];
        const result = listResult.find((response) => response.code != 0);
        if (!result) {
          this._toastrService.success(
            this._translateService.instant(
              'permission-perm-area_action_success'
            )
          );
          this._getListByGroupPermission();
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

  private _delete(permissionAreaId: string) {
    this._permService.PA_delete(permissionAreaId).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant(
              'permission-perm-area_action_success'
            )
          );
          this._getListByGroupPermission();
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

  isCheckAll() {
    let check = false;
    if (!this.groupPermissionId) return check;

    check = this.listArea?.every((area) =>
      this.listPermissionArea?.some(
        (permissionArea) =>
          permissionArea?.district?.id === area?.id &&
          permissionArea?.permissionGroup?.id === this.groupPermissionId
      )
    );

    return check;
  }

  isCheck(area: DistrictModel, id: string) {
    let check = false;
    if (!this.groupPermissionId) return check;

    check = this.listPermissionArea?.some(
      (permissionArea) =>
        permissionArea?.district?.id === area?.id &&
        permissionArea?.permissionGroup?.id === this.groupPermissionId
    );

    return check;
  }

  //#endregion
}
