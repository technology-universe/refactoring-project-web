import { Component, OnInit } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { TranslateService } from '@ngx-translate/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { Basic } from '@app/core/lib/basic';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'app-extended',
  templateUrl: './extended.component.html',
  styleUrls: ['./extended.component.scss'],
})
export class ExtendedComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODES = 'FMITDE,FMITDAE';
  private readonly _DYN_FUNC_MODULE_CODES = 'FMITDE';

  //#endregion

  //#region Variable

  searchKey: string = '';
  listLayers: LayerListModel[] = [];
  listStaticLayers: LayerListModel[] = [];
  listDynamicLayers: LayerListModel[] = [];

  _permissionViewType: PermissionType = PermissionType.view;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _layerListService: LayerListService,
    private _basicService: BasicService,
    private _toastrService: ToastrService,
    private _userPermService: UserPermissionService,
    private _dynamicService: DynamicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData();
  }

  //#endregion

  //#region Event

  handleGoToDetailPage(layer: LayerListModel) {
    this._routerService.navigate(
      [`${SystemRoutingEnum.DATA_MANAGEMENT}/extended/` + layer.code],
      { queryParams: {} }
    );
  }

  handleGoToDynamicDetailPage(layer: LayerListModel) {
    this._routerService.navigate(
      [
        `${SystemRoutingEnum.DATA_MANAGEMENT}/extended/dynamic-form/` +
          layer.code,
      ],
      { queryParams: {} }
    );
  }

  handleSearch($event) {
    this.searchKey = $event.search_string;
    this._loadData();
  }

  //#endregion

  //#region Data

  private _loadData() {
    this._layerListService
      .getListByFuncCode(this._FUNC_MODULE_CODES, 'asc', 'name', this.searchKey)
      // this._dynamicService
      //   .getListObjectClass(
      //     'name',
      //     'asc',
      //     '',
      //     '',
      //     this.searchKey,
      //     this._FUNC_MODULE_CODES
      //   )
      .subscribe(
        async (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listLayers = result.data as LayerListModel[];
            await this.generateListByType();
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

  async checkPermission(objClass: LayerListModel, type: PermissionType) {
    return await this._userPermService.checkPermissionForMap(objClass, type);
  }

  async generateListByType() {
    this.listStaticLayers = this.listLayers.filter(
      (layer) => layer.type !== ModelType.Dynamic
    );
    for (let layer of this.listStaticLayers) {
      if (!(await this.checkPermission(layer, this._permissionViewType)))
        this.listStaticLayers = Basic.removeData(this.listStaticLayers, layer);
    }

    this.listDynamicLayers = this.listLayers.filter(
      (layer) => layer.type === ModelType.Dynamic
    );
    for (let layer of this.listDynamicLayers) {
      if (!(await this.checkPermission(layer, this._permissionViewType)))
        this.listDynamicLayers = Basic.removeData(
          this.listDynamicLayers,
          layer
        );
    }
  }

  //#endregion
}
